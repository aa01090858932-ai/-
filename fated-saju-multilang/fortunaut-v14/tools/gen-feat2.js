const fs = require('fs'), path = require('path');
const [,, dir, out] = process.argv;
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const P = [];
const a = html.indexOf('  async function shareImage(kind){'), b = html.indexOf("  document.addEventListener('click',e=>{const b=e.target.closest('[data-shimg]')", a);
if (a < 0 || b < 0) throw new Error('shareImage block');
P.push({ id: 'R2-share', find: html.slice(a, b), replace: fs.readFileSync(path.join(__dirname, 'share-v2.js'), 'utf8') });
P.push({ id: 'R2-xc', find: "<b>${esc(uiName(x.id))}</b>${x.done?'':`<small>${esc(T(FX.crossNew))}</small>`}",
  replace: "${(()=>{const [n,...d]=uiName(x.id).split(' · ');return `<b>${esc(n)}</b>${d.length?`<span class=\"xc-d\">${esc(d.join(' · '))}</span>`:''}`})()}${x.done?'':`<small>${esc(T(FX.crossNew))}</small>`}" });
const css = '.xc-c{font-size:11.5px;font-weight:800;color:#7a2a26}.xc b{font-size:13px;line-height:1.35}.xc small{font-size:11px;color:#9a7034}';
P.push({ id: 'R2-css', find: css, replace: '.xc-c{font-size:11.5px;font-weight:800;color:#7a2a26}.xc b{font-size:15px;line-height:1.3}.xc-d{font-size:11.5px;line-height:1.4;color:#6b6575}.xc small{margin-top:auto;font-size:11px;color:#9a7034}\n.share .sbtns{display:grid;grid-template-columns:1fr;gap:8px}.share .sbtns .sbtn{width:100%}' });
fs.writeFileSync(out, JSON.stringify(P, null, 1));
console.log('wrote', P.length);
