// Assemble the change log (Korean) from the verdict files and the search/menu report.
const fs = require('fs'), path = require('path');
const [,, vdir, searchMd, out] = process.argv;
const groups = [['kor', '한국'], ['chn-twn', '중국 · 대만'], ['jpn-vnm', '일본 · 베트남'], ['mmr-tha', '미얀마 · 태국'], ['ind-bgd-phl', '인도 · 방글라데시 · 필리핀']];
let md = `# Fortunaut 수정 내역\n\n작성일: 2026-12-01\n\n`;
md += `## 1. 요청하신 화면 수정\n\n` +
`- 결과 목록에 같은 제목 "OO님의 오행"이 두 번 나오던 것 → "오행 분포" / "오행 세력"으로 구분\n` +
`- 사주표가 375px 폰에서 年 기둥이 잘리던 것 → 좁은 화면에서도 네 기둥이 한 화면에 들어오게 조정\n` +
`- 입력·결과 화면에서 내용이 뒤로가기 버튼 밑으로 겹치던 것 → 버튼 아래에서 자연스럽게 사라지게 처리\n` +
`- 고른 주제(연애·재물…)와 한 줄 요약이 어긋나던 것 → 고른 주제가 먼저 나오고, 전체 흐름은 둘째 줄로. 고른 주제의 막대 강조\n` +
`- 점수 항목 "성격" → "매력" (16개 언어)\n\n`;
md += `## 2. 구조와 작은 것들\n\n` +
`- 언어 팩 5개(my, ko, ja, zh, en)를 \`i18n/\` 폴더의 파일로 분리 (index.html 1,030KB → 642KB). 아티팩트에는 한 파일로 묶은 빌드를 올림\n` +
`- 이름·닉네임·공유 링크 이름에서 마크업 문자·제어 문자를 입력 단계에서 제거 (esc() 누락 대비 이중 방어)\n` +
`- 다크 모드 헤더에서 로고가 안 보이던 것 → 밝은 로고 자동 전환\n` +
`- 로그인 화면이 없는 파일(logo-mark.webp)을 부르던 것 → 로고 마크 파일 추가\n` +
`- 미얀마어 본문에 한글 용어(용신·대운 등 40곳)가 섞여 있던 것 → 다른 언어처럼 한자 표기로\n` +
`- 영어 문장에 브랜드명이 잘못 들어간 곳("Fortunaut, sudden encounters…") 수정\n\n`;
md += `## 3. 도장 새 디자인\n\n기존 한국·일본·미얀마·태국·인도 도장의 이중 원·글자 배치를 기준으로 10개를 다시 그리고, 나라별 건축물을 넣었어요. 원본 SVG와 생성 스크립트는 \`stamp-sources/\`에 있어요.\n\n` +
`| 나라 | 건축물 |\n|---|---|\n| 한국 | 숭례문 |\n| 일본 | 이쓰쿠시마 신사 도리이 (뒤로 후지산) |\n| 중국 | 천단 기년전 |\n| 미얀마 | 쉐다곤 파고다 |\n| 태국 | 왓 아룬 |\n| 베트남 | 일주사(Chùa Một Cột) |\n| 대만 | 타이베이 101 (매화) |\n| 방글라데시 | 샤히드 미나르 |\n| 인도 | 타지마할 |\n| 필리핀 | 산 아구스틴 성당 (국기의 태양) |\n\n지도 위 도장 뒤에는 종이색 원을 깔아 지도 글자가 비치지 않게 했어요.\n\n`;
md += `## 4. 운세 계산·유래·기본 정보 2중 점검\n\n1차 검토자가 나라별로 찾은 내용을, 2차 검토자가 출처를 다시 열고 테스트 벡터를 다시 돌려 따로 확인했어요. 2차에서 확인된 것만 반영했어요.\n\n`;
for (const [f, name] of groups) {
  const L = fs.readFileSync(path.join(vdir, f + '.verdicts.md'), 'utf8').split('\n');
  const rows = L.filter(l => /^\|?\s*[A-Z]{3}-\d+/.test(l) || /^[-*]\s*[A-Z]{3}-\d+\s*\|/.test(l));
  const cnt = { c: 0, w: 0, r: 0 };
  rows.forEach(r => { if (/REJECTED/.test(r)) cnt.r++; else if (/CONFIRMED-WITH-CHANGES/.test(r)) cnt.w++; else if (/CONFIRMED/.test(r)) cnt.c++; });
  const hi = L.findIndex(l => /^##\s.*(사용자|앱 주인|운영자)/.test(l));
  md += `### ${name}\n\n2차 확인: 그대로 확인 ${cnt.c} · 수정 후 확인 ${cnt.w} · 기각 ${cnt.r}\n\n`;
  if (hi >= 0) md += L.slice(hi + 1).join('\n').trim() + '\n\n';
}
md += `## 5. 검색 · 메뉴 점검 결과 (수정 제안)\n\n309개 검색어(한·영·일)와 메뉴 17개를 실제로 눌러 봤어요. 아래는 사용자 입장에서 고칠 곳이에요. 줄 번호는 원본 파일 기준이에요.\n\n`;
const S = fs.readFileSync(searchMd, 'utf8');
const si = S.indexOf('## 4. Recommended changes');
md += (si >= 0 ? S.slice(si).replace(/^## 4\. Recommended changes.*\n/, '') : '') + '\n';
fs.writeFileSync(out, md);
console.log('wrote', out, md.length, 'chars');
