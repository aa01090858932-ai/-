// Build a single-page copy for hosts that only run inline scripts (the claude.ai artifact frame):
// inlines <script src="i18n/xx.js"></script> into index.html. Source stays split in i18n/.
// node bundle.js <app dir> <out dir>
const fs = require('fs'), path = require('path');
const [,, dir, out] = process.argv;
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
/* the version shown in the MY tab is the build date (Korean time) */
html = html.replace(/const APP_VER='[^']*'/, `const APP_VER='${new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10)}'`);
let n = 0;
html = html.replace(/<script src="(i18n\/[a-z-]+\.js)"><\/script>/g, (m, rel) => {
  const js = fs.readFileSync(path.join(dir, rel), 'utf8');
  if (/<\/script/i.test(js)) throw new Error(rel + ' contains </script');
  n++; return `<script>/* ${rel} */\n${js}</script>`;
});
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html);
for (const f of fs.readdirSync(dir)) if (/\.(webp|png|svg)$/.test(f)) fs.copyFileSync(path.join(dir, f), path.join(out, f));
console.log(`inlined ${n} pack(s); ${out}\\index.html ${fs.statSync(path.join(out, 'index.html')).size} bytes`);
