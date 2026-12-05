// Which IIFE-scope names do the I18N packs (and the extra-language block) depend on?
const fs = require('fs'), scan = require('./idscan.js');
const file = process.argv[2];
const L = fs.readFileSync(file, 'utf8').split('\n');
const find = (re, from = 0) => { for (let i = from; i < L.length; i++) if (re.test(L[i])) return i; return -1; };
const iI18N = find(/^\s*const I18N=\{\};/), iMy = find(/^\s*I18N\.my=\{/), iXK = find(/^\s*const XK=\[/), iLet = find(/^\s*let L=I18N\.en,LANG='en';/);
console.log({ iI18N: iI18N + 1, iMy: iMy + 1, iXK: iXK + 1, iLet: iLet + 1 });
const packSrc = L.slice(iMy, iXK).join('\n');
const used = scan(packSrc);
// names declared at the top of the main IIFE (2-space indent) or in the SAJU script
const declared = new Map();
const iIIFE = find(/^\s*\(function\(\)\{\s*$/);
for (let i = iIIFE; i < L.length; i++) {
  if (i >= iMy && i < iXK) continue;
  const l = L[i];
  let m;
  const re = /(?:^|[;{\s])(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=|(?:^|[;{\s])function\s+([A-Za-z_$][\w$]*)\s*\(|,\s*([A-Za-z_$][\w$]*)\s*=(?!=|>)/g;
  if (!/^ {0,2}\S/.test(l) && !/^\s{2}(const|let|function)/.test(l)) continue;
  while ((m = re.exec(l))) { const nm = m[1] || m[2] || m[3]; if (nm && !declared.has(nm)) declared.set(nm, i + 1); }
}
const deps = [...used.keys()].filter(k => declared.has(k)).sort();
console.log('pack deps on IIFE names:', deps.map(k => `${k}@${declared.get(k)}`).join(' '));
const g = new Set(Object.getOwnPropertyNames(globalThis).concat(['window', 'document', 'navigator', 'location', 'Intl', 'localStorage', 'true', 'false', 'null', 'undefined', 'NaN', 'Infinity']));
const kw = new Set('break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof let new return super switch this throw try typeof var void while with yield await async of'.split(' '));
const rest = [...used.keys()].filter(k => !declared.has(k) && !g.has(k) && !kw.has(k)).sort();
console.log('other identifiers (locals/params/keys or unknown):', rest.join(' '));
