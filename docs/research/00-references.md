# 0. 레퍼런스 목록

AI 코디·추천 패션 플랫폼의 아바타를 설계하기 위해 15개 서비스를 조사했습니다.
아바타가 **무엇을 위해 존재하는가**에 따라 네 유형으로 나눴습니다.

| 유형 | 아바타의 역할 | 서비스 |
|---|---|---|
| A. 표현형 (스타일라이즈드 3D) | 나를 대신하는 캐릭터. 꾸미고 자랑하는 재미 | ZEPETO, Bitmoji, Roblox, Genies, Ready Player Me(종료) |
| B. 착용 미리보기형 (생성형 AI 실사) | "이 옷이 나한테 어울릴까?" 판단 | Google Try-On, Google Doppl(종료 예정), Alta, 에이블리 AI 피팅룸, Amazon Nova Canvas |
| C. 핏·사이즈형 (치수 기반 3D 바디) | "어느 사이즈를 사야 하나?" 판단 | Zalando 가상 피팅룸, 3DLOOK Mobile Tailor |
| D. 게임·스타일링형 | 모델 아바타에 옷을 입히는 놀이 → 구매 | DREST |
| (참고) 아바타 없는 추천 | 취향 데이터 수집과 추천 흐름 | Stitch Fix, Whering, 무신사 |

---

## A. 표현형

### ZEPETO (네이버제트)
- 가입자 4억 명 이상 [확인, 2026년 Bratz 콜라보 발표]. 120개 이상 글로벌 브랜드와 협업(Ralph Lauren, Nike, Adidas, Zara, Gucci, Coach 등) [확인]
- ZEPETO Studio에서 사용자가 옷·아이템을 직접 만들어 판매 [확인]
- Unity 기반으로 만들어짐 [확인, Unity 블로그]
- 2026년 3~4월 Bratz와 4주짜리 주간 테마 스타일링 콘테스트 진행 [보도]
- 출처: [Naver 보도자료](https://www.navercorp.com/en/media/pressReleasesDetail?seq=31128), [Bratz 콘테스트](https://www.trendhunter.com/trends/gamified-avatar-campaigns), [Coach 협업](https://www.asiae.co.kr/en/article/2024071909410632926), [Zara x Ader Error](https://au.fashionnetwork.com/news/Zara-launches-into-Zepeto-metaverse-via-collaboration-with-South-Korean-label-Ader-Error,1359298.html), [Unity 블로그](https://blog.unity.com/games/diving-into-the-metaverse-with-ZEPETO), [DRESSX 가이드](https://dressx.com/news/zepeto-and-the-future-of-virtual-fashion-a-brand-s-guide)

### Bitmoji (Snap)
- 2023년 10월 2D에서 3D 스타일로 전면 개편. 머리카락 질감, 얼굴 음영, 신체 비율 개선 [확인]
- 누적 생성 아바타 27억 개 이상 [확인, Snap 발표]
- Adidas, Ralph Lauren, Miu Miu, Diesel(2026 S/S, DRESSX 경유) 등 브랜드 드롭 [보도]
- DRESSX 아이템은 Snap Tokens로 잠금 해제, 일부 무료 [보도]
- 출처: [Snap 뉴스룸](https://newsroom.snap.com/spring-bitmoji-fashion), [Bitmoji 지원](https://support.bitmoji.com/hc/en-us/articles/9653295633812), [Diesel x DRESSX](https://news.designrush.com/diesel-digital-fashion-bitmoji-dressx-partnership), [Adidas 드롭](https://techcrunch.com/2022/12/06/snapchats-bitmoji-drop-features-exclusive-adidas-merch), [Wikipedia](https://en.wikipedia.org/wiki/Bitmoji)

### Roblox
- **레이어드 클로딩:** 3D 옷이 어떤 체형·기존 옷 위에도 늘어나 맞음. 리깅 뼈대와 케이지 메시로 처리 [확인, 개발 문서]
- 한 번에 6겹까지 착용 [확인]
- 승인된 UGC 크리에이터만 업로드 가능. 2022년 1억 5,700만 명이 크리에이터 제작 레이어드 의류를 획득 [확인]
- Gucci, Burberry, Carolina Herrera 등 입점 [확인]
- 출처: [Roblox 아바타 문서](https://create.roblox.com/docs/avatar), [레이어드 액세서리 문서](https://create.roblox.com/docs/en-us/avatar/layered-accessories.md), [Roblox 뉴스룸](https://about.roblox.com/newsroom/2022/04/layers-genius-behind-layered-clothing), [6겹 착용 공지](https://devforum.roblox.com/t/layered-clothing-full-release-equip-all-six-layers/1743430), [Glossy](https://www.glossy.co/fashion/how-robloxs-layered-clothing-makes-the-virtual-world-feel-more-real-and-more-attractive-to-brands/)

### Genies
- 아바타 SDK, 텍스트·이미지 프롬프트로 리깅된 3D 웨어러블을 만드는 Art Forge SDK [보도]
- Gucci 초기 파트너. 2026년에는 MLB, WEBTOON 등 IP 기반 AI 캐릭터 쪽으로 무게중심 이동 [보도]
- 출처: [Unity x Genies](https://unity.com/blog/genies-x-unity-bringing-ai-avatars-and-ugc-tools-to-developers), [Axios MLB](https://www.axios.com/2026/02/05/genies-mlb-ai-avatars-baseball), [TechCrunch Warehouse](https://techcrunch.com/2022/08/30/genies-celebrities-nft-fashion-marketplace-web3-warehouse-akash-nigam-influencers-creators)

### Ready Player Me — 종료
- 셀카로 크로스게임 아바타를 만드는 서비스였음. 2025년 12월 Netflix가 인수, 2026년 1월 31일 공개 서비스 종료 [보도]
- **교훈:** 아바타를 외부 SDK에 의존하면 서비스가 사라질 때 함께 사라짐
- 출처: [TechCrunch](https://techcrunch.com/2025/12/19/netflix-acquires-gaming-avatar-maker-ready-player-me/), [Road to VR](https://roadtovr.com/netflix-acquires-xr-avatar-startup-ready-player-me/), [Avatar SDK 현황 정리(벤더 자료)](https://avatarsdk.com/blog/2026/08/31/avatar-platforms-2026-whos-alive-whos-gone/)

---

## B. 착용 미리보기형

### Google Try-On (Google 쇼핑)
- 전신 사진 또는 셀카 한 장. 셀카면 Gemini 2.5 Flash Image(Nano Banana)가 전신을 생성 [확인, 2025년 12월 미국]
- 업로드한 사진은 저장되어 재사용, 삭제 가능 [확인]
- 촬영 가이드: 머리부터 발끝까지, 다른 사람 없이, 너무 가까이 들지 말 것 [확인]
- 출처: [Google 지원](https://support.google.com/googleshopping/answer/16253678), [Google 블로그 AI Mode](https://blog.google/products/shopping/google-shopping-ai-mode-virtual-try-on-update/), [PetaPixel](https://petapixel.com/2025/12/15/googles-virtual-try-on-tool-lets-you-visualize-yourself-in-any-outfit-from-just-a-selfie)

### Google Doppl — 종료 예정
- Google Labs 실험 앱. 전신 사진으로 옷 입은 내 모습 이미지·짧은 영상 생성. 2025년 12월 발견 피드 추가 [확인]
- 상의·하의·원피스만 지원. 신발·수영복·액세서리 미지원 [보도]
- 구글 지원 페이지 제목이 "앱 종료 전 항목 다운로드" [확인, 날짜 미확인]
- 출처: [Google 블로그](https://blog.google/technology/google-labs/doppl/), [발견 피드](https://blog.google/technology/google-labs/discover-new-outfits-try-them-on-and-shop-from-doppls-new-discovery-feed/), [종료 안내](https://support.google.com/labs/answer/16537062?hl=en), [TechCrunch](https://techcrunch.com/2025/06/26/google-launches-doppl-a-new-app-that-lets-you-visualize-how-an-outfit-might-look-on-you)

### Alta
- 디지털 옷장 + AI 스타일리스트. 옷 5벌 이상 등록하면 첫 추천 [확인, 앱스토어]
- 날씨·일정·예산 반영 코디, AI로 만든 내 모습에 미리 입혀보기, 1회 착용당 비용 [확인]
- 출처: [App Store](https://apps.apple.com/app/id6481705400), [사용 후기](https://technocouture.substack.com/p/reflections-from-my-clueless-closet)

### 에이블리 AI 피팅룸
- 스타일을 최대 10개 고르고 사진 1장을 등록하면 여러 스타일을 비교 [보도, 2025년 7월 시범]
- 'AI 프로필', 'AI 채팅', '운세', '코디(가상 피팅)' 4가지 AI 콘텐츠 [보도]
- 업계 이슈: AI로 만든 가짜 착샷 후기를 지그재그·에이블리가 AI와 직원 2단계로 걸러냄, 무신사는 약관으로 제한 [보도, 2026년 8월]
- 출처: [뉴시스](https://www.newsis.com/view/NISX20250724_0003264943), [디지털데일리](https://www.ddaily.co.kr/page/view/2025052807582964708), [비즈워치](https://news.bizwatch.co.kr/article/consumer/2026/08/14/0028), [MTN](https://news.mtn.co.kr/article/2026111319592737612)

### Amazon (Nova Canvas 가상 착용)
- 소비자용으로는 가상 착용, 사이즈 추천, 리뷰 하이라이트 [보도, 2025년 1월]
- 개발자용 Amazon Nova Canvas에 가상 착용 기능: 사람 사진과 옷 사진 두 장을 합성 [확인, AWS]
- 출처: [AWS 뉴스 블로그](https://aws.amazon.com/blogs/aws/amazon-nova-canvas-update-virtual-try-on-and-style-options-now-available), [AWS 구축 가이드](https://aws.amazon.com/blogs/machine-learning/building-a-scalable-virtual-try-on-solution-using-amazon-nova-on-aws-part-1), [TechRadar](https://techradar.com/computing/artificial-intelligence/amazon-thinks-ai-helping-you-buy-clothes-is-better-than-you-sending-back-whatever-doesnt-fit)

---

## C. 핏·사이즈형

### Zalando 가상 피팅룸
- 초기: 키·몸무게·성별로 체형을 통계적으로 예측 → 이후 휴대폰 사진 2장이나 영상으로 치수 측정 [확인]
- 3D 아바타에 **같은 옷의 여러 사이즈**를 입혀 비교, 360° 회전 [확인]
- 치수 계산은 고객 기기 안에서 처리 [확인]
- 반품률 최대 40% 감소 관찰 [확인, 회사 발표]. 청바지·Levi's 상의 중심
- 출처: [Zalando 3D 아바타](https://corporate.zalando.com/en/node/10672), [사이즈 기술](https://corporate.zalando.com/en/node/11013), [치수 기반 사이즈 추천](https://corporate.zalando.com/en/node/10477), [파일럿 확대](https://corporate.zalando.com/en/node/10419)

### 3DLOOK Mobile Tailor
- 안내에 따라 스마트폰 사진 2장 → 3D 바디 모델과 80개 이상 치수 [확인]
- 이메일·SMS 링크, 매장 QR, 상품 페이지 위젯으로 배포 [확인]
- 출처: [PRWeb](https://www.prweb.com/releases/3dlook-launches-the-first-self-service-contactless-body-measuring-solution-to-support-made-to-measure-businesses-818527711.html), [VentureBeat](https://venturebeat.com/business/3dlook-launches-a-smartphone-body-scanner-to-help-apparel-retailers), [MMU 학술 리뷰(PDF)](https://e-space.mmu.ac.uk/635409/10/Mobile%203D%20body%20scanning%20applications%20%20a%20review%20of%20contact-free%20AI%20body%20measuring%20solutions%20for%20apparel.pdf)

---

## D. 게임·스타일링형

### DREST
- 슈퍼모델 아바타에 실제 럭셔리 브랜드 옷을 입히는 스타일링 게임. 런웨이 기반 챌린지와 보상 [확인, 앱스토어]
- 250~260개 이상 브랜드(Gucci, Prada 등). 출시 때 Farfetch 제휴로 실제 구매 연결 [보도, 2020~2022]
- 출처: [App Store](https://apps.apple.com/us/app/-/id1630969055), [The Industry](https://www.theindustry.fashion/?p=162278), [Kate Moss 아바타](https://us.fashionnetwork.com/news/Kate-moss-is-drest-s-first-ever-guest-avatar,1391623.html)

---

## (참고) 아바타 없는 추천 서비스

이전 조사에서 다룬 서비스입니다. 아바타는 없지만 취향 수집과 추천 흐름이 아바타 설계와 맞물립니다.

- **Stitch Fix:** 스타일 퀴즈 → Style Shuffle(👍/👎 스와이프, 누적 100억 건) → 주문 [확인] — [UX 블로그](https://multithreaded.stitchfix.com/blog/2016/11/30/us-design-capture-style-preferences-during-sign-up/), [Style Shuffle](https://support.stitchfix.com/support/solutions/articles/153000173925)
- **Whering:** 카탈로그 선택 + 배경 자동 제거로 옷장 등록, "Dress Me" 랜덤 코디, 캘린더 [확인] — [App Store](https://apps.apple.com/app/id1519461680)
- **무신사:** 카카오톡 대화형 추천(2026년 3월), AI 트렌드 큐레이션(2026년 6월), AI 후기 요약 [보도] — [헤럴드경제](https://www.heraldk.com/article/2026032317473837764), [뉴데일리](https://biz.newdaily.co.kr/site/data/html/2026/06/04/2026060400117.html)
