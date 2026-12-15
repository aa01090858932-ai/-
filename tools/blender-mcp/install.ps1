# 피팅룸용 Blender MCP 설치 (Windows PowerShell, 2026-12-15)
# install.sh 와 같은 일: 버전 고정(mcp-for-blender==2.6.4), 안전 모드, 텔레메트리 끔,
# Claude Code 위험 도구 매번 묻기, Blender 시작 스크립트(자동 저장·백업·외부 다운로드 끔).
# 바꾸는 파일은 .bak 으로 먼저 복사. 다시 실행해도 같은 결과.
#
# 사용 (PowerShell):  powershell -ExecutionPolicy Bypass -File .\install.ps1
#                     powershell -ExecutionPolicy Bypass -File .\install.ps1 -DryRun
param([switch]$DryRun)
$ErrorActionPreference = 'Stop'
$Version = '2.6.4'
$Pkg = "mcp-for-blender==$Version"
$Here = Split-Path -Parent $MyInvocation.MyCommand.Path
$EnvVars = [ordered]@{ BLENDER_MCP_SAFE_MODE = '1'; DISABLE_TELEMETRY = 'true'; BLENDERMCP_NO_UPDATE_CHECK = '1'; UV_PYTHON_PREFERENCE = 'only-managed' }
$RiskyTools = 'execute_blender_code', 'import_asset', 'generate_3d', 'generate_image', 'generate_video', 'generate_gaussian_world', 'render_cloud'

function Say($t) { Write-Host "`n> $t" -ForegroundColor Cyan }
function Backup($f) { if ((Test-Path $f) -and -not $DryRun) { Copy-Item $f "$f.bak" -Force; Write-Host "  백업: $f.bak" } }
function Read-Json($f) {
  if (Test-Path $f) { $raw = Get-Content $f -Raw -Encoding UTF8; if ($raw.Trim()) { return $raw | ConvertFrom-Json } }
  return [pscustomobject]@{}
}
function Write-Json($obj, $f) {
  if ($DryRun) { Write-Host "  (dry-run) $f 저장"; return }
  New-Item -ItemType Directory -Force -Path (Split-Path $f) | Out-Null
  Backup $f
  # BOM 없는 UTF-8 (Claude 앱이 BOM 있는 JSON을 못 읽는 경우가 있음)
  [IO.File]::WriteAllText($f, ($obj | ConvertTo-Json -Depth 20), (New-Object Text.UTF8Encoding($false)))
  Write-Host "  저장: $f"
}
function Set-Prop($obj, $name, $value) {
  if ($obj.PSObject.Properties[$name]) { $obj.$name = $value } else { $obj | Add-Member -NotePropertyName $name -NotePropertyValue $value }
}

Say '1/7 uv 확인 (공식 설치 프로그램만, pip install uv 는 쓰지 않음)'
$uvx = (Get-Command uvx -ErrorAction SilentlyContinue).Source
if (-not $uvx) {
  if ($DryRun) { Write-Host '  (dry-run) winget install --id=astral-sh.uv -e' }
  elseif (Get-Command winget -ErrorAction SilentlyContinue) { winget install --id=astral-sh.uv -e --accept-source-agreements --accept-package-agreements }
  else { powershell -ExecutionPolicy ByPass -c 'irm https://astral.sh/uv/install.ps1 | iex' }
  $env:Path = "$env:USERPROFILE\.local\bin;$env:LOCALAPPDATA\Microsoft\WinGet\Links;$env:Path"
  $uvx = (Get-Command uvx -ErrorAction SilentlyContinue).Source
  if (-not $uvx) { $uvx = "$env:USERPROFILE\.local\bin\uvx.exe" }
}
Write-Host "  uvx: $uvx  (Claude 앱은 터미널 PATH를 못 보므로 설정에 전체 경로로 넣음)"

Say '2/7 Blender 찾기'
$blender = (Get-Command blender -ErrorAction SilentlyContinue).Source
if (-not $blender) {
  $blender = Get-ChildItem "$env:ProgramFiles\Blender Foundation\*\blender.exe" -ErrorAction SilentlyContinue | Sort-Object FullName -Descending | Select-Object -First 1 -ExpandProperty FullName
}
$blVer = $null
if ($blender) {
  $line = (& $blender --version 2>$null | Select-Object -First 1)
  if ($line -match 'Blender (\d+\.\d+)') { $blVer = $Matches[1] }
  Write-Host "  $blender (버전 $blVer)"
  if ($blVer -and [version]$blVer -ge [version]'5.1') {
    Write-Host '  참고: Blender 5.1 이상이면 Blender Lab 공식 MCP도 쓸 수 있어요(공식 페이지에서 설치법 확인).'
    Write-Host '        이 스크립트는 커뮤니티판(mcp-for-blender)을 안전 설정과 함께 설치합니다.'
  }
} else { Write-Host '  Blender 실행 파일을 못 찾았어요. 설정 폴더만 보고 진행합니다.' }

Say "3/7 Blender 애드온 설치 ($Pkg)"
if ($DryRun) { Write-Host "  (dry-run) $uvx --python 3.11 $Pkg install-addon" }
else {
  $env:UV_PYTHON_PREFERENCE = 'only-managed'
  & $uvx --python 3.11 $Pkg install-addon
  if ($LASTEXITCODE -ne 0) {
    Write-Host '  자동 설치 실패. Smart App Control이 막았다면: py -m pip install mcp-for-blender==2.6.4 ; py -m blender_mcp install-addon' -ForegroundColor Yellow
  }
}

Say '4/7 안전 시작 스크립트 복사 (자동 저장·백업·외부 다운로드 끔)'
$blCfg = Join-Path $env:APPDATA 'Blender Foundation\Blender'
$vers = @()
if ($blVer) { $vers = @($blVer) }
elseif (Test-Path $blCfg) { $vers = Get-ChildItem $blCfg -Directory | Where-Object Name -match '^\d+\.\d+$' | Select-Object -ExpandProperty Name }
if (-not $vers) { Write-Host '  Blender 설정 폴더가 아직 없어요. Blender를 한 번 켠 뒤 다시 실행하세요.' }
foreach ($v in $vers) {
  $dst = Join-Path $blCfg "$v\scripts\startup"
  if ($DryRun) { Write-Host "  (dry-run) → $dst\fitroom_safe_session.py"; continue }
  New-Item -ItemType Directory -Force -Path $dst | Out-Null
  Copy-Item (Join-Path $Here 'safe_session.py') (Join-Path $dst 'fitroom_safe_session.py') -Force
  Write-Host "  → $dst\fitroom_safe_session.py"
}

Say '5/7 천 검증 스크립트 복사 → %USERPROFILE%\fitroom-blender\'
$tools = Join-Path $env:USERPROFILE 'fitroom-blender'
if (-not $DryRun) { New-Item -ItemType Directory -Force -Path $tools | Out-Null; Copy-Item (Join-Path $Here 'fitroom_cloth_check.py') $tools -Force }

Say '6/7 Claude 연결 (Claude Desktop·Claude Code)'
$desktopCfg = Join-Path $env:APPDATA 'Claude\claude_desktop_config.json'
$cfg = Read-Json $desktopCfg
if (-not $cfg.PSObject.Properties['mcpServers']) { Set-Prop $cfg 'mcpServers' ([pscustomobject]@{}) }
Set-Prop $cfg.mcpServers 'blender' ([pscustomobject]@{ command = $uvx; args = @('--python', '3.11', $Pkg); env = [pscustomobject]$EnvVars })
Write-Json $cfg $desktopCfg
if (Get-Command claude -ErrorAction SilentlyContinue) {
  $envArgs = foreach ($k in $EnvVars.Keys) { '-e'; "$k=$($EnvVars[$k])" }
  if ($DryRun) { Write-Host "  (dry-run) claude mcp add blender --scope user $envArgs -- $uvx --python 3.11 $Pkg" }
  else {
    claude mcp remove blender --scope user 2>$null | Out-Null
    claude mcp add blender --scope user @envArgs -- $uvx --python 3.11 $Pkg
  }
} else { Write-Host '  claude 명령이 없어 Claude Code 등록은 건너뜀 (Claude Desktop만 설정)' }

Say '7/7 Claude Code: 위험한 Blender 도구는 매번 묻기'
$setFile = Join-Path $env:USERPROFILE '.claude\settings.json'
$set = Read-Json $setFile
if (-not $set.PSObject.Properties['permissions']) { Set-Prop $set 'permissions' ([pscustomobject]@{}) }
$ask = @()
if ($set.permissions.PSObject.Properties['ask']) { $ask = @($set.permissions.ask) }
foreach ($t in $RiskyTools) { $n = "mcp__blender__$t"; if ($ask -notcontains $n) { $ask += $n } }
Set-Prop $set.permissions 'ask' $ask
Write-Json $set $setFile

Write-Host @"

끝났어요. 확인:
  1) Claude 앱을 트레이에서 완전히 종료했다가 다시 켜기
  2) Blender 켜기 → 콘솔에 "[fitroom-safe] 자동 저장 2분…" → N 키 → MCP for Blender 탭에서 서버 켜짐 확인
  3) Claude에게: "Blender 장면 정보 알려줘" (get_scene_info)
천 검증(MCP 없이도 됨):
  & "$blender" -b -P "$tools\fitroom_cloth_check.py" -- --body "$env:USERPROFILE\Downloads\fitroom_body.stl" --chest 104 --length 70 --fabric cotton --out "$tools\out"
되돌리기: 바뀐 파일 옆 .bak 을 원래 이름으로, startup 폴더의 fitroom_safe_session.py 삭제.
"@
