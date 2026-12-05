// Syntax-check every inline <script> in index.html and every i18n file. node syncheck.js <app dir>
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = process.argv[2];
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
let n = 0, bad = 0;
for (const m of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
  n++;
  try { new vm.Script(m[1], { filename: 'inline-' + n + '.js' }); } catch (e) { bad++; console.log('inline script', n, e.message); }
}
for (const f of fs.existsSync(path.join(dir, 'i18n')) ? fs.readdirSync(path.join(dir, 'i18n')) : []) {
  try { new vm.Script(fs.readFileSync(path.join(dir, 'i18n', f), 'utf8'), { filename: f }); } catch (e) { bad++; console.log(f, e.message); }
}
console.log(`${n} inline scripts checked, ${bad} error(s)`);
process.exit(bad ? 1 : 0);
