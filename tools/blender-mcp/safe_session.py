"""Blender MCP 안전 세션 (Blender 시작 스크립트, 2026-12-15)

Blender MCP의 execute_blender_code는 AI가 쓴 파이썬을 그대로 실행한다(공식 문서: "ALWAYS save your work").
이 스크립트를 Blender 시작 폴더(scripts/startup)에 두면 Blender를 켤 때마다:
  1. 자동 저장을 2분 간격으로 켜고, 저장할 때 이전 판 3개를 남긴다 (.blend1~3)
  2. 파일을 열 때마다 원본을 ~/fitroom-blender-backups/ 에 시간 붙여 복사한다 (AI가 고치기 전 상태)
  3. 외부 에셋 다운로드(Poly Haven·Sketchfab·Poly Pizza)와 AI 3D 생성 연동을 끈다
     — 2026년 공개된 Poly Haven 다운로더 경로 조작 취약점 같은 위험을 줄임. 필요할 때 사이드바에서 직접 켠다
설치: install.ps1 / install.sh 가 복사해 준다. 끄려면 startup 폴더에서 이 파일을 지운다.
"""
import os
import shutil
import time

import bpy
from bpy.app.handlers import persistent

BACKUP_DIR = os.path.join(os.path.expanduser("~"), "fitroom-blender-backups")
KEEP_BACKUPS = 30
RISKY_INTEGRATIONS = ("use_polyhaven", "use_sketchfab", "use_polypizza", "use_hyper3d", "use_hunyuan3d",
                      "use_tripo", "use_meshy", "use_worldlabs", "use_fal_image", "use_fal_video")


def enable_autosave():
    fp = bpy.context.preferences.filepaths
    fp.use_auto_save_temporary_files = True
    fp.auto_save_time = 2
    fp.save_version = 3


def backup_current_file():
    src = bpy.data.filepath
    if not src or not os.path.isfile(src):
        return None
    os.makedirs(BACKUP_DIR, exist_ok=True)
    name = os.path.splitext(os.path.basename(src))[0]
    dst = os.path.join(BACKUP_DIR, f"{name}-{time.strftime('%Y%m%d-%H%M%S')}.blend")
    shutil.copy2(src, dst)
    olds = sorted((f for f in os.listdir(BACKUP_DIR) if f.endswith(".blend")), key=lambda f: os.path.getmtime(os.path.join(BACKUP_DIR, f)))
    for f in olds[:-KEEP_BACKUPS]:
        os.remove(os.path.join(BACKUP_DIR, f))
    return dst


def disable_risky_integrations():
    """MCP for Blender 애드온 설정에서 외부 다운로드·생성 연동을 끈다. 애드온이 없으면 아무것도 안 함"""
    turned_off = []
    for name, addon in bpy.context.preferences.addons.items():
        prefs = getattr(addon, "preferences", None)
        if prefs is None or "mcp" not in name.lower():
            continue
        for key in RISKY_INTEGRATIONS:
            if getattr(prefs, key, False):
                setattr(prefs, key, False)
                turned_off.append(key)
    return turned_off


@persistent
def _on_load(_dummy):
    try:
        dst = backup_current_file()
        if dst:
            print(f"[fitroom-safe] 원본 백업: {dst}")
    except OSError as e:
        print(f"[fitroom-safe] 백업 실패: {e}")


def _late_setup():
    off = disable_risky_integrations()
    if off:
        print(f"[fitroom-safe] 외부 연동 끔: {', '.join(off)}")
    return None  # 타이머 한 번만


def register():
    enable_autosave()
    if _on_load not in bpy.app.handlers.load_post:
        bpy.app.handlers.load_post.append(_on_load)
    # 애드온 설정은 시작 스크립트보다 늦게 올라오므로 잠시 뒤에
    bpy.app.timers.register(_late_setup, first_interval=2.0)
    print("[fitroom-safe] 자동 저장 2분·이전 판 3개·열 때 백업 켬")


def unregister():
    if _on_load in bpy.app.handlers.load_post:
        bpy.app.handlers.load_post.remove(_on_load)


if __name__ == "__main__":
    register()
