"""피팅룸 옷 천 검증 (Blender 스크립트, 2026-12-15)

피팅룸의 '입혀 보기' 옷은 셰이더로 몸을 칠하고 여유만큼 띄운 근사다(천 시뮬레이션 아님, README '한계').
이 스크립트는 같은 몸(STL 또는 GLB)에 진짜 천 시뮬레이션을 돌려, 가슴~밑단 높이별 '옷이 몸에서 떨어진 거리(cm)'를 잰다.
앱이 계산한 여유(garmentShape)와 비교해 근사가 맞는지 확인하는 용도다.

Blender MCP 단점 보완: AI에게 자유 모델링(execute_blender_code로 아무 코드)을 시키지 않고,
이 검증된 스크립트만 정해진 인자로 부르게 한다 → 결과가 매번 같고, 파일 쓰기는 --out 폴더 하나뿐.

실행 (MCP 없이도 됨):
  blender -b -P fitroom_cloth_check.py -- --body fitroom_body.stl --chest 104 --length 70 --fabric cotton --out ./out
  blender -b -P fitroom_cloth_check.py -- --demo --out ./out          # 몸 파일 없이 동작 확인
몸 파일: 피팅룸에서 개발자 콘솔에 `await __downloadBody()` → fitroom_body.stl (A자세 맨몸, 미터 단위, Y 위)
  예전 GLB(`__downloadBodyGLB()`, 게시본 밖에서만 저장됨)도 --body 로 받는다
"""
import argparse
import json
import math
import os
import sys

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

# Blender 기본 천 프리셋(Cotton·Denim·Leather·Silk) 값 + 앱 소재 이름 연결
FABRICS = {
    "cotton": dict(mass=0.3, tension=15, compression=15, shear=15, bending=0.5),
    "denim": dict(mass=1.0, tension=40, compression=40, shear=40, bending=10),
    "leather": dict(mass=0.4, tension=80, compression=80, shear=80, bending=150),
    "silk": dict(mass=0.15, tension=5, compression=5, shear=5, bending=0.05),
}
FABRICS["jersey"] = FABRICS["cotton"]
FABRICS["rayon"] = FABRICS["silk"]
# 높이 비율(키 대비): 어깨 0.82, 가슴 0.72, 허리 0.62, 엉덩이 0.52 (Anny 기본 몸 근사)
LEVELS = {"가슴": 0.72, "명치": 0.67, "허리": 0.62, "배꼽 아래": 0.57, "엉덩이": 0.52}


def parse(argv):
    argv = argv[argv.index("--") + 1:] if "--" in argv else []
    p = argparse.ArgumentParser(prog="fitroom_cloth_check")
    p.add_argument("--body", "--glb", dest="body", help="피팅룸에서 내려받은 몸 파일 (.stl 또는 .glb)")
    p.add_argument("--demo", action="store_true", help="몸 파일 없이 단순한 마네킹으로 동작 확인")
    p.add_argument("--chest", type=float, default=104.0, help="옷 가슴 둘레 cm (사이즈표 가슴단면 × 2)")
    p.add_argument("--length", type=float, default=70.0, help="옷 총장 cm (어깨에서 밑단)")
    p.add_argument("--fabric", default="cotton", choices=sorted(FABRICS))
    p.add_argument("--frames", type=int, default=60)
    p.add_argument("--render", action="store_true", help="정면·옆 PNG도 저장 (Cycles, 느림)")
    p.add_argument("--out", required=True, help="결과 폴더 (이 폴더 밖에는 쓰지 않음)")
    a = p.parse_args(argv)
    if not a.body and not a.demo:
        p.error("--body 또는 --demo 가 필요해요")
    if not (60 <= a.chest <= 200 and 30 <= a.length <= 130):
        p.error("가슴 60~200cm, 총장 30~130cm 안에서 넣어 주세요")
    return a


def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def demo_body():
    """키 1.7m 단순 마네킹: 몸통(타원 단면 원기둥들) + 머리. 동작 확인용"""
    parts = []
    for z, rx, ry, h in [(0.90, 0.17, 0.12, 0.30), (1.12, 0.15, 0.10, 0.18), (1.30, 0.18, 0.12, 0.22), (1.62, 0.09, 0.10, 0.16)]:
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=1, depth=h, location=(0, 0, z))
        o = bpy.context.object
        o.scale = (rx, ry, 1)
        parts.append(o)
    for x in (-0.09, 0.09):  # 다리
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.07, depth=0.76, location=(x, 0, 0.38))
        parts.append(bpy.context.object)
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    body = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)  # BVHTree는 물체 좌표라 변환을 모두 굳힘
    body.name = "fitroom_body"
    return body


def load_body(path):
    path = os.path.abspath(path)
    ext = os.path.splitext(path)[1].lower()
    if ext not in (".stl", ".glb", ".gltf") or not os.path.isfile(path):
        raise SystemExit(f"STL·GLB 파일이 아니거나 없어요: {path}")
    if ext == ".stl":
        # 피팅룸 STL은 GLB와 같은 좌표(Y 위, 앞 +Z): glTF 가져오기와 같은 축 변환으로 Blender(Z 위)에 세운다
        bpy.ops.wm.stl_import(filepath=path, forward_axis="NEGATIVE_Z", up_axis="Y")
    else:
        bpy.ops.import_scene.gltf(filepath=path)
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if not meshes:
        raise SystemExit("몸 파일 안에 메시가 없어요")
    body = max(meshes, key=lambda o: len(o.data.vertices))
    bpy.context.view_layer.objects.active = body
    body.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    body.name = "fitroom_body"
    return body


def world_verts(obj):
    deps = bpy.context.evaluated_depsgraph_get()
    ev = obj.evaluated_get(deps)
    m = ev.to_mesh()
    pts = [obj.matrix_world @ v.co for v in m.vertices]
    ev.to_mesh_clear()
    return pts


def torso_ring(bvh, pts, z, band=0.02, half_w=0.24, rays=24):
    """높이 z의 몸통 단면: 가운데 축(x,y)과 평균 반지름.
    몸 안쪽 가운데에서 바깥으로 광선을 쏴 처음 닿는 면(몸통 벽)까지 잰다 — 팔은 몸통 벽 바깥이라 닿지 않고, 정점 밀도와 무관"""
    ring = [p for p in pts if abs(p.z - z) < band and abs(p.x) < half_w]
    cx = sum(p.x for p in ring) / len(ring) if ring else 0.0
    cy = sum(p.y for p in ring) / len(ring) if ring else 0.0
    rs = []
    for i in range(rays):
        a = 2 * math.pi * i / rays
        hit = bvh.ray_cast(Vector((cx, cy, z)), Vector((math.cos(a), math.sin(a), 0)), 0.5)
        if hit[0] is not None:
            rs.append(math.hypot(hit[0].x - cx, hit[0].y - cy))
    if len(rs) < rays * 0.75:
        return None
    return cx, cy, sum(rs) / len(rs)


def body_bvh(body):
    """몸 BVH (물체 좌표 = 월드 좌표: load_body·demo_body가 변환을 굳혀 둠)"""
    deps = bpy.context.evaluated_depsgraph_get()
    return BVHTree.FromObject(body.evaluated_get(deps), deps)


def torso_axes(bvh, pts, z):
    """높이 z 몸통 단면의 가운데와 좌우 반폭 a·앞뒤 반두께 b (안에서 바깥으로 쏜 광선 4방향 평균)"""
    c = torso_ring(bvh, pts, z)
    if not c:
        return None
    cx, cy = c[0], c[1]
    d = {}
    for k, v in {"x+": (1, 0), "x-": (-1, 0), "y+": (0, 1), "y-": (0, -1)}.items():
        hit = bvh.ray_cast(Vector((cx, cy, z)), Vector((v[0], v[1], 0)), 0.5)
        if hit[0] is None:
            return None
        d[k] = math.hypot(hit[0].x - cx, hit[0].y - cy)
    return cx, cy, (d["x+"] + d["x-"]) / 2, (d["y+"] + d["y-"]) / 2


def ellipse_perimeter(a, b):  # 라마누잔 근사
    return math.pi * (3 * (a + b) - math.sqrt((3 * a + b) * (a + 3 * b)))


def make_garment(bvh, body_pts, height, chest_cm, length_cm):
    """옷 통: 겨드랑이 높이(0.74)에서 밑단(어깨 0.82 − 총장)까지.
    단면은 가슴 높이 몸 단면과 같은 비율의 타원, 둘레 = 옷 가슴 둘레 (원통이면 납작한 몸통 옆을 뚫음).
    윗단 고리는 고정(겨드랑이 아래에 걸침) — 어깨까지 올리면 A자세 팔과 겹친다"""
    top_z = height * 0.74
    bot_z = max(height * 0.82 - length_cm / 100.0, 0.05)
    if bot_z >= top_z - 0.1:
        raise SystemExit("총장이 너무 짧아 겨드랑이 아래에 천이 남지 않아요")
    ax = torso_axes(bvh, body_pts, height * 0.72) or (0.0, 0.0, 0.17, 0.12)
    cx, cy, a0, b0 = ax
    k = (chest_cm / 100.0) / ellipse_perimeter(a0, b0)
    tight = k < 1.0
    k = max(k, 1.01)  # 몸보다 작은 옷은 몸 둘레 + 1%로 시작 (결과에 tight 표시)
    rings = max(int((top_z - bot_z) / 0.02), 8)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=1, depth=top_z - bot_z, end_fill_type="NOTHING",
                                        location=(cx, cy, (top_z + bot_z) / 2))
    g = bpy.context.object
    g.scale = (a0 * k, b0 * k, 1)
    g.name = "fitroom_garment"
    bpy.ops.object.transform_apply(location=True, rotation=False, scale=True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.subdivide(number_cuts=rings)
    bpy.ops.object.mode_set(mode="OBJECT")
    pin = g.vertex_groups.new(name="pin")
    pin.add([v.index for v in g.data.vertices if v.co.z > top_z - 0.025], 1.0, "REPLACE")
    return g, top_z, bot_z, tight


def simulate(body, garment, fabric, frames):
    body.modifiers.new("Collision", "COLLISION")
    body.collision.thickness_outer = 0.004
    cl = garment.modifiers.new("Cloth", "CLOTH")
    s = cl.settings
    f = FABRICS[fabric]
    s.mass = f["mass"]
    s.tension_stiffness = f["tension"]
    s.compression_stiffness = f["compression"]
    s.shear_stiffness = f["shear"]
    s.bending_stiffness = f["bending"]
    s.vertex_group_mass = "pin"
    s.quality = 8
    cl.collision_settings.use_self_collision = False
    cl.collision_settings.distance_min = 0.004
    scene = bpy.context.scene
    scene.frame_start, scene.frame_end = 1, frames
    cl.point_cache.frame_end = frames
    for fr in range(1, frames + 1):  # 백그라운드에서도 캐시가 차도록 한 프레임씩
        scene.frame_set(fr)


def measure(body, garment, height):
    """높이별 옷-몸 거리(cm)와 몸 안으로 들어간 옷 점 수"""
    bpts, gpts = world_verts(body), world_verts(garment)
    bvh = body_bvh(body)
    out = {}
    for name, t in LEVELS.items():
        z = height * t
        b = torso_ring(bvh, bpts, z)
        gring = [p for p in gpts if abs(p.z - z) < 0.012]
        if not b or len(gring) < 8:
            out[name] = None
            continue
        gr = sum(math.hypot(p.x - b[0], p.y - b[1]) for p in gring) / len(gring)
        out[name] = round((gr - b[2]) * 100, 1)
    inside = 0
    for p in gpts:
        hit = bvh.find_nearest(p)
        if hit[0] is not None and (p - hit[0]).dot(hit[1]) < -0.002:
            inside += 1
    return out, inside, len(gpts)


def flat_material(obj, name, rgb):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, 1)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*rgb, 1)
        bsdf.inputs["Roughness"].default_value = 0.8
    obj.data.materials.clear()
    obj.data.materials.append(m)


def render(out_dir, height, body, garment):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 16
    scene.cycles.device = "CPU"
    scene.render.resolution_x, scene.render.resolution_y = 600, 800
    flat_material(body, "skin", (0.80, 0.62, 0.50))
    flat_material(garment, "cloth", (0.20, 0.32, 0.60))
    bpy.ops.object.light_add(type="SUN", location=(2, -3, 4))
    bpy.context.object.data.energy = 4
    if scene.world is None:
        scene.world = bpy.data.worlds.new("w")
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get("Background")
    if bg:  # 앱 무대처럼 중립 회색
        bg.inputs["Color"].default_value = (0.55, 0.55, 0.56, 1)
        bg.inputs["Strength"].default_value = 0.8
    bpy.ops.object.camera_add()
    cam = bpy.context.object
    scene.camera = cam
    cam.data.lens = 50
    for view, loc in (("front", (0, -4.2, height * 0.55)), ("side", (4.2, 0, height * 0.55))):
        cam.location = loc
        d = Vector((0, 0, height * 0.55)) - cam.location
        cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        scene.render.filepath = os.path.join(out_dir, f"cloth_{view}.png")
        bpy.ops.render.render(write_still=True)


def main():
    a = parse(sys.argv)
    out_dir = os.path.abspath(a.out)
    os.makedirs(out_dir, exist_ok=True)
    clear()
    body = demo_body() if a.demo else load_body(a.body)
    pts = world_verts(body)
    zmin, zmax = min(p.z for p in pts), max(p.z for p in pts)
    height = zmax - zmin
    if not (1.2 < height < 2.3):
        raise SystemExit(f"몸 높이가 {height:.2f}m 예요. 미터 단위 A자세 몸 파일(피팅룸에서 내려받은 STL·GLB)인지 확인해 주세요")
    if abs(zmin) > 0.01:  # 발바닥을 0에
        body.location.z -= zmin
        bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
        pts = world_verts(body)
    garment, top_z, bot_z, tight = make_garment(body_bvh(body), pts, height, a.chest, a.length)
    simulate(body, garment, a.fabric, a.frames)
    ease, inside, total = measure(body, garment, height)
    result = {
        "input": {"chest_cm": a.chest, "length_cm": a.length, "fabric": a.fabric, "frames": a.frames, "demo": a.demo},
        "body_height_m": round(height, 3),
        "hem_height_m": round(bot_z, 3),
        "garment_smaller_than_body": tight,
        "ease_cm": ease,
        "inside_points": inside,
        "inside_ratio": round(inside / total, 4) if total else None,
        "ok": inside / total < 0.01 if total else False,
        "note": "ease_cm = 높이별 옷 반지름 − 몸 반지름 (앞뒤·옆 평균). 앱 garmentShape 여유와 비교. inside_ratio 1% 이상이면 천이 몸을 뚫음",
    }
    with open(os.path.join(out_dir, "cloth_check.json"), "w", encoding="utf-8") as fp:
        json.dump(result, fp, ensure_ascii=False, indent=2)
    if a.render:
        render(out_dir, height, body, garment)
    print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
