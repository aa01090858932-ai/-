# 나라별 캐릭터 프롬프트 (Gemini 앱 · 무료)

## 세트 구성
나라마다 **이미지 2장 + 프롬프트 1개**:
- `ref-1-style-identity.jpg` (공통): 한국·중국 캐릭터와 같은 얼굴 확대. 그림체와 얼굴 기준.
- `ref-2-<나라코드>.jpg` (나라별): 실제 사진으로 의상·소품·배경 모양 참고. 사진 속 사람 얼굴은 따라 그리지 않게 프롬프트에 적어 둠.
- 아래 나라 프롬프트(영어, 통째로 복사).

## 순서
1. gemini.google.com → **새 채팅** (나라마다 새로).
2. 이미지 2장 첨부 → 그 나라 프롬프트 붙여 넣기 → 보내기.
3. 4장쯤 뽑아(다시 생성) 제일 나은 것 고르기 → 아래 "고칠 때" 문장으로 다듬기.
4. 고른 그림을 원본으로 내려받아 이 대화에 첨부 → 배경 정리·webp·얼굴 아이콘·앱 반영은 Claude가.

## 고칠 때 쓰는 문장 (같은 채팅에서, 하나씩)
- 얼굴이 달라졌을 때: `Keep everything else exactly the same. Make her face match the woman in Image 1 exactly: same eyes, face shape, smile and hair bun.`
- 소품이 작거나 이상할 때: `Keep her face, outfit, pose, lighting and background unchanged. Make the fortune object larger and clearly visible near her chest, shaped like the object in Image 2.`
- 그림체가 실사로 갔을 때: `Keep the composition unchanged. Repaint it in the semi-realistic anime painting style of Image 1, not photorealistic.`
- 글자가 생겼을 때: `Keep everything unchanged and remove all text, letters and writing from the image.`
- 너무 어둡거나 차가울 때: `Keep everything unchanged. Warmer golden-hour backlight, brighter, softer bokeh, like Image 1.`

## 한국·중국 캐릭터 다듬기 (2026-12-08 요청: 더 실사처럼)
첨부: 다듬을 그림 1장 (`fortunaut/mudang-kr.webp` 또는 `fortunaut/mudang-cn.webp`). 나라마다 새 채팅.
확인할 것: 얼굴이 같은 사람인지, 손가락 5개인지, 소품(한국 방울·부채 / 중국 산가지 통)이 그대로인지, 글자가 안 생겼는지.
고른 그림을 이 대화에 올리면 배경 정리·webp·얼굴 아이콘·앱 반영은 Claude가 해요. 이 둘이 실사풍이 되면 나머지 8개 나라도 같은 화풍으로 맞춰야 해서, 위 나라별 프롬프트의 화풍 문장도 같이 바꿔 드려요.

### 한국
```
Refine this exact image into a more realistic, high-end version. Keep the same woman, face shape, eyes, smile, hairstyle, pose, framing, outfit design, colours and background layout. Make it look like a cinematic photograph of a real Korean woman in her mid twenties: natural skin texture with fine pores, realistic eyes and lashes, individual hair strands, real silk hanbok fabric with visible weave, sheen and embroidery thread, real brass shaman bells (mugu bangul) and silk tassels with weight and reflections. Warm golden-hour backlight, soft natural bokeh of lanterns and candles, 85mm lens at f/1.8, shallow depth of field, gentle film grain, true-to-life colour. Correct anatomy, five fingers on each hand. Respectful, modest traditional dress. Portrait 4:5. No text, no letters, no watermark, no logo, no other people.
```

### 중국
```
Refine this exact image into a more realistic, high-end version. Keep the same woman, face shape, eyes, smile, hairstyle, small red forehead mark, pose, framing, outfit design, colours and background layout. Make it look like a cinematic photograph of a real Chinese woman in her mid twenties: natural skin texture with fine pores, realistic eyes and lashes, individual hair strands, real layered silk hanfu with sheer gauze, visible weave and embroidery thread, a real red lacquered fortune-stick cylinder (qiuqian) with bamboo sticks, gold filigree jewellery and silk tassels with weight and reflections. Warm golden-hour backlight, soft natural bokeh of temple lanterns and candles, 85mm lens at f/1.8, shallow depth of field, gentle film grain, true-to-life colour. Correct anatomy, five fingers on each hand. Respectful, modest traditional dress. Portrait 4:5. No text, no letters, no watermark, no logo, no other people.
```

고칠 때 (같은 채팅에서):
- 얼굴이 바뀌었을 때: `Keep everything else unchanged. Restore her face to match the original image exactly.`
- 너무 플라스틱 같을 때: `Keep everything unchanged. Less retouched skin, more natural texture and slight imperfections, like an unedited photo.`
- 손이 이상할 때: `Keep everything unchanged. Fix her hands: natural relaxed fingers, five on each hand, holding the object firmly.`

## 일본 (JPN)
첨부: `ref-1-style-identity.jpg`, `ref-2-JPN.jpg`
확인할 것: 하카마가 진한 주홍색인지, 오미쿠지가 길쭉한 종이 띠인지

```
Image 1 is the STYLE AND IDENTITY board: the Korean and Chinese guides and two close-ups of the same face. Copy from it the art style, rendering, lighting and this woman's identity. Image 2 is the COUNTRY REFERENCE board: real photos of the dress, the fortune-telling object and the place. Use it only for the shape, pattern and colour of the clothing, the object and the architecture; do not copy any person's face, the photo look, or any text from it.

Locked character (keep identical): young East-Asian-featured woman in her mid twenties, oval face, soft jawline, large warm brown eyes with double eyelids, natural straight brows, small nose, gentle soft smile, fair glowing skin with light blush, dark brown hair in a low loose bun at the back with soft face-framing strands, slim build, calm kind expression. Gold filigree medallion jewellery and red silk tassels appear in every country. The small red forehead mark belongs to the Chinese outfit only.

A semi-realistic anime-style digital painting in exactly the style of Image 1: soft painterly rendering, fine detailed embroidery and sheer fabrics, delicate glowing skin, warm golden-hour backlight with soft bokeh, glowing lanterns or candles, a few falling petals, blossoms framing the lower corners. Palette led by deep red, ivory white and gold. Medium shot from the waist up, she stands slightly turned three-quarters and looks at the viewer, holding the fortune-telling object near her chest with one hand so it is clearly visible. Respectful, accurate, modest traditional dress. Portrait 4:5. No text, no letters, no watermark, no logo, no other people.

This image: Japan. She wears shrine-maiden inspired dress: a white kosode with a sheer white chihaya over it embroidered with red plum blossoms and cranes, and scarlet hakama. In her hair, a plum-blossom kanzashi with red and white mizuhiki cords. She holds a folded paper omikuji fortune slip, half open. Behind her, a vermilion torii gate and stone lanterns of a Shinto shrine, white and pink plum blossoms in front.
```

## 대만 (TWN)
첨부: `ref-1-style-identity.jpg`, `ref-2-TWN.jpg`
확인할 것: 포에 2개가 반달 모양(한쪽 평평, 한쪽 볼록)의 붉은 나무인지

```
Image 1 is the STYLE AND IDENTITY board: the Korean and Chinese guides and two close-ups of the same face. Copy from it the art style, rendering, lighting and this woman's identity. Image 2 is the COUNTRY REFERENCE board: real photos of the dress, the fortune-telling object and the place. Use it only for the shape, pattern and colour of the clothing, the object and the architecture; do not copy any person's face, the photo look, or any text from it.

Locked character (keep identical): young East-Asian-featured woman in her mid twenties, oval face, soft jawline, large warm brown eyes with double eyelids, natural straight brows, small nose, gentle soft smile, fair glowing skin with light blush, dark brown hair in a low loose bun at the back with soft face-framing strands, slim build, calm kind expression. Gold filigree medallion jewellery and red silk tassels appear in every country. The small red forehead mark belongs to the Chinese outfit only.

A semi-realistic anime-style digital painting in exactly the style of Image 1: soft painterly rendering, fine detailed embroidery and sheer fabrics, delicate glowing skin, warm golden-hour backlight with soft bokeh, glowing lanterns or candles, a few falling petals, blossoms framing the lower corners. Palette led by deep red, ivory white and gold. Medium shot from the waist up, she stands slightly turned three-quarters and looks at the viewer, holding the fortune-telling object near her chest with one hand so it is clearly visible. Respectful, accurate, modest traditional dress. Portrait 4:5. No text, no letters, no watermark, no logo, no other people.

This image: Taiwan. She wears a deep red silk qipao-style dress with a high mandarin collar, gold frog buttons and embroidered peonies, with a sheer gold-flecked shawl. Hair ornament of red silk flowers and small gold tassels. In her palm she holds a pair of red crescent-moon wooden jiaobei divination blocks. Behind her, an ornate Taiwanese folk temple with dragon-decorated roof ridges, rows of red lanterns and drifting incense smoke; white phalaenopsis orchids in front.
```

## 미얀마 (MMR)
첨부: `ref-1-style-identity.jpg`, `ref-2-MMR.jpg`
확인할 것: 타나카가 양 볼에 옅게 칠해졌는지(진한 노란 칠 X), 야자잎 문서가 가늘고 긴 잎 묶음인지

```
Image 1 is the STYLE AND IDENTITY board: the Korean and Chinese guides and two close-ups of the same face. Copy from it the art style, rendering, lighting and this woman's identity. Image 2 is the COUNTRY REFERENCE board: real photos of the dress, the fortune-telling object and the place. Use it only for the shape, pattern and colour of the clothing, the object and the architecture; do not copy any person's face, the photo look, or any text from it.

Locked character (keep identical): young East-Asian-featured woman in her mid twenties, oval face, soft jawline, large warm brown eyes with double eyelids, natural straight brows, small nose, gentle soft smile, fair glowing skin with light blush, dark brown hair in a low loose bun at the back with soft face-framing strands, slim build, calm kind expression. Gold filigree medallion jewellery and red silk tassels appear in every country. The small red forehead mark belongs to the Chinese outfit only.

A semi-realistic anime-style digital painting in exactly the style of Image 1: soft painterly rendering, fine detailed embroidery and sheer fabrics, delicate glowing skin, warm golden-hour backlight with soft bokeh, glowing lanterns or candles, a few falling petals, blossoms framing the lower corners. Palette led by deep red, ivory white and gold. Medium shot from the waist up, she stands slightly turned three-quarters and looks at the viewer, holding the fortune-telling object near her chest with one hand so it is clearly visible. Respectful, accurate, modest traditional dress. Portrait 4:5. No text, no letters, no watermark, no logo, no other people.

This image: Myanmar. She wears a fitted ivory eingyi blouse, a red and gold acheik-patterned silk htamein wrap skirt and a sheer pawa shawl over her shoulders; light pale thanaka paste on her cheeks in a soft leaf shape; white jasmine and yellow padauk flowers tucked in her bun. She holds a palm-leaf manuscript open to a hand-drawn planetary diagram (Mahabote). Behind her, a golden Burmese pagoda stupa with small hanging bells; yellow padauk blossoms in front.
```

## 태국 (THA)
첨부: `ref-1-style-identity.jpg`, `ref-2-THA.jpg`
확인할 것: 사바이가 한쪽 어깨로 넘어갔는지, 손에 불상이 아니라 꽃목걸이를 들었는지

```
Image 1 is the STYLE AND IDENTITY board: the Korean and Chinese guides and two close-ups of the same face. Copy from it the art style, rendering, lighting and this woman's identity. Image 2 is the COUNTRY REFERENCE board: real photos of the dress, the fortune-telling object and the place. Use it only for the shape, pattern and colour of the clothing, the object and the architecture; do not copy any person's face, the photo look, or any text from it.

Locked character (keep identical): young East-Asian-featured woman in her mid twenties, oval face, soft jawline, large warm brown eyes with double eyelids, natural straight brows, small nose, gentle soft smile, fair glowing skin with light blush, dark brown hair in a low loose bun at the back with soft face-framing strands, slim build, calm kind expression. Gold filigree medallion jewellery and red silk tassels appear in every country. The small red forehead mark belongs to the Chinese outfit only.

A semi-realistic anime-style digital painting in exactly the style of Image 1: soft painterly rendering, fine detailed embroidery and sheer fabrics, delicate glowing skin, warm golden-hour backlight with soft bokeh, glowing lanterns or candles, a few falling petals, blossoms framing the lower corners. Palette led by deep red, ivory white and gold. Medium shot from the waist up, she stands slightly turned three-quarters and looks at the viewer, holding the fortune-telling object near her chest with one hand so it is clearly visible. Respectful, accurate, modest traditional dress. Portrait 4:5. No text, no letters, no watermark, no logo, no other people.

This image: Thailand. She wears traditional chut Thai: a gold-brocade sabai draped over one shoulder and a red silk pha nung, with an ornate gold collar and armlets. A small jasmine garland in her hair. She holds a phuang malai garland of jasmine and marigold with seven ribbons in the seven weekday colours hanging from it. Behind her, the gilded curving gables and chofa finials of a Thai temple, with a lotus pond; pink lotus flowers in front.
```

## 베트남 (VNM)
첨부: `ref-1-style-identity.jpg`, `ref-2-VNM.jpg`
확인할 것: 아오자이가 몸에 맞고 옆트임 + 흰 바지인지, 뒤에 노란 매화(호아마이)인지

```
Image 1 is the STYLE AND IDENTITY board: the Korean and Chinese guides and two close-ups of the same face. Copy from it the art style, rendering, lighting and this woman's identity. Image 2 is the COUNTRY REFERENCE board: real photos of the dress, the fortune-telling object and the place. Use it only for the shape, pattern and colour of the clothing, the object and the architecture; do not copy any person's face, the photo look, or any text from it.

Locked character (keep identical): young East-Asian-featured woman in her mid twenties, oval face, soft jawline, large warm brown eyes with double eyelids, natural straight brows, small nose, gentle soft smile, fair glowing skin with light blush, dark brown hair in a low loose bun at the back with soft face-framing strands, slim build, calm kind expression. Gold filigree medallion jewellery and red silk tassels appear in every country. The small red forehead mark belongs to the Chinese outfit only.

A semi-realistic anime-style digital painting in exactly the style of Image 1: soft painterly rendering, fine detailed embroidery and sheer fabrics, delicate glowing skin, warm golden-hour backlight with soft bokeh, glowing lanterns or candles, a few falling petals, blossoms framing the lower corners. Palette led by deep red, ivory white and gold. Medium shot from the waist up, she stands slightly turned three-quarters and looks at the viewer, holding the fortune-telling object near her chest with one hand so it is clearly visible. Respectful, accurate, modest traditional dress. Portrait 4:5. No text, no letters, no watermark, no logo, no other people.

This image: Vietnam. She wears a red silk áo dài embroidered with gold apricot blossoms over white silk trousers, and a red khăn vấn headband. She holds a slim red paper xăm fortune slip with brush calligraphy, unreadable. Behind her, a Vietnamese pagoda with curved roof corners, red lanterns and incense coils hanging from the ceiling; yellow hoa mai apricot blossoms of Tết in front.
```

## 필리핀 (PHL)
첨부: `ref-1-style-identity.jpg`, `ref-2-PHL.jpg`
확인할 것: 나비 소매가 어깨 위로 솟았는지, 비치는 피냐 천인지, 타로 카드에 글자가 없는지

```
Image 1 is the STYLE AND IDENTITY board: the Korean and Chinese guides and two close-ups of the same face. Copy from it the art style, rendering, lighting and this woman's identity. Image 2 is the COUNTRY REFERENCE board: real photos of the dress, the fortune-telling object and the place. Use it only for the shape, pattern and colour of the clothing, the object and the architecture; do not copy any person's face, the photo look, or any text from it.

Locked character (keep identical): young East-Asian-featured woman in her mid twenties, oval face, soft jawline, large warm brown eyes with double eyelids, natural straight brows, small nose, gentle soft smile, fair glowing skin with light blush, dark brown hair in a low loose bun at the back with soft face-framing strands, slim build, calm kind expression. Gold filigree medallion jewellery and red silk tassels appear in every country. The small red forehead mark belongs to the Chinese outfit only.

A semi-realistic anime-style digital painting in exactly the style of Image 1: soft painterly rendering, fine detailed embroidery and sheer fabrics, delicate glowing skin, warm golden-hour backlight with soft bokeh, glowing lanterns or candles, a few falling petals, blossoms framing the lower corners. Palette led by deep red, ivory white and gold. Medium shot from the waist up, she stands slightly turned three-quarters and looks at the viewer, holding the fortune-telling object near her chest with one hand so it is clearly visible. Respectful, accurate, modest traditional dress. Portrait 4:5. No text, no letters, no watermark, no logo, no other people.

This image: Philippines. She wears a Filipiniana terno with tall butterfly sleeves in sheer ivory piña cloth with fine embroidery, over a deep red skirt with a gold sash. Sampaguita flowers in her hair. She holds a small fan of three tarot cards with ornate gold backs (no readable writing). Behind her, an old Spanish-era baroque stone church with capiz-shell windows glowing warmly; white sampaguita blossoms in front.
```

## 인도 (IND)
첨부: `ref-1-style-identity.jpg`, `ref-2-IND.jpg`
확인할 것: 사리가 한쪽 어깨로 둘러졌는지, 차트가 네모 안 마름모 모양인지

```
Image 1 is the STYLE AND IDENTITY board: the Korean and Chinese guides and two close-ups of the same face. Copy from it the art style, rendering, lighting and this woman's identity. Image 2 is the COUNTRY REFERENCE board: real photos of the dress, the fortune-telling object and the place. Use it only for the shape, pattern and colour of the clothing, the object and the architecture; do not copy any person's face, the photo look, or any text from it.

Locked character (keep identical): young East-Asian-featured woman in her mid twenties, oval face, soft jawline, large warm brown eyes with double eyelids, natural straight brows, small nose, gentle soft smile, fair glowing skin with light blush, dark brown hair in a low loose bun at the back with soft face-framing strands, slim build, calm kind expression. Gold filigree medallion jewellery and red silk tassels appear in every country. The small red forehead mark belongs to the Chinese outfit only.

A semi-realistic anime-style digital painting in exactly the style of Image 1: soft painterly rendering, fine detailed embroidery and sheer fabrics, delicate glowing skin, warm golden-hour backlight with soft bokeh, glowing lanterns or candles, a few falling petals, blossoms framing the lower corners. Palette led by deep red, ivory white and gold. Medium shot from the waist up, she stands slightly turned three-quarters and looks at the viewer, holding the fortune-telling object near her chest with one hand so it is clearly visible. Respectful, accurate, modest traditional dress. Portrait 4:5. No text, no letters, no watermark, no logo, no other people.

This image: India. She wears a red Banarasi silk saree with gold zari borders, a small red bindi, gold jhumka earrings and a white jasmine gajra in her bun. She holds a hand-drawn Vedic birth chart (a square kundli diagram on cream paper, no readable writing). Behind her, a carved stone Hindu temple lit by rows of small oil diyas; orange marigold garlands in front.
```

## 방글라데시 (BGD)
첨부: `ref-1-style-identity.jpg`, `ref-2-BGD.jpg`
확인할 것: 빨간 팔찌·이마 표식 같은 힌두 기혼 여성 표식이 없는지, 사리 무늬가 잠다니(작은 기하 무늬)인지

```
Image 1 is the STYLE AND IDENTITY board: the Korean and Chinese guides and two close-ups of the same face. Copy from it the art style, rendering, lighting and this woman's identity. Image 2 is the COUNTRY REFERENCE board: real photos of the dress, the fortune-telling object and the place. Use it only for the shape, pattern and colour of the clothing, the object and the architecture; do not copy any person's face, the photo look, or any text from it.

Locked character (keep identical): young East-Asian-featured woman in her mid twenties, oval face, soft jawline, large warm brown eyes with double eyelids, natural straight brows, small nose, gentle soft smile, fair glowing skin with light blush, dark brown hair in a low loose bun at the back with soft face-framing strands, slim build, calm kind expression. Gold filigree medallion jewellery and red silk tassels appear in every country. The small red forehead mark belongs to the Chinese outfit only.

A semi-realistic anime-style digital painting in exactly the style of Image 1: soft painterly rendering, fine detailed embroidery and sheer fabrics, delicate glowing skin, warm golden-hour backlight with soft bokeh, glowing lanterns or candles, a few falling petals, blossoms framing the lower corners. Palette led by deep red, ivory white and gold. Medium shot from the waist up, she stands slightly turned three-quarters and looks at the viewer, holding the fortune-telling object near her chest with one hand so it is clearly visible. Respectful, accurate, modest traditional dress. Portrait 4:5. No text, no letters, no watermark, no logo, no other people.

This image: Bangladesh. She wears a fine ivory jamdani saree with red and gold woven motifs, thin gold and ivory glass bangles, a bare forehead with no mark, and white flowers in her bun. She holds an open Bengali almanac booklet (panjika) with a hand-painted zodiac wheel, and a few small gemstones resting on it. Behind her, a red terracotta temple wall carved with panels, river light, and a krishnachura tree with red-orange flowers; white shapla water lilies in front.
```

