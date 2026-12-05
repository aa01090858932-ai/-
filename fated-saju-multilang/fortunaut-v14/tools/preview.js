// One-file preview: the bundled page with every image inlined, so it opens on its own (side panel, email, file).
// node tools/preview.js <app dir> <out file.html>
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const [,, dir, outFile] = process.argv;
if (!dir || !outFile) { console.error('usage: node tools/preview.js <app dir> <out file.html>'); process.exit(1); }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fn-preview-'));
execFileSync(process.execPath, [path.join(__dirname, 'bundle.js'), dir, tmp], { stdio: 'ignore' });
let html = fs.readFileSync(path.join(tmp, 'index.html'), 'utf8');
const MIME = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
let n = 0;
for (const f of fs.readdirSync(tmp)) {
  const mime = MIME[path.extname(f)]; if (!mime) continue;
  const uri = `data:${mime};base64,` + fs.readFileSync(path.join(tmp, f)).toString('base64');
  const esc = f.replace(/[.]/g, '\\.');
  const re = new RegExp(`(['"(])${esc}(?=['")])`, 'g');
  const before = html.length;
  html = html.replace(re, (m, q) => q + uri);
  if (html.length !== before) n++;
}
fs.mkdirSync(path.dirname(path.resolve(outFile)), { recursive: true });
fs.writeFileSync(outFile, html);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`preview: ${outFile} · ${(html.length / 1048576).toFixed(1)} MB · ${n} images inlined`);
