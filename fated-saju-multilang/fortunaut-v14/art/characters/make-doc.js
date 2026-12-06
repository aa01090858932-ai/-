// Writes art/characters/gemini-app-prompts.md from prompts.json.  node art/characters/make-doc.js
const fs = require('fs'), path = require('path'), P = require('./prompts.json');
const N = { JPN: '일본', TWN: '대만', MMR: '미얀마', THA: '태국', VNM: '베트남', PHL: '필리핀', IND: '인도', BGD: '방글라데시' };
const CHECK = {
  JPN: '하카마가 진한 주홍색인지, 오미쿠지가 길쭉한 종이 띠인지',
  TWN: '포에 2개가 반달 모양(한쪽 평평, 한쪽 볼록)의 붉은 나무인지',
  MMR: '타나카가 양 볼에 옅게 칠해졌는지(진한 노란 칠 X), 야자잎 문서가 가늘고 긴 잎 묶음인지',
  THA: '사바이가 한쪽 어깨로 넘어갔는지, 손에 불상이 아니라 꽃목걸이를 들었는지',
  VNM: '아오자이가 몸에 맞고 옆트임 + 흰 바지인지, 뒤에 노란 매화(호아마이)인지',
  PHL: '나비 소매가 어깨 위로 솟았는지, 비치는 피냐 천인지, 타로 카드에 글자가 없는지',
  IND: '사리가 한쪽 어깨로 둘러졌는지, 차트가 네모 안 마름모 모양인지',
  BGD: '빨간 팔찌·이마 표식 같은 힌두 기혼 여성 표식이 없는지, 사리 무늬가 잠다니(작은 기하 무늬)인지',
};
const prompt = c => [P.images, P.locked, P.style, 'This image: ' + P.countries[c]].join('\n\n');
let s = `# 나라별 캐릭터 프롬프트 (Gemini 앱 · 무료)

## 세트 구성
나라마다 **이미지 2장 + 프롬프트 1개**:
- \`ref-1-style-identity.png\` (공통): 한국·중국 캐릭터와 같은 얼굴 확대. 그림체와 얼굴 기준.
- \`ref-2-<나라코드>.jpg\` (나라별): 실제 사진으로 의상·소품·배경 모양 참고. 사진 속 사람 얼굴은 따라 그리지 않게 프롬프트에 적어 둠.
- 아래 나라 프롬프트(영어, 통째로 복사).

## 순서
1. gemini.google.com → **새 채팅** (나라마다 새로).
2. 이미지 2장 첨부 → 그 나라 프롬프트 붙여 넣기 → 보내기.
3. 4장쯤 뽑아(다시 생성) 제일 나은 것 고르기 → 아래 "고칠 때" 문장으로 다듬기.
4. 고른 그림을 원본으로 내려받아 이 대화에 첨부 → 배경 정리·webp·얼굴 아이콘·앱 반영은 Claude가.

## 고칠 때 쓰는 문장 (같은 채팅에서, 하나씩)
- 얼굴이 달라졌을 때: \`Keep everything else exactly the same. Make her face match the woman in Image 1 exactly: same eyes, face shape, smile and hair bun.\`
- 소품이 작거나 이상할 때: \`Keep her face, outfit, pose, lighting and background unchanged. Make the fortune object larger and clearly visible near her chest, shaped like the object in Image 2.\`
- 그림체가 실사로 갔을 때: \`Keep the composition unchanged. Repaint it in the semi-realistic anime painting style of Image 1, not photorealistic.\`
- 글자가 생겼을 때: \`Keep everything unchanged and remove all text, letters and writing from the image.\`
- 너무 어둡거나 차가울 때: \`Keep everything unchanged. Warmer golden-hour backlight, brighter, softer bokeh, like Image 1.\`

`;
for (const c of Object.keys(P.countries)) s += `## ${N[c]} (${c})
첨부: \`ref-1-style-identity.png\`, \`ref-2-${c}.jpg\`
확인할 것: ${CHECK[c]}

\`\`\`
${prompt(c)}
\`\`\`

`;
fs.writeFileSync(path.join(__dirname, 'gemini-app-prompts.md'), s);
console.log('written', s.length);
