// Collect the English text of every NM('ko','en',...) / P4('ko|en|...') literal in index.html, plus other 'ko|en|...' tables.
// node extract-nm.js <index.html> <out.json>
const fs = require('fs');
const [,, file, out] = process.argv;
const s = fs.readFileSync(file, 'utf8');
function readStr(i) { // s[i] is a quote; returns [value, endIndex] or null for templates with ${}
  const q = s[i]; let j = i + 1, v = '';
  while (j < s.length && s[j] !== q) {
    if (s[j] === '\\') { const n = s[j + 1]; v += n === 'n' ? '\n' : n === 't' ? '\t' : n; j += 2; continue; }
    if (q === '`' && s[j] === '$' && s[j + 1] === '{') return [null, -1];
    v += s[j]; j++;
  }
  return [v, j + 1];
}
const skipWs = i => { while (i < s.length && /\s/.test(s[i])) i++; return i; };
const en = new Map(); let calls = 0, dynamic = 0;
const addEn = (t, kind) => { if (!t || !/[A-Za-z]/.test(t)) return; if (!en.has(t)) en.set(t, kind); };
const re = /(?<![\w$.])(NM|P4)\(/g; let m;
while ((m = re.exec(s))) {
  calls++;
  let i = skipWs(m.index + m[0].length);
  if (!`'"\``.includes(s[i])) { dynamic++; continue; }
  const [a, e1] = readStr(i); if (a === null) { dynamic++; continue; }
  if (m[1] === 'P4') { addEn(a.split('|')[1], 'P4'); continue; }
  i = skipWs(e1); if (s[i] !== ',') continue; i = skipWs(i + 1);
  if (!`'"\``.includes(s[i])) { dynamic++; continue; }
  const [b] = readStr(i); if (b === null) { dynamic++; continue; }
  addEn(b, 'NM');
}
// pipe tables written as 'ko|en|ja|zh' inside object/array literals (OMIK, HEXM, HLT …): any quoted literal with 3+ pipes whose 2nd part is Latin
const re2 = /'([^'\\\n]*(?:\\.[^'\\\n]*)*)'/g; let pipes = 0;
while ((m = re2.exec(s))) { const parts = m[1].split('|'); if (parts.length >= 3 && (/[A-Za-z]{3}/.test(parts[1]) || /^[a-z]{2}$/.test(parts[1])) && /[가-힣]/.test(parts[0].replace(/^[gmc]/, ''))) { addEn(parts[1], 'PIPE'); pipes++; } }
// tarot card names: plain English literals that the app passes through xtr()
{ const tl = s.match(/const TAROT=\[[^\n]*/); if (tl) for (const t of tl[0].matchAll(/\['([^']+)',NM\(/g)) addEn(t[1], 'TAROT'); }
// English words the app slots into translated sentence patterns ({0}…); xtr() translates each filled-in piece
['. The Life Palace is empty, so the opposite palace’s stars are borrowed', 'next', 'previous', 'metal', 'wood', 'water', 'fire', 'autumn', 'spring', 'winter', 'summer', 'west', 'east', 'north', 'south',
 ...'January February March April May June July August September October November December'.split(' ')].forEach(t => addEn(t, 'SLOT'));
const list = [...en.keys()];
fs.writeFileSync(out, JSON.stringify(list, null, 1));
console.log(`NM/P4 calls ${calls}, dynamic ${dynamic}, pipe literals ${pipes}, unique English strings ${list.length}, total chars ${list.reduce((a, x) => a + x.length, 0)}`);
