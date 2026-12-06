// Serve the Google Fonts the page uses from our own site (B4: no outside request before consent).
// node tools/self-host-fonts.js <out dir>
//   Reads <out>/index.html, fetches each fonts.googleapis.com/css2 stylesheet (as a modern browser, so it gets woff2 split by
//   unicode-range), downloads every font file into <out>/fonts/, writes <out>/fonts/<name>.css pointing at them,
//   and prints {"<google css url>": "/fonts/<name>.css"} on stdout. The browser still only downloads the slices a page needs.
//   On any failure it prints {} and exits 0, so the build keeps the Google links instead of breaking.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const out = process.argv[2];
if (!out) { console.error('usage: node tools/self-host-fonts.js <out dir>'); process.exit(1); }
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
const cssUrls = [...new Set(html.match(/https:\/\/fonts\.googleapis\.com\/css2\?[^'"\s)]+/g) || [])].map(u => u.replace(/&amp;/g, '&'));
const sha = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);
async function get(u, bin) {
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(u, { headers: { 'user-agent': UA } }); if (!r.ok) throw new Error(r.status + ' ' + u); return bin ? Buffer.from(await r.arrayBuffer()) : await r.text(); }
    catch (e) { if (i === 2) throw e; await new Promise(r => setTimeout(r, 500 * (i + 1))); }
  }
}
(async () => {
  const dir = path.join(out, 'fonts'); fs.mkdirSync(dir, { recursive: true });
  const map = {}, files = new Map();
  for (const u of cssUrls) {
    let css = await get(u);
    for (const f of new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)'"\s]+/g) || [])) {
      if (!files.has(f)) files.set(f, sha(f) + path.extname(new URL(f).pathname));
      css = css.split(f).join('/fonts/' + files.get(f));
    }
    const name = 'f-' + sha(u) + '.css';
    fs.writeFileSync(path.join(dir, name), css);
    map[u] = '/fonts/' + name;
  }
  const list = [...files], N = 16; let bytes = 0;
  for (let i = 0; i < list.length; i += N) await Promise.all(list.slice(i, i + N).map(async ([u, n]) => { const b = await get(u, true); bytes += b.length; fs.writeFileSync(path.join(dir, n), b); }));
  console.error(`fonts: ${cssUrls.length} stylesheets, ${list.length} files, ${(bytes / 1048576).toFixed(1)} MB`);
  process.stdout.write(JSON.stringify(map));
})().catch(e => { console.error('fonts: kept Google links (' + e.message + ')'); fs.rmSync(path.join(out, 'fonts'), { recursive: true, force: true }); process.stdout.write('{}'); });
