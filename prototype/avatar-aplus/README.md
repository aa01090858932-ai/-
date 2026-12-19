# A+ 3D 아바타 프로토타입

[5. 3D 캐릭터 시안 방향](../../docs/design/05-3d-concept-directions.md)에서 확정한 **A+ 방향**(7.5등신, 매트 피부, 단순한 얼굴, 뉴트럴 스튜디오 조명)을 웹 3D(three.js)로 확인하는 프로토타입입니다.

기본 도형(원기둥, 구, 회전체)으로만 만들어서 **비율, 질감, 조명, 케이지 방식**을 확인하는 용도입니다. 실제 캐릭터는 리깅된 메시로 다시 만듭니다.

## 실행

ES 모듈을 쓰므로 파일을 직접 열지 말고 로컬 서버로 여세요.

```bash
cd prototype/avatar-aplus && python3 -m http.server 8000
```

브라우저에서 `http://localhost:8000` 을 엽니다.

## 확인할 수 있는 것

- **헤어 스타일 4종**(숏컷, 단발, 긴 머리, 올림머리)과 **헤어 컬러 5종**
- **얼굴형 3종**(둥근형, 계란형, 각진형)
- **눈 3종**(둥근 눈, 가는 눈, 웃는 눈), **표정 3종**(기본, 미소, 시크), 볼 혈색 진하게/옅게, 주근깨 켜기/끄기
- **눈썹 모양 3종**(일자, 아치, 각진), **눈 크기 3단계**(작게, 보통, 크게)
- **립 컬러 4종**(내추럴, 코랄, 로즈, 누드)
- **얼굴 가까이 보기**: 카메라를 얼굴 높이로 당겨서 확인
- **원피스 슬롯**: 셔츠 원피스(허리끈 매듭, 단추 여밈이 스커트까지, 개더 A라인 미디), 니트 원피스(일자 미디, 꽈배기가 밑단까지, 골지 밑단). 색 5종. 고르면 상의·하의 대신 입고, 아우터는 위에 겹침. URL `?dress=shirt&dressColor=navy`
- **옷 디테일**: 셔츠 깃, 주머니, 라펠, 견장, 버클, 소매 단추, 벨트 고리, 바지 주름선, 데님 롤업·스티치·리벳, 신발끈·굽, 소재별 결(니트·데님·울), 옆선·진동·요크 솔기, 벨트 버클, 트렌치 건 플랩, 포켓 스퀘어, 로퍼 웰트, 첼시 부츠 밴드, 바지 바깥 옆선, 데님 동전 주머니, 스니커즈 끈 구멍·폭싱 라인, 트렌치 벨트 고리, 니트 꽈배기 무늬, 라펠 상침·단춧구멍, 티셔츠 가슴 주머니, 스커트 주름 박음질, 트렌치 소매 버클, 스커트용 양말, 페니 슬롯, 슬랙스 턴업, 블레이저 다트, 니트 소매 꽈배기, 데님 뒤 요크·오각형 뒷주머니, 슬랙스 뒷주머니 단추, 셔츠 소매 트임 덧단, 스니커즈 리본, 블레이저 티켓 포켓, 트렌치 벨트 구멍, 부츠 앞코 이음새, 슬랙스 턱, 셔츠 칼라 단추·등 주름, 앞 지퍼 J자 스티치, 트렌치 목 여밈 탭, 스니커즈 텅, 니트·울 솜털 광, 가죽·금속 반사
- **접촉 그림자(AO)**: 겹친 옷 사이 옅은 그림자. 패널에서 끄거나 URL `ao=0` URL `cam=top`(상반신), `cam=feet`(발)로 클로즈업
- **체형 프리셋 5종** (슬림, 기본, 곡선, 어깨 넓음, 플러스): 같은 옷이 체형에 맞춰 자동으로 바뀜
- **케이지 보기**: 옷이 따라가는 기준 틀(몸 + 일정 간격)을 파란 선으로 표시
- **옷 템플릿**: 상의(셔츠, 티셔츠, 니트) × 6색, 아우터(없음, 블레이저, 트렌치) × 4색, 하의(와이드 슬랙스, 스트레이트 데님, 플리츠 스커트) × 6색, 신발(로퍼, 스니커즈, 앵클 부츠)
- **피부톤 5종**
- **머리 단위 눈금**: 7.5등신 비율 확인

URL 파라미터로 초기 상태를 정할 수 있습니다: `?preset=B5&shirt=black&pants=beige&face=square&lip=coral&hair=long&hc=3&expr=smile&eye=happy&cam=face&spin=0&cage=1&angle=30&brow=angled&eyeSize=L&freckles=1&blush=0&top=knit&outer=trench&outerColor=navy&bottom=skirt&shoes=boots`

색 파라미터: `shirt`는 상의 색, `pants`는 하의 색, `outerColor`는 아우터 색입니다.

## 옷만 내보내기 (Blender 등)

조작 패널 맨 아래 **옷만 GLB로 내보내기** 버튼을 누르면 아바타 몸·얼굴·머리는 빼고 옷 템플릿 15개를 한 파일(`avatar-garments.glb`)로 받습니다.

- 담기는 것: `Top_shirt`, `Top_tee`, `Top_knit`, `Dress_shirt`, `Dress_knit`, `Outer_blazer`, `Outer_trench`, `Bottom_wide`, `Bottom_denim`, `Bottom_skirt`, `Shoes_loafer`, `Shoes_sneaker`, `Shoes_boots`, `Socks_crew_white`, `Socks_dark`. 슬롯별 묶음(Top, Dress, Outer, Bottom, Shoes, Socks) 아래에 있음
- 배치: 옷마다 입었을 때 높이 그대로, 옆으로 0.75m씩 한 줄. 단위는 미터(키 1.8m 기준 체형)
- 색: 내보낼 때 고른 색. 하의는 셔츠를 넣어 입은 상태로 만들어 벨트·주머니 디테일까지 들어감
- 미리 만든 파일: `exports/avatar-garments.glb` (상의 화이트, 하의 차콜, 아우터 카멜)
- Blender에서 여는 법: File → Import → glTF 2.0 (.glb/.gltf)

Blender에서 알아 둘 점:
- 옷 하나가 원통·판·관 같은 기본 도형 여러 개로 되어 있어서 한 장짜리 메시가 아님. 천 시뮬레이션·리깅용으로 쓰려면 이 모델을 참고해 새로 모델링(리토폴로지)해야 함
- 뼈대(리깅)와 UV 전개가 없음
- 데님 능직 같은 결은 범프맵(`EXT_materials_bump`)으로 들어 있어서, 이 확장을 읽지 못하는 프로그램에서는 빠짐. 색·무늬 텍스처와 니트·울 솜털 광(sheen)은 들어감
- **Blender에 바로 넣기**: `exports/avatar-garments.blend`를 열거나(File → Append → Collection → `Avatar Garments`로 지금 장면에 추가), 열려 있는 장면에서 `exports/import_to_blender.py`를 Scripting 탭에서 실행하면 `Avatar Garments` 컬렉션으로 GLB를 가져옵니다. Blender 5.3에서 가져오기·렌더 확인(텍스처 27장 파일 안에 포함)

## 구조

| 파일 | 내용 |
|---|---|
| `index.html` | 화면 레이아웃과 조작 패널 |
| `main.js` | 장면, 조명, 아바타 생성 (몸 치수 → 케이지 → 옷) |
| `vendor/` | three.js r187 (MIT, `THREE_LICENSE`). `vendor/addons/`는 AO용 후처리 모듈(EffectComposer, GTAOPass 등), 반사 환경(RoomEnvironment), GLB 내보내기(GLTFExporter) |
| `exports/avatar-garments.glb` | 옷만 내보낸 GLB (Blender 등에서 열기) |

## 한계

- 기본 도형이라 관절·옷 주름·손이 단순함
- 옷은 몸 치수에서 간격을 띄운 형태라 실제 천의 처짐이 없음
- 얼굴·헤어는 정해진 선택지만 있음 (사진 기반 자동 생성 없음)
- 헤어는 단단한 덩어리라 머리카락 흐름·움직임이 없음
- 휴대폰 성능 측정은 아직 안 함
