# fated 다국어판 — 인수인계 문서

다른 계정의 Claude가 이 폴더만 보고 작업을 이어갈 수 있도록 정리한 문서입니다.
(마지막 정리: 2026-11-29)

---

## 0. 새 Claude에게 보낼 첫 메시지 (복사해서 사용)

> 첨부한 `HANDOFF.md`와 `fated-saju-multilang.zip`(또는 `saju-standalone.html`)은 내가 만들고 있는 모바일 전용 한국 사주 서비스 **fated**의 다국어판이야. 한국어·일본어·중국어(간체)·미얀마어를 화면 상단 버튼으로 바꿀 수 있어. 먼저 HANDOFF.md를 읽고 구조를 파악한 다음, 이 파일로 **새 아티팩트**를 만들어 줘. 이미지 4개(webp)는 페이지와 같은 위치의 별도 파일로 함께 게시하고, 압축 파일을 못 열면 saju-standalone.html 하나로 게시해 줘. 앞으로 수정할 때는 src/ 폴더의 파일을 고치고 `node tools/build.js`로 다시 만들고, `node tools/verify.js .`로 검사해 줘.

- **Claude Code(데스크톱 앱 Code 탭)를 쓰는 경우:** zip을 풀고 그 폴더를 열어서 위 메시지를 보내면 됩니다.
- **claude.ai 채팅만 쓰는 경우:** `HANDOFF.md`와 `saju-standalone.html`을 첨부하세요. 이미지가 모두 안에 들어 있는 한 파일이라 그대로 게시할 수 있습니다. zip은 업로드가 안 될 수 있습니다.

---

## 1. 서비스 개요

- **fated** — 미얀마 사용자를 주 대상으로 한 모바일 전용 한국 사주(연애운) 서비스. 화면 폭 430px 기준.
- 흐름: 홈 카드 → 인트로 2단계 → 출생 정보 입력 → 결과 9페이지 → 공유
- 결과 9페이지: ① 오늘의 연애운 ② 사주표 ③ 오행 분포 ④ 오행 비율 ⑤ 용신 ⑥ 신강신약 ⑦ 대운 ⑧ 연애 시기 ⑨ 잘 맞는 사람(+연애 사주 요약, 링크 공유)
- 하단 메뉴: 홈 / 오늘의 운세 / **지도**(아시아 지도 + 나라별 스탬프. 한국만 열림, 중국·일본·미얀마는 "준비 중", 나머지는 "곧 열려요")
- 상단 오른쪽 **지구본 버튼(KO/JA/ZH/MY)** 으로 언어 전환

### 원본과 다국어판
| | 원본 (미얀마어 전용) | 다국어판 (이 폴더) |
|---|---|---|
| 링크 | claude.ai/artifact/Nz5K23wvwHSSjYK5vopeZP | claude.ai/artifact/T1Pd77PtASYCXTUgEzHJyk |
| 기준 버전 | 1795794232 | 위 원본 1795794232 기준으로 동기화됨 |

두 링크 모두 **이전 계정의 비공개 아티팩트**라서, 새 계정에서는 열거나 수정할 수 없습니다(공유 메뉴에서 공유하면 보기는 가능). 새 계정에서는 이 폴더의 파일로 새 아티팩트를 만들면 됩니다.

---

## 2. 폴더 구조

```
fated-saju-multilang/
├─ HANDOFF.md               ← 이 문서
├─ saju-multilang.html      ← 아티팩트용 페이지 (빌드 결과물, 직접 수정 금지)
├─ saju-standalone.html     ← 이미지까지 들어 있는 완전한 HTML 한 파일 (브라우저로 바로 열림)
├─ chill-logo.webp, mudang-kr.webp, mudang-face.webp, asia-map.webp   ← 이미지 4개
├─ original-latest.html     ← 다국어판의 기준이 된 원본(미얀마어판) 소스
├─ src/                     ← 실제로 수정하는 소스
│  ├─ app.js                ← 앱 로직 (원본 로직 + 언어 전환). /*@@I18N@@*/ 자리에 언어팩이 들어감
│  ├─ markup.html           ← 화면 마크업 (문구 자리는 data-i / data-ih / data-ia 속성)
│  ├─ extra.css             ← 언어 전환 버튼·메뉴, 언어별 폰트
│  ├─ i18n-my.js            ← 미얀마어 (원본 문장 그대로)
│  ├─ i18n-ko.js            ← 한국어
│  ├─ i18n-ja.js            ← 일본어
│  └─ i18n-zh.js            ← 중국어 간체
└─ tools/
   ├─ build.js              ← node tools/build.js → 위 두 HTML 생성
   ├─ verify.js             ← 문법 + 4개 언어팩 키 일치 검사
   ├─ verify-today.js       ← 오늘의 운세·잘 맞는 사람 문장을 모든 경우로 렌더링 검사
   └─ serve.js              ← 로컬 미리보기 (node tools/serve.js . 5178 → http://localhost:5178)
```

### 빌드 방식
`tools/build.js`는 다음을 순서대로 이어 붙입니다.
1. `original-latest.html`의 `<style>` 블록(원본 CSS 그대로)
2. `src/extra.css`
3. `src/markup.html`
4. 원본의 **SAJU 계산 엔진**(`/* Saju (Four Pillars) core` ~ 첫 `})();`) — **원본 그대로 복사, 절대 수정하지 않음**
5. `src/app.js` (+ 4개 언어팩)
6. lunar-javascript 로더(`<script id="lunar-lib">`, jsdelivr → unpkg 대체)

---

## 3. 다국어 구조

- `I18N.my / ko / ja / zh` 네 개의 언어팩. 키 구성은 모두 같아야 함(`verify.js`가 검사).
- 현재 언어팩은 `L`. 화면 고정 문구는 마크업 속성으로 채움:
  - `data-i="key"` → textContent
  - `data-ih="key"` → innerHTML (줄바꿈 `<br>`이 있는 문구만)
  - `data-ia="placeholder:key,aria-label:key"` → 속성
- 결과 문장은 앱이 **계산 값만** 넘기고, 문장 조립은 각 언어팩 함수가 담당(`stToday`, `stTable`, `stLove`, `stPartner` 등). 어순·조사가 언어마다 달라서.
- 한국어 조사는 `jo(단어,'이','가')` 헬퍼로 받침에 맞춰 붙임.
- 언어 결정 순서: URL `?lang=ko|ja|zh|my` → 저장된 선택(localStorage `fated-lang`) → 브라우저 언어 → 미얀마어
- 폰트: 미얀마어·한국어 기본 로드, 일본어(Noto Sans/Serif JP)·중국어(Noto Sans/Serif SC)는 그 언어를 고를 때만 Google Fonts에서 불러옴.
- **문구를 새로 추가할 때:** 4개 언어팩 모두에 같은 키를 넣고 `node tools/verify.js .` 실행.

---

## 4. 호스팅(Vercel) 모드

- 페이지에 `<meta name="chill-hosted">`가 있으면 호스팅 모드:
  - 화면마다 URL 변경 + Vercel Web Analytics 이벤트(`window.va`)
  - 공유 링크 `/?r=<출생정보>&n=<이름>` → 친구가 열면 공유한 사람 결과가 바로 열림
- 아티팩트에서는 공유 버튼이 링크 대신 문구만 복사됨(원본과 같은 동작). 로컬에서는 `#r-19960715-1320-s-f` 같은 해시로 공유 화면을 시험할 수 있음.

---

## 5. 지금까지의 결정 · 알려진 사항

- **출생 시간 기준:** 모든 언어에서 미얀마 표준시(UTC+6:30, 지방시 보정 −5분)로 계산. 원본과 같으며 입력 안내 문구에도 그렇게 표시. 한국·일본 출생자는 시주가 다를 수 있음 → 필요하면 출생지 시간대 선택 추가 검토.
- **오늘의 운세 날짜·행운의 시간:** 미얀마 날짜/시간 기준(원본과 같음).
- **원본에서 호출되지 않는 코드는 옮기지 않음:** `score`, `pageCompare`, `bindCompare`, `stMatch`(궁합 코드 페이지 등). 그래서 원본과 미얀마어 문장을 대조하면 이 함수들에 있는 49개 구간만 "없음"으로 나오는 것이 정상.
- **원본 대비 고친 점:** 설명이 없는 신살(六害殺·劫殺·災殺)이 "undefined"로 찍히던 문제 → 설명 있는 신살만 표시.
- **번역 시 조정:** 원본 미얀마어 가이드 4번째 페이지는 "태어난 달 2배 가중"이라고 하지만 실제 계산은 월지 30점(다른 글자 10점) → 한·일·중 번역에서는 "가장 큰 비중"으로 표현.
- **기본 이름:** 공유 링크에 이름이 없을 때 한국어 "게스트", 일본어 "ゲスト", 중국어 "朋友", 미얀마어 원본 그대로.
- **원본 로직 그대로 둔 부분:** 배우자성이 "偏官, 偏官, 偏官(3개)"처럼 중복 표시될 수 있음.
- **중국어는 간체.** 사주표의 한자(時·日·月·年, 十星 등)는 한국 사주 느낌을 위해 모든 언어에서 번체 그대로.
- **지도 이미지(asia-map.webp):** 영어 지명 + 각국 고유 문자라 모든 언어에서 공용. 스탬프 아래 이름표만 언어별 번역.

---

## 6. 원본이 또 업데이트되면 (동기화 절차)

1. 원본의 새 `index.html`에서 `<body>` 안쪽만 떼어 `original-new.html`로 저장
2. `original-latest.html`과 비교(diff)해서 바뀐 부분 파악 — SAJU 엔진·CSS는 빌드 때 자동으로 따라옴
3. 바뀐 화면 로직은 `src/app.js`, 마크업은 `src/markup.html`에 반영
4. 새 미얀마어 문장은 `src/i18n-my.js`에 **원문 그대로**, 같은 키로 ko/ja/zh 번역 추가
5. `original-new.html`을 `original-latest.html`로 교체 → `node tools/build.js` → `node tools/verify.js .` → `node tools/verify-today.js .`
6. 미얀마어 원문 대조: 원본의 미얀마어 구간이 빌드 결과에 모두 들어 있는지 확인(호출되지 않는 코드의 문장은 예외)
7. 브라우저(`node tools/serve.js . 5178`)에서 4개 언어 × 결과 9페이지, 지도, 공유 링크 확인 후 게시

---

## 7. 게시(아티팩트) 방법

- **파일 여러 개로 게시:** `saju-multilang.html`을 페이지로, `chill-logo.webp`·`mudang-kr.webp`·`mudang-face.webp`·`asia-map.webp`를 같은 위치의 별도 파일로 함께 게시.
- **한 파일로 게시:** `saju-standalone.html` 하나만 게시(이미지 내장, 약 740KB).
- 외부 리소스: lunar-javascript@1.7.3(jsdelivr, 실패 시 unpkg), Google Fonts. 둘 다 인터넷 연결이 필요.
- 아티팩트는 기본 비공개이므로 다른 사람에게 보여 주려면 공유 메뉴에서 공유.
