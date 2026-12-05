// Merge extra translations into i18n-src/<lang>.json.  node merge-add.js <work dir> <add.json>
// add.json: { "<lang>": { "<English>": "<translation>", … }, … }
const fs = require('fs'), path = require('path');
const [,, dir, addFile] = process.argv;
const add = JSON.parse(fs.readFileSync(addFile, 'utf8').replace(/^﻿/, ''));
for (const [lang, m] of Object.entries(add)) {
  const f = path.join(dir, 'i18n-src', lang + '.json');
  if (!fs.existsSync(f)) { console.log(lang + ': no ' + f + ', skipped'); continue; }
  const t = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
  let n = 0; for (const [k, v] of Object.entries(m)) { if (t[k] !== v) { t[k] = v; n++; } }
  fs.writeFileSync(f, JSON.stringify(t, null, 1));
  console.log(`${lang}: ${n} entries added or changed`);
}
