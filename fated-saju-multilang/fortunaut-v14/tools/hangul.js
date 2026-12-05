// List Hangul runs that appear in non-Korean packs, outside ${…} expressions, with counts.
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
for (const lang of ['my', 'ja', 'zh', 'en']) {
  const src = fs.readFileSync(path.join(dir, 'i18n', lang + '.js'), 'utf8');
  const runs = new Map();
  const re = /[가-힣][가-힣 ]*/g; let m;
  while ((m = re.exec(src))) { const w = m[0].trim(); const ctx = src.slice(Math.max(0, m.index - 25), m.index + w.length + 10).replace(/\s+/g, ' '); if (!runs.has(w)) runs.set(w, { n: 0, ctx }); runs.get(w).n++; }
  console.log(`== ${lang}: ${runs.size} distinct Hangul runs`);
  [...runs.entries()].slice(0, 60).forEach(([w, v]) => console.log(`  ${w} x${v.n}   …${v.ctx}…`));
}
