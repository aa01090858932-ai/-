// Check a translated language pack against i18n/en.js: same keys, same value types, same array lengths, every function callable.
// node pack-parity.js <app dir> <lang>
const fs = require('fs'), path = require('path'), vm = require('vm');
const [,, dir, lang] = process.argv;
const any = new Proxy(function () { return any; }, { get: (t, k) => k === Symbol.toPrimitive ? () => 'x' : k === 'length' ? 1 : k === 'map' || k === 'filter' ? (() => []) : k === 'join' ? (() => 'x') : any, apply: () => any });
function load(file) {
  const ctx = { I18N: {}, L: null, LANG: 'en', kw: x => String(x), E: () => 'e', EF: () => 'e', jo: (w, a, b) => a, ok: () => 'ok', ELH: '木火土金水', LVH: Array(7).fill('x'), LVKO: Array(7).fill('x'),
    SAJU: { KO: new Proxy({}, { get: () => 'x' }), GAN: '甲乙丙丁戊己庚辛壬癸', ZHI: '子丑寅卯辰巳午未申酉戌亥', GAN_KO: '갑을병정무기경신임계', ZHI_KO: '자축인묘진사오미신유술해' }, console };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: path.basename(file) });
  const k = Object.keys(ctx.I18N)[0]; ctx.L = ctx.I18N[k]; return { pack: ctx.I18N[k], key: k, ctx };
}
const en = load(path.join(dir, 'i18n', 'en.js')).pack;
const { pack: tr, key, ctx } = load(path.join(dir, 'i18n', lang + '.js'));
const issues = [];
if (key !== lang) issues.push(`pack is I18N.${key}, expected I18N.${lang}`);
if (!tr.full) issues.push('missing full:true');
if (tr.htmlLang === 'en') issues.push('htmlLang still en');
const type = v => Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v;
let fnCalls = 0, fnErr = 0, same = 0, strings = 0;
function cmp(a, b, p) {
  for (const k of Object.keys(a)) {
    if (!(k in b)) { issues.push('missing ' + p + k); continue; }
    const ta = type(a[k]), tb = type(b[k]);
    if (ta !== tb) { issues.push(`type ${p}${k}: ${ta} vs ${tb}`); continue; }
    if (ta === 'array' && a[k].length !== b[k].length) issues.push(`length ${p}${k}: ${a[k].length} vs ${b[k].length}`);
    if (ta === 'object' || ta === 'array') cmp(a[k], b[k], p + k + '.');
    if (ta === 'string' && /[A-Za-z]{4}/.test(a[k]) && k !== 'htmlLang') { strings++; if (a[k] === b[k]) same++; }
    if (ta === 'function') { fnCalls++; try { ctx.L = tr; const args = Array(Math.max(a[k].length, 2)).fill(any); b[k](...args); } catch (e) { fnErr++; issues.push(`call ${p}${k}: ${e.message.slice(0, 80)}`); } }
  }
  for (const k of Object.keys(b)) if (!(k in a) && !['full', 'partial'].includes(k)) issues.push('extra ' + p + k);
}
cmp(en, tr, '');
console.log(`${lang}: ${issues.length} issue(s); ${fnCalls} functions called (${fnErr} errors); ${same}/${strings} English-looking strings left unchanged`);
issues.slice(0, 40).forEach(i => console.log('  ' + i));
process.exit(issues.length ? 1 : 0);
