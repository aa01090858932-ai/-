# 웹과 앱을 같은 코드로 (인스타그램처럼)

한 소스(`src/`)에서 세 가지를 동시에 만듭니다.

| 대상 | 무엇을 쓰나 | 결과 |
|---|---|---|
| 웹사이트 | `www/` 폴더를 Vercel에 배포 | fortunaut 도메인 |
| 설치형 웹앱(PWA) | 같은 `www/` + `manifest.webmanifest` + `sw.js` | 휴대폰 홈 화면 아이콘, 오프라인에서 마지막 화면 보기 |
| 스토어 앱(iOS·Android) | Capacitor가 `www/`를 감쌈 | App Store·Google Play |

## 앱을 만들 때 할 일 (코드 수정 없이, 명령만)

1. Mac에 Xcode, Android Studio, Node 설치
2. `npm install`
3. `npx cap add ios`, `npx cap add android` (최초 1회)
4. `npm run app:ios` 또는 `npm run app:android`. 빌드, 동기화, 개발 도구 열기를 한 번에 함.
5. 아이콘·스플래시: `@capacitor/assets`로 `icon-512.png`에서 생성

## 플랫폼 차이는 한 곳에서만 처리

`src/platform.js`가 담당합니다.
- `PLATFORM`(web·ios·android), `IS_APP`, `IS_STANDALONE`. `<html>`에 `is-app`, `is-standalone` 클래스를 붙여 CSS로도 구분 가능.
- `nativeShare(text,url)`: 앱과 설치형 웹앱에서는 공유 시트, 일반 웹에서는 링크 복사.
- `openExternal(url)`: 앱에서는 인앱 브라우저, 웹에서는 새 탭.
- 홈 화면 추가 안내(설정 > 앱): Android·크롬은 설치 버튼, iOS는 “공유 → 홈 화면에 추가” 안내.

## 앱으로 낼 때 꼭 알아 둘 것

- **애플 4.3(b):** 운세는 '포화 카테고리'입니다. 심사 메모에 차별점(여러 나라 비교, 여권, 출처 있는 백과, 5개 언어)을 적어야 합니다.
- **결제:** 앱 안에서 디지털 콘텐츠를 팔면 원칙적으로 스토어 인앱결제(수수료 15~30%)를 써야 합니다. 웹 결제로 바로 연결하는 버튼은 정책 위반이 될 수 있으니, 유료화 전에 그때의 정책을 다시 확인하세요.
- **로그인:** Google·카카오 같은 외부 로그인을 넣으면 iOS는 'Sign in with Apple'도 함께 넣어야 하는 경우가 많습니다. 로그인 화면에 이미 Apple 버튼이 있습니다.
- **계정 삭제:** 앱 안에서 계정 삭제가 가능해야 합니다. 설정 > 내 데이터에 이미 있습니다.
- **개인정보:** 스토어의 개인정보 라벨(수집 항목)을 처리방침과 같게 작성해야 합니다.
