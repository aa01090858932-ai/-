// B1/B2: put the reviewed legal drafts (research/legal-draft-ko.html, -en.html) into index.html's TERMS_*/POL_* constants.
// node apply-legal.js <index.html> [--check]
// Adjusts the drafts to the app as it is now: sign-in is not open yet (F1), share links keep data after # (fixed 2026-12-03).
const fs = require('fs');
const [,, file, flag] = process.argv;
let s = fs.readFileSync(file, 'utf8');
const sections = {};
for (const f of ['research/legal-draft-ko.html', 'research/legal-draft-en.html']) {
  const t = fs.readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  for (const m of t.matchAll(/<section data-const="(\w+)">([\s\S]*?)<\/section>/g)) sections[m[1]] = m[2].replace(/<h2>[\s\S]*?<\/h2>/, '').trim();
}
const fixes = {
  TERMS_KO: [['<h3>제6조 (회원 가입, 연령, 계정 관리, 탈퇴)</h3>', '<h3>제6조 (회원 가입, 연령, 계정 관리, 탈퇴)</h3>\n<p><b>현재 로그인(회원 가입) 기능은 아직 열려 있지 않습니다.</b> 지금은 모든 기록이 이용자의 기기(브라우저)에만 저장됩니다. 로그인 기능을 열기 전에 제16조에 따라 미리 알리며, 이 조의 아래 내용은 그때부터 적용됩니다.</p>']],
  TERMS_EN: [['<h3>Article 6 (Sign-up, age, account and withdrawal)</h3>', '<h3>Article 6 (Sign-up, age, account and withdrawal)</h3>\n<p><b>Sign-in is not open yet.</b> For now every record stays only on your device (browser). We will give notice under Article 16 before sign-in opens, and the rest of this article applies from then.</p>']],
  POL_KO: [['[링크가 주소 뒤쪽(# 이하)에 담기는지, 서버로 전송되는지 확인 후 기재 필요]', '이 입력 정보는 링크 주소의 # 뒤쪽에 담겨 받는 사람의 브라우저 안에서만 읽히며, 서버로 전송되거나 서버 접속 기록에 남지 않습니다.']],
  POL_EN: [['[To be confirmed: whether the link keeps data after the # or sends it to the server.]', 'This data sits after the # in the link, so it is read only inside the recipient’s browser and is not sent to or logged by the server.']]
};
let ok = true;
for (const k of ['TERMS_KO', 'TERMS_EN', 'POL_KO', 'POL_EN']) {
  let body = sections[k];
  if (!body) { console.log(k + ': no draft section'); ok = false; continue; }
  for (const [a, b] of fixes[k] || []) { if (!body.includes(a)) { console.log(k + ': fix anchor not found: ' + a.slice(0, 60)); ok = false; } body = body.replace(a, b); }
  if (body.includes('`')) { console.log(k + ': backtick in draft'); ok = false; }
  const bad = body.match(/\$\{(?!LEGAL\.\w+\})/g); if (bad) { console.log(k + ': non-LEGAL ${ in draft'); ok = false; }
  const a = s.indexOf(k + '=`'); if (a < 0) { console.log(k + ': constant not found'); ok = false; continue; }
  const st = a + k.length + 2, en = s.indexOf('`', st);
  const left = (body.match(/\[[^\]]{2,120}\]/g) || []);
  console.log(`${k}: ${en - st} → ${body.length} chars; placeholders left: ${left.length ? left.join(' | ') : 'none'}`);
  s = s.slice(0, st) + body + s.slice(en);
}
const v0 = s.match(/const LEGAL=\{ver:'([\d-]+)'/);
if (v0) { s = s.replace(`const LEGAL={ver:'${v0[1]}'`, "const LEGAL={ver:'2026-12-04'"); console.log('LEGAL.ver', v0[1], '→ 2026-12-04'); } else { console.log('LEGAL.ver not found'); ok = false; }
if (!ok) { console.log('Not written.'); process.exit(1); }
if (flag === '--check') console.log('Check only, not written.'); else { fs.writeFileSync(file, s); console.log('Written.'); }
