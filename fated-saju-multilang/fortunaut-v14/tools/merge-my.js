// Merge i18n-src/my-work/part*.my.json into i18n-src/my.json, then: node tools/build-xt.js . my --partial
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'i18n-src'), out = path.join(dir, 'my.json');
const my = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : {};
for (const f of fs.readdirSync(path.join(dir, 'my-work')).filter(f => /^part\d+\.my\.json$/.test(f)).sort()) {
  const o = JSON.parse(fs.readFileSync(path.join(dir, 'my-work', f), 'utf8')); Object.assign(my, o);
  console.log(f, Object.keys(o).length);
}
fs.writeFileSync(out, JSON.stringify(my, null, 1));
console.log('my.json', Object.keys(my).length);
