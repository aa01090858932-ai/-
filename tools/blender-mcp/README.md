# Blender MCP 설치 키트 (피팅룸용, 2026-12-15)

Blender MCP(커뮤니티판 `mcp-for-blender`, 예전 이름 `blender-mcp`)를 **단점을 보완한 설정으로** 설치합니다.
피팅룸 앱 자체는 Blender 없이 돌아가고, Blender는 **옷 천 검증·고화질 렌더 같은 오프라인 작업**에만 씁니다.

## 단점 → 보완

| 단점·주의사항 | 이 키트의 보완 | 어디서 |
| --- | --- | --- |
| `execute_blender_code`가 AI가 쓴 파이썬을 그대로 실행 | `BLENDER_MCP_SAFE_MODE=1`: 파일 직접 읽기·쓰기, 다른 프로그램 실행, 네트워크, 계속 남는 코드 설치를 막음(공식 기능). Claude Code에서는 이 도구를 **매번 묻기** | 설치 스크립트 6·7단계 |
| 실수로 작업 파일이 망가짐 ("ALWAYS save your work") | 2분 자동 저장, 이전 판 3개(.blend1~3), 파일을 열 때마다 원본을 `~/fitroom-blender-backups/`에 시간 붙여 복사(최근 30개) | `safe_session.py` |
| 2026년 CVE 4건(Poly Haven 다운로더 경로 조작 포함) | 검토한 버전 **2.6.4로 고정**하고 자동 업데이트 확인 끔. 외부 에셋 다운로드(Poly Haven·Sketchfab·Poly Pizza)와 AI 3D·이미지·영상 생성 연동은 시작할 때 끔. 에셋 가져오기·생성 도구도 매번 묻기 | `install.*`, `safe_session.py` |
| 세밀한 모델링·리깅은 부정확 | AI에게 자유 모델링을 시키지 않음. 검증된 스크립트 `fitroom_cloth_check.py`만 정해진 인자로 부르게 함(결과가 매번 같고, 쓰는 곳은 `--out` 폴더 하나). 얼굴·리깅은 앱(`rig.js`·`drive.js`)이 맡음 | `fitroom_cloth_check.py` |
| 연동이 가끔 들쭉날쭉 | 천 검증은 MCP 없이 `blender -b -P`로도 돌아감 → MCP가 안 붙어도 작업이 멈추지 않음 | 아래 '천 검증' |
| 익명 사용 기록 전송 | `DISABLE_TELEMETRY=true` (익명 기록까지 끔) | 설치 스크립트 6단계 |
| GUI 앱이 `uvx`를 못 찾음(`spawn uvx ENOENT`) | Claude Desktop 설정에 uvx **전체 경로**를 넣음, Python 3.11 고정 + `UV_PYTHON_PREFERENCE=only-managed` | 설치 스크립트 6단계 |
| 원격 접속은 인증·암호화 없음 | `localhost`(기본값)만 씀. 키트는 `BLENDER_HOST`를 바꾸지 않음 | — |

Blender **5.1 이상**이면 Blender Lab의 **공식 MCP**도 선택지예요. 설치 스크립트가 버전을 보고 알려 주지만, 공식판 설치법은 공식 페이지에서 확인하세요(이 키트는 커뮤니티판을 설치합니다).

## 설치

Windows (PowerShell):

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1 -DryRun   # 무엇을 바꿀지 먼저 보기
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

macOS·Linux:

```bash
bash install.sh --dry-run
bash install.sh
```

하는 일: ① uv 설치(공식 설치 프로그램) ② Blender 찾기·버전 확인 ③ 애드온 설치(`uvx --python 3.11 mcp-for-blender==2.6.4 install-addon`) ④ `safe_session.py`를 Blender `scripts/startup`에 복사 ⑤ `fitroom_cloth_check.py`를 `~/fitroom-blender/`에 복사 ⑥ Claude Desktop 설정 + (있으면) `claude mcp add` ⑦ `~/.claude/settings.json` `permissions.ask`에 위험 도구 7개 추가. 바꾸는 파일은 모두 `.bak`로 먼저 복사합니다.

설치 뒤: Claude 앱을 완전히 종료 후 다시 켜기 → Blender 켜기(콘솔에 `[fitroom-safe] 자동 저장 2분…`) → `N` 키 → **MCP for Blender** 탭에서 서버가 켜졌는지 확인 → Claude에게 "Blender 장면 정보 알려줘".

## 천 검증 (옷 근사가 맞는지)

1. 피팅룸에서 아바타를 만든 뒤 개발자 콘솔(F12)에 `await __downloadBody()` → 저장 확인창에서 허용 → `fitroom_body.stl`(A자세 맨몸, 미터) 저장. 게시본 밖(로컬·배포본)에서는 `__downloadBody('glb')`로 GLB도 됨
2. 옷 사이즈표의 가슴단면 × 2, 총장으로:

```bash
blender -b -P ~/fitroom-blender/fitroom_cloth_check.py -- --body ~/Downloads/fitroom_body.stl --chest 104 --length 70 --fabric cotton --out ~/fitroom-blender/out --render
```

결과 `cloth_check.json`: 높이별 `ease_cm`(옷이 몸에서 떨어진 거리), `inside_ratio`(천이 몸을 뚫은 점 비율, 1% 넘으면 `ok: false`), `garment_smaller_than_body`. 앱 결론 카드의 부위별 여유와 비교합니다. `--render`면 정면·옆 PNG도 저장.

MCP로 부를 때 규칙: Claude에게 "fitroom_cloth_check.py를 이 인자로 돌려줘"처럼 **스크립트 실행만** 시키고, 장면을 직접 고치는 코드는 허용하지 않습니다(매번 묻기 창에서 내용 확인).

## 확인한 것 (2026-12-15, 클라우드 세션)

- `install.sh`: 가짜 홈 폴더에서 실제 실행 → 애드온 2.6.4 설치, 시작 스크립트 복사, Claude Desktop 설정 생성, 기존 `settings.json`의 다른 항목을 지키며 `ask` 7개 병합(+ `.bak`), 다시 실행해도 중복 없음. `--dry-run` 확인
- 고정 버전 MCP 서버를 안전 모드·텔레메트리 끔으로 띄워 도구 13개 목록 확인(권한 이름과 일치)
- `safe_session.py`: Blender 5.0.1(파이썬 모듈)에서 자동 저장 2분·이전 판 3개 설정, 파일 열 때 백업 생성 확인
- `fitroom_cloth_check.py`: Blender 5.0.1에서 데모 마네킹·GLB 두 경로, 면·데님, 렌더까지 실행. 데모(가슴 둘레 약 95cm 몸 + 104cm 옷): 높이별 여유 2.0~4.4cm, 천이 몸을 뚫은 점 0%
- **실제 피팅룸 몸 (2026-12-15)**: 브라우저(Playwright, 여 162cm·52kg)에서 `__downloadBody()`로 STL을 내보내 `--body`로 실행 → 키 1.62m로 바로 서서 들어옴, 가슴 92cm·총장 62cm 면 티: 높이별 여유 2.6~4.5cm. 단, 뚫림 2.9%로 `ok: false` — 소매 없는 통이라 A자세 팔과 겹치는 점까지 세는 것으로 보임(팔을 빼고 세는 보완 필요)
- **확인 못 한 것**: `install.ps1`은 이 환경에 PowerShell이 없어 실행해 보지 못함(같은 단계의 `install.sh`로 확인). Blender GUI의 애드온 사이드바·MCP 연결은 사용자 컴퓨터에서 확인 필요
