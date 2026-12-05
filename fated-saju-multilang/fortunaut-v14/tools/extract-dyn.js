// English templates of NM(`…${x}…`, `…${y}…`) calls, with each ${…} replaced by {0},{1}… in order.
// node extract-dyn.js <index.html> <out.json>
const fs = require('fs');
const [,, file, out] = process.argv;
const s = fs.readFileSync(file, 'utf8');
function readTpl(i) { // s[i] is a quote; returns [pattern, end] with ${…} → {n}
  const q = s[i]; let j = i + 1, v = '', n = 0;
  while (j < s.length && s[j] !== q) {
    if (s[j] === '\\') { v += s[j + 1]; j += 2; continue; }
    if (q === '`' && s[j] === '$' && s[j + 1] === '{') { let d = 1; j += 2; while (j < s.length && d) { if (s[j] === '{') d++; else if (s[j] === '}') d--; else if ('\'"`'.includes(s[j])) { const qq = s[j]; j++; while (j < s.length && s[j] !== qq) { if (s[j] === '\\') j++; j++; } } j++; } v += `{${n++}}`; continue; }
    v += s[j]; j++;
  }
  return [v, j + 1, n];
}
const skipWs = i => { while (i < s.length && /\s/.test(s[i])) i++; return i; };
const out_ = new Map(); const re = /(?<![\w$.])NM\(/g; let m;
while ((m = re.exec(s))) {
  let i = skipWs(m.index + 3); if (!`'"\``.includes(s[i])) continue;
  const [, e1, n1] = readTpl(i); i = skipWs(e1); if (s[i] !== ',') continue; i = skipWs(i + 1);
  if (!`'"\``.includes(s[i])) continue;
  const [b, , n2] = readTpl(i);
  if (n2 > 0 && /[A-Za-z]{2}/.test(b.replace(/\{\d+\}/g, ''))) out_.set(b, n2);
}
// patterns for NM values that are functions (T() runs the English one and translates its output with xtr)
["{0} fortunes {1}/{2} · {3} more for the stamp", "Opens after {0} more", "My {0} fortune · {1}\n“{2}”\n{3}"].forEach(x => out_.set(x, 1));
const list = [...out_.keys()];
fs.writeFileSync(out, JSON.stringify(list, null, 1));
console.log('dynamic English templates:', list.length);
console.log(list.slice(0, 8).join('\n'));
