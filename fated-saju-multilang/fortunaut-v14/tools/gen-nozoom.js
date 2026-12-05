// Remove the map zoom feature (button, handler, styles). node gen-nozoom.js <app dir> <out.json>
const fs = require('fs'), path = require('path');
const [,, dir, out] = process.argv;
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const lineOf = needle => { const i = html.indexOf(needle); if (i < 0) throw new Error('missing ' + needle); const a = html.lastIndexOf('\n', i) + 1, b = html.indexOf('\n', i); return html.slice(a, b + 1); };
const P = [];
const del = (id, needle) => P.push({ id, find: lineOf(needle), replace: '' });
del('Z-btn', '<button type="button" class="mapzoom" id="mapzoom"></button>');
P.push({ id: 'Z-ref', find: ",mapHint=$('#mapv-hint'),mapZoom=$('#mapzoom');", replace: ",mapHint=$('#mapv-hint');" });
P.push({ id: 'Z-hint', find: "function setHint(){const z=mapcard.classList.contains('zoom');mapHint.textContent='';mapZoom.textContent=(z?'－ ':'＋ ')+(z?L.mapZoomOut:L.mapZoomAria)}", replace: "function setHint(){mapHint.textContent=''}" });
const tz = html.indexOf('  function toggleZoom(){'), tzEnd = html.indexOf('mapZoom.onclick=toggleZoom;\n', tz) + 'mapZoom.onclick=toggleZoom;\n'.length;
if (tz < 0 || tzEnd < tz) throw new Error('toggleZoom block');
P.push({ id: 'Z-js', find: html.slice(tz, tzEnd), replace: '' });
P.push({ id: 'Z-open', find: "renderMap();mapcard.classList.remove('zoom');setHint();", replace: "renderMap();setHint();" });
for (const n of ['.mapcard.zoom{cursor:zoom-out}', '.mapcard.zoom img{width:220%}', '.mapcard.zoom{max-height:70vh}', '.mapcard.zoom .mapin{width:220%}', '.mapcard.zoom img{width:100%}', '.mcard.zoom .mstamp em{font-size:10px}', '.mapzoom{display:block;']) {
  const l = lineOf(n);
  if (l.trim() !== l.trim().match(/^[^{]+\{[^}]*\}$/)?.[0]) { // the line holds more than this one rule: remove just the rule
    const rule = l.slice(l.indexOf(n)).match(/^[^{]+\{[^}]*\}/)[0];
    P.push({ id: 'Z-css', find: rule, replace: '' });
  } else P.push({ id: 'Z-css', find: l, replace: '' });
}
fs.writeFileSync(out, JSON.stringify(P, null, 1));
console.log('wrote', P.length);
