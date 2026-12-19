"""avatar-garments.glb 를 지금 열린 Blender 장면에 넣는 스크립트.

쓰는 법 (Blender 4.x 이상):
  1. avatar-garments.glb 를 내려받아 둡니다 (이 파일과 같은 폴더, 또는 '다운로드' 폴더).
  2. Blender 위쪽 탭에서 Scripting → Open → 이 파일을 열고 ▶ Run Script.
     (또는 GLB_PATH 에 파일 경로를 직접 적어도 됩니다.)

하는 일:
  - 'Avatar Garments' 컬렉션을 새로 만들고 그 안으로 옷 15벌을 가져옵니다.
    슬롯별 빈 객체(Top / Dress / Outer / Bottom / Shoes / Socks) 아래에
    Top_shirt, Dress_knit … 처럼 이름 붙은 묶음으로 들어갑니다.
  - 지금 장면에 있던 것은 건드리지 않습니다.
  - 옷은 x축으로 0.75m 간격 한 줄로 서 있고, 높이는 아바타가 입었을 때 그대로입니다(단위 m).
"""
import os
import bpy

GLB_PATH = ""  # 비워 두면 아래 후보 위치에서 찾음
COLLECTION = "Avatar Garments"


def find_glb():
    if GLB_PATH and os.path.isfile(GLB_PATH):
        return GLB_PATH
    here = os.path.dirname(bpy.data.texts[0].filepath) if bpy.data.texts and bpy.data.texts[0].filepath else ""
    candidates = [
        os.path.join(here, "avatar-garments.glb") if here else "",
        os.path.join(os.path.dirname(os.path.abspath(__file__)), "avatar-garments.glb") if "__file__" in globals() else "",
        os.path.join(os.path.expanduser("~"), "Downloads", "avatar-garments.glb"),
        os.path.join(os.path.expanduser("~"), "다운로드", "avatar-garments.glb"),
        os.path.join(os.path.expanduser("~"), "Desktop", "avatar-garments.glb"),
    ]
    for c in candidates:
        if c and os.path.isfile(c):
            return c
    raise FileNotFoundError("avatar-garments.glb 를 찾지 못했습니다. 스크립트 위쪽 GLB_PATH 에 경로를 적어 주세요.")


def main():
    path = find_glb()
    scene = bpy.context.scene
    col = bpy.data.collections.get(COLLECTION)
    if col is None:
        col = bpy.data.collections.new(COLLECTION)
        scene.collection.children.link(col)
    # 새로 가져오는 객체가 이 컬렉션으로 들어가도록 활성 컬렉션 지정
    layer_col = bpy.context.view_layer.layer_collection.children[col.name]
    bpy.context.view_layer.active_layer_collection = layer_col

    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    meshes = [o for o in new if o.type == "MESH"]
    print(f"[Avatar Garments] {os.path.basename(path)} → 객체 {len(new)}개 (메시 {len(meshes)}개)")
    return new


main()
