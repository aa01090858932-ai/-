// Move the five full language packs into i18n/<lang>.js and the helpers they use into global scope.
// node split-i18n.js <dir containing index.html>
const fs = require('fs'), path = require('path');
const dir = process.argv[2], file = path.join(dir, 'index.html');
const L = fs.readFileSync(file, 'utf8').split('\n');
const idx = (re, from = 0) => { for (let i = from; i < L.length; i++) if (re.test(L[i])) return i; throw new Error('missing ' + re); };

const iHelp = idx(/^\s*\/\* Helpers shared by the language packs \*\/\s*$/);
const iI18N = idx(/^\s*const I18N=\{\};\s*$/, iHelp);
const iIIFE = idx(/^\(function\(\)\{\s*$/);
const iXKc = idx(/^\s*\/\* ===== More languages:/);
const iLetL = idx(/^\s*let L=I18N\.en,LANG='en';\s*$/);
if (!(iIIFE < iHelp && iHelp < iI18N && iI18N < iXKc && iXKc < iLetL)) throw new Error('unexpected order');

const packs = [];
for (const lang of ['my', 'ko', 'ja', 'zh', 'en']) {
  const s = idx(new RegExp(`^\\s*I18N\\.${lang}=\\{\\s*$`));
  const start = /^\s*\/\* =====/.test(L[s - 1]) ? s - 1 : s;
  packs.push({ lang, start });
}
packs.forEach((p, k) => {
  const limit = k + 1 < packs.length ? packs[k + 1].start : iXKc;
  let e = limit - 1; while (e > p.start && !/^\s*\};\s*$/.test(L[e])) e--;
  if (e <= p.start) throw new Error('no end for ' + p.lang);
  for (let j = e + 1; j < limit; j++) if (L[j].trim()) throw new Error(`unexpected code between packs at line ${j + 1}: ${L[j].slice(0, 80)}`);
  p.end = e;
});
if (packs[0].start !== iI18N + 1) throw new Error('code between I18N and first pack');

fs.mkdirSync(path.join(dir, 'i18n'), { recursive: true });
const names = { my: 'Burmese', ko: 'Korean', ja: 'Japanese', zh: 'Chinese (Simplified)', en: 'English (also the base for the partial languages)' };
for (const p of packs) {
  const body = L.slice(p.start, p.end + 1).map(l => l.replace(/^ {2}/, '')).join('\n');
  fs.writeFileSync(path.join(dir, 'i18n', p.lang + '.js'),
    `/* Fortunaut language pack: ${names[p.lang]}.\n   Loaded by index.html before the app script. Uses the shared helpers declared there (L, I18N, kw, E, EF, jo, ok, ELH, LVH, LVKO, SAJU). */\n${body}\n`);
}

const helpers = L.slice(iHelp, iI18N + 1).map(l => l.replace(/^ {2}/, ''));
const globalBlock = [
  '/* ===== Shared globals: the current language pack (L, LANG), all packs (I18N) and the helpers the packs use ===== */',
  'let L=null,LANG=\'en\';',
  ...helpers,
  '</script>',
  ...packs.map(p => `<script src="i18n/${p.lang}.js"></script>`),
  '<script>'
];
const out = [];
for (let i = 0; i < L.length; i++) {
  if (i === iIIFE) out.push(...globalBlock);
  if (i >= iHelp && i <= iI18N) continue;
  if (packs.some(p => i >= p.start && i <= p.end)) continue;
  if (packs.some(p => i > p.end && i < (packs[packs.indexOf(p) + 1] || { start: iXKc }).start)) continue; // blank lines between packs
  if (i === iLetL) { out.push(L[i].replace("let L=I18N.en,LANG='en';", "L=I18N.en;LANG='en';")); continue; }
  out.push(L[i]);
}
fs.writeFileSync(file, out.join('\n'));
const sz = f => fs.statSync(f).size;
console.log('index.html', sz(file), 'bytes;', packs.map(p => `${p.lang}.js ${sz(path.join(dir, 'i18n', p.lang + '.js'))}`).join(', '));
