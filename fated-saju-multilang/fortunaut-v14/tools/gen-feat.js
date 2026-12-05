// Competitor-inspired features: wire feat-r.js into the app. node gen-feat.js <app dir> <out.json>
const fs = require('fs'), path = require('path');
const [,, dir, out] = process.argv;
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const P = [];
const add = (id, find, replace) => P.push({ id, find, replace });
// 1. drop the first version of the today card (it is replaced by the block in feat-r.js)
const a = html.indexOf("  /* Home: today's fortune from the saved birth data"), bMark = "    tcCache={k:key,h};return h}\n", b = html.indexOf(bMark, a);
if (a < 0 || b < 0) throw new Error('old today block');
add('R-old', html.slice(a, b + bMark.length), '');
// 2. the card moves from under the carousel to the top of home
add('R-slot-old', '<p class="chint">${L.kf.cardHint}</p>${todayCard()}`;', '<p class="chint">${L.kf.cardHint}</p>`;');
add('R-slot-new', "cvHero.innerHTML=`<div class=\"ccar${cvDir?' slide'+cvDir:''}\">", "cvHero.innerHTML=`${todayCard()}<div class=\"ccar${cvDir?' slide'+cvDir:''}\">");
// 3. feature block, placed after NM/T and the method tables exist
add('R-block', '  function countryMethodsAll(c){', fs.readFileSync(path.join(__dirname, 'feat-r.js'), 'utf8') + '  function countryMethodsAll(c){');
// 4. passport: visit log under the stamps
add('R-pass', '<div class="pstamps">${stamps}</div>', '<div class="pstamps">${stamps}</div>${visitHTML()}');
// 5. saju result: other countries' readings right under the summary
add('R-cross', 'summaryCard(o,p.name,extra,catFocus(it,o))+', "summaryCard(o,p.name,extra,catFocus(it,o))+(shared?'':crossCards())+");
// 6. share block: image card next to the link
add('R-shareimg', '<div class="sbtns"><button type="button" class="sbtn main" data-share="copy">${L.copyLink}</button></div>', '<div class="sbtns"><button type="button" class="sbtn main" data-share="copy">${L.copyLink}</button><button type="button" class="sbtn" data-shimg="saju">${esc(T(FX.img))}</button></div>');
// 7. styles
const css = '.tcard-go{width:100%;min-height:44px;border:0;border-radius:12px;background:#5a1d1d;color:#fff;font:700 14px var(--font);cursor:pointer}';
add('R-css', css, css + '\n' +
  '.tcard{margin:4px 0 14px}.tc-do{margin:0 0 8px;font-size:13.5px;line-height:1.55;color:#3d3844}.tc-do b{color:#5a1d1d;margin-right:6px}\n' +
  '.tc-sub{margin:4px 0 6px;font-size:12px;font-weight:800;color:#9a7034;letter-spacing:.02em}\n' +
  '.tc-asia{display:flex;flex-direction:column;gap:6px;margin:0 0 12px}\n' +
  '.tc-row{display:grid;grid-template-columns:64px 1fr;gap:8px;align-items:center;width:100%;min-height:40px;padding:6px 10px;border:1px solid #efe4c9;border-radius:10px;background:#fff;text-align:left;font:inherit;color:#1d1b22;cursor:pointer}\n' +
  '.tc-c{font-size:12px;font-weight:800;color:#7a2a26}.tc-t{font-size:13px;line-height:1.45;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n' +
  '.tc-dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:middle;box-shadow:0 0 0 1px rgba(0,0,0,.15)}\n' +
  '.tc-btns{display:grid;grid-template-columns:1fr auto;gap:8px}.tc-img{min-height:44px;padding:0 14px;border:1px solid #d9cfb8;border-radius:12px;background:#fff;color:#5a1d1d;font:700 13px var(--font);cursor:pointer}\n' +
  '.vlog{margin:0 0 6px;padding:14px;border-radius:14px;background:#fffdf7;border:1px solid #eadfc6}\n' +
  '.vweek{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}.vday{display:flex;flex-direction:column;align-items:center;gap:4px}\n' +
  '.vday i{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;border:1.5px dashed #c9b48a;font-style:normal;font-weight:900;color:#fff}\n' +
  '.vday.on i{border:0;background:#5a1d1d}.vday.today i{box-shadow:0 0 0 3px #f0d48a}.vday small{font-size:11px;color:#7b7584}\n' +
  '.vsum{margin:10px 0 0;font-size:13px;line-height:1.5;color:#6b6575}\n' +
  '.xcards{width:100%;box-sizing:border-box;background:#fff;border-radius:16px;padding:16px;text-align:left;box-shadow:0 2px 12px rgba(29,43,79,.06)}.xcards h4{margin:0 0 10px;font-size:15px;color:#1d2b4f}\n' +
  '.xgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}\n' +
  '.xc{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-height:84px;padding:10px;border:1px solid #eadfc6;border-radius:12px;background:#fffdf7;text-align:left;font:inherit;color:#1d1b22;cursor:pointer}\n' +
  '.xc-c{font-size:11.5px;font-weight:800;color:#7a2a26}.xc b{font-size:13px;line-height:1.35}.xc small{font-size:11px;color:#9a7034}\n' +
  '.shimg{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:16px;background:rgba(20,18,24,.72)}\n' +
  '.shimg-in{width:min(420px,100%);max-height:100%;overflow:auto;background:#fffdf7;border-radius:16px;padding:14px;text-align:center;color:#1d1b22}\n' +
  '.shimg-in img{display:block;width:100%;height:auto;border-radius:8px}.shimg-in p{margin:10px 0;font-size:13px;color:#6b6575}\n' +
  '.shimg-b{display:flex;gap:8px;justify-content:center}.shimg-b .sbtn{min-height:44px;padding:0 18px;display:inline-flex;align-items:center;text-decoration:none}');
fs.writeFileSync(out, JSON.stringify(P, null, 1));
console.log('wrote', P.length);
