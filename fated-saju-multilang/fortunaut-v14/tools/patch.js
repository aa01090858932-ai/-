// Usage: node patch.js <file-or-base-dir> <patches.json> [--check]
// patches.json: [{ "file": "i18n/ko.js" (optional, relative to base dir), "find": "...", "replace": "...", "count": 1 }]
// count = expected occurrences (default 1; "all" = any >= 1). Nothing is written unless every patch matches.
const fs = require('fs'), path = require('path');
const [,, target, pfile, flag] = process.argv;
const isDir = fs.statSync(target).isDirectory();
const patches = JSON.parse(fs.readFileSync(pfile, 'utf8'));
const files = new Map();
const load = f => { if (!files.has(f)) files.set(f, fs.readFileSync(f, 'utf8')); return files.get(f); };
let ok = true;
patches.forEach((p, i) => {
  const f = isDir ? path.join(target, p.file || 'index.html') : target;
  if (!fs.existsSync(f)) { console.error(`#${i} ${p.id || ''} missing file ${f}`); ok = false; return; }
  const src = load(f);
  const n = src.split(p.find).length - 1;
  const want = p.count === undefined ? 1 : p.count;
  if ((want === 'all' && n < 1) || (want !== 'all' && n !== want)) { console.error(`#${i} ${p.id || ''} ${path.basename(f)}: expected ${want}, found ${n}: ${p.find.slice(0, 100)}`); ok = false; return; }
  files.set(f, src.split(p.find).join(p.replace));
});
if (!ok) { console.error('No changes written.'); process.exit(1); }
if (flag === '--check') { console.log(`All ${patches.length} patch(es) match.`); process.exit(0); }
for (const [f, s] of files) fs.writeFileSync(f, s);
console.log(`Applied ${patches.length} patch(es) to ${files.size} file(s).`);
