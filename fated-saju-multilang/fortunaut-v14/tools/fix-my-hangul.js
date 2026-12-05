// Burmese pack: Korean terms used inside running text -> the hanja the other packs use. Glossary rows keep their Korean reading column.
const fs = require('fs'), f = process.argv[2], dry = process.argv[3] === 'dry';
let s = fs.readFileSync(f, 'utf8');
const g0 = s.indexOf('gloss:{'), g1 = g0 < 0 ? -1 : s.indexOf('\n', s.indexOf('}', s.lastIndexOf("koreanAge:", s.length)));
// find the glossary block bounds by bracket matching
let gs = -1, ge = -1;
if (g0 >= 0) { gs = g0 + 6; let d = 0; for (let i = gs; i < s.length; i++) { const c = s[i]; if (c === '"' || c === "'" || c === '`') { const q = c; i++; while (i < s.length && s[i] !== q) { if (s[i] === '\\') i++; i++; } continue; } if (c === '{') d++; else if (c === '}') { d--; if (d === 0) { ge = i; break; } } } }
const rules = [[/신강신약/g, '身强·身弱'], [/\(억부\)/g, '(抑扶)'], [/용신/g, '用神'], [/희신/g, '喜神'], [/기신/g, '忌神'], [/대운/g, '大運'], [/(?<!\()도화(?!살)/g, '桃花']];
const fix = t => { let n = 0; for (const [re, to] of rules) t = t.replace(re, () => { n++; return to; }); return [t, n]; };
const [a, na] = fix(gs >= 0 ? s.slice(0, gs) : s), [c, nc] = gs >= 0 ? fix(s.slice(ge)) : ['', 0];
const out = gs >= 0 ? a + s.slice(gs, ge) + c : a;
console.log(`glossary ${gs}-${ge}; replaced ${na + nc} term(s) outside it`);
// show remaining Hangul outside the glossary
const rest = (gs >= 0 ? out.slice(0, gs) + out.slice(out.length - (s.length - ge)) : out).match(/[가-힣]+/g) || [];
console.log('remaining Hangul outside glossary:', [...new Set(rest)].join(' '));
if (!dry) fs.writeFileSync(f, out);
