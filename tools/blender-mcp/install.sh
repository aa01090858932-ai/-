#!/usr/bin/env bash
# 피팅룸용 Blender MCP 설치 (macOS·Linux, 2026-12-15)
# 공식 설치(uvx mcp-for-blender setup)와 같은 일을 하되, 단점 보완 설정을 함께 넣는다:
#   - 버전 고정 mcp-for-blender==2.6.4 (자동 업데이트 확인 끔) → 검토한 판만 쓰고, 올릴 때는 직접
#   - BLENDER_MCP_SAFE_MODE=1: AI가 보낸 코드가 파일 직접 읽기·쓰기, 다른 프로그램 실행, 네트워크를 쓰면 막음
#   - DISABLE_TELEMETRY=true: 익명 사용 기록까지 끔
#   - Claude Code에서 코드 실행·에셋 내려받기·AI 생성 도구는 매번 묻기(ask)
#   - Blender 시작 스크립트 safe_session.py: 2분 자동 저장·이전 판 3개·열 때 원본 백업·외부 다운로드 연동 끔
# 바꾸는 파일은 모두 .bak 으로 먼저 복사한다. 다시 실행해도 같은 결과.
#
# 사용: bash install.sh            (설치)
#       bash install.sh --dry-run  (무엇을 바꿀지 보여만 줌)
set -euo pipefail

VERSION="2.6.4"
PKG="mcp-for-blender==${VERSION}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DRY=0
[[ "${1:-}" == "--dry-run" ]] && DRY=1

say() { printf '\n▶ %s\n' "$*"; }
run() { if [[ $DRY == 1 ]]; then printf '  (dry-run) %s\n' "$*"; else "$@"; fi; }
backup() { [[ -f "$1" && $DRY == 0 ]] && cp "$1" "$1.bak" && echo "  백업: $1.bak" || true; }

case "$(uname -s)" in
  Darwin) OS=mac; BL_CFG="$HOME/Library/Application Support/Blender"; DESKTOP_CFG="$HOME/Library/Application Support/Claude/claude_desktop_config.json";;
  Linux)  OS=linux; BL_CFG="$HOME/.config/blender"; DESKTOP_CFG="$HOME/.config/Claude/claude_desktop_config.json";;
  *) echo "Windows는 install.ps1 을 쓰세요"; exit 1;;
esac

say "1/7 uv 확인 (공식 설치 프로그램만 사용, pip install uv 는 쓰지 않음)"
if ! command -v uvx >/dev/null 2>&1; then
  if [[ $OS == mac ]] && command -v brew >/dev/null 2>&1; then run brew install uv
  else run sh -c 'curl -LsSf https://astral.sh/uv/install.sh | sh'; fi
  export PATH="$HOME/.local/bin:$PATH"
fi
UVX="$(command -v uvx || echo "$HOME/.local/bin/uvx")"
echo "  uvx: $UVX"

say "2/7 Blender 찾기"
BLENDER="$(command -v blender || true)"
[[ -z "$BLENDER" && $OS == mac && -x /Applications/Blender.app/Contents/MacOS/Blender ]] && BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
BL_VER=""
if [[ -n "$BLENDER" ]]; then
  BL_VER="$("$BLENDER" --version 2>/dev/null | sed -n 's/^Blender \([0-9]*\.[0-9]*\).*/\1/p' | head -1)"
  echo "  $BLENDER (버전 ${BL_VER:-알 수 없음})"
else
  echo "  Blender 실행 파일을 못 찾았어요. 애드온 폴더만 보고 진행합니다."
fi
if [[ -n "$BL_VER" ]] && awk "BEGIN{exit !($BL_VER >= 5.1)}"; then
  echo "  참고: Blender 5.1 이상이면 Blender Lab 공식 MCP도 쓸 수 있어요(공식 페이지에서 설치법 확인)."
  echo "        이 스크립트는 커뮤니티판(mcp-for-blender)을 안전 설정과 함께 설치합니다."
fi

say "3/7 Blender 애드온 설치 (${PKG})"
if ! run env UV_PYTHON_PREFERENCE=only-managed "$UVX" --python 3.11 "$PKG" install-addon; then
  echo "  애드온 자동 설치 실패. Blender에서 Edit → Preferences → Add-ons → Install… 로 addon.py 를 직접 넣어 주세요."
fi

say "4/7 안전 시작 스크립트 복사 (자동 저장·백업·외부 다운로드 끔)"
VERS=()
if [[ -n "$BL_VER" ]]; then VERS=("$BL_VER"); elif [[ -d "$BL_CFG" ]]; then while IFS= read -r v; do VERS+=("$v"); done < <(ls "$BL_CFG" | grep -E '^[0-9]+\.[0-9]+$' || true); fi
[[ ${#VERS[@]} == 0 ]] && echo "  Blender 설정 폴더가 아직 없어요. Blender를 한 번 켠 뒤 다시 실행하세요."
for v in "${VERS[@]}"; do
  dst="$BL_CFG/$v/scripts/startup"
  run mkdir -p "$dst"; run cp "$HERE/safe_session.py" "$dst/fitroom_safe_session.py"
  echo "  → $dst/fitroom_safe_session.py"
done

say "5/7 천 검증 스크립트 복사 → ~/fitroom-blender/"
run mkdir -p "$HOME/fitroom-blender"; run cp "$HERE/fitroom_cloth_check.py" "$HOME/fitroom-blender/"

ENV_JSON='{"BLENDER_MCP_SAFE_MODE":"1","DISABLE_TELEMETRY":"true","BLENDERMCP_NO_UPDATE_CHECK":"1","UV_PYTHON_PREFERENCE":"only-managed"}'
merge_json() { # $1 파일, $2 파이썬 코드(변수 d를 고침)
  local f="$1"
  if [[ $DRY == 1 ]]; then echo "  (dry-run) $f 에 blender 항목 추가"; return; fi
  mkdir -p "$(dirname "$f")"; backup "$f"
  F="$f" CODE="$2" UVX="$UVX" PKG="$PKG" ENV_JSON="$ENV_JSON" "$UVX" --python 3.11 python - <<'PY'
import json, os
f = os.environ["F"]
try:
    d = json.load(open(f, encoding="utf-8")) if os.path.getsize(f) else {}
except FileNotFoundError:
    d = {}
exec(os.environ["CODE"])
json.dump(d, open(f, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("  저장:", f)
PY
}

say "6/7 Claude 연결 (Claude Desktop·Claude Code)"
merge_json "$DESKTOP_CFG" '
d.setdefault("mcpServers", {})["blender"] = {"command": os.environ["UVX"], "args": ["--python", "3.11", os.environ["PKG"]], "env": json.loads(os.environ["ENV_JSON"])}'
if command -v claude >/dev/null 2>&1; then
  run claude mcp remove blender --scope user >/dev/null 2>&1 || true
  run claude mcp add blender --scope user \
    -e BLENDER_MCP_SAFE_MODE=1 -e DISABLE_TELEMETRY=true -e BLENDERMCP_NO_UPDATE_CHECK=1 -e UV_PYTHON_PREFERENCE=only-managed \
    -- "$UVX" --python 3.11 "$PKG"
else
  echo "  claude 명령이 없어 Claude Code 등록은 건너뜀 (Claude Desktop만 설정)"
fi

say "7/7 Claude Code: 위험한 Blender 도구는 매번 묻기"
merge_json "$HOME/.claude/settings.json" '
ask = d.setdefault("permissions", {}).setdefault("ask", [])
for t in ["execute_blender_code", "import_asset", "generate_3d", "generate_image", "generate_video", "generate_gaussian_world", "render_cloud"]:
    n = "mcp__blender__" + t
    if n not in ask:
        ask.append(n)'

cat <<EOF

끝났어요. 확인:
  1) Claude 앱을 완전히 종료했다가 다시 켜기
  2) Blender 켜기 → 콘솔에 "[fitroom-safe] 자동 저장 2분…" → N 키 → MCP for Blender 탭에서 서버 켜짐 확인
  3) Claude에게: "Blender 장면 정보 알려줘" (get_scene_info)
천 검증(MCP 없이도 됨):
  blender -b -P ~/fitroom-blender/fitroom_cloth_check.py -- --body ~/Downloads/fitroom_body.stl --chest 104 --length 70 --fabric cotton --out ~/fitroom-blender/out
되돌리기: 바뀐 파일 옆 .bak 을 원래 이름으로, startup 폴더의 fitroom_safe_session.py 삭제.
EOF
