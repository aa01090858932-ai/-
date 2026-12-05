// node recolor.js <input image> <output .webp>
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), url = require('url');
const [,, input, output] = process.argv;
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const page = url.pathToFileURL(path.join(__dirname, 'recolor.html')).href + '?src=' + encodeURIComponent(url.pathToFileURL(path.resolve(input)).href);
const dom = execFileSync(edge, ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--virtual-time-budget=8000',
  '--user-data-dir=' + path.join(__dirname, '.edge-profile'), '--dump-dom', page], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const m = dom.match(/<pre id="out">([\s\S]*?)<\/pre>/);
if (!m || !m[1].startsWith('{')) { console.error('recolor failed:', m ? m[1].slice(0, 200) : dom.slice(0, 300)); process.exit(1); }
const j = JSON.parse(m[1].replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>'));
fs.writeFileSync(output, Buffer.from(j.url.split(',')[1], 'base64'));
console.log(`wrote ${output} ${j.w}x${j.h} transparentPixels=${j.transparent}`);
