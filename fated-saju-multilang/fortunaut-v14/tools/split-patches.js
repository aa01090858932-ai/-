// node split-patches.js <patches.json> <out-keep.json> <out-held.json> <id-prefix,...>  : move patches whose id starts with a prefix to "held"
const fs = require('fs');
const [,, inp, keep, held, prefixes] = process.argv;
const ps = JSON.parse(fs.readFileSync(inp, 'utf8')), pre = prefixes.split(',');
const isHeld = p => pre.some(x => String(p.id || '').startsWith(x));
fs.writeFileSync(keep, JSON.stringify(ps.filter(p => !isHeld(p)), null, 1));
fs.writeFileSync(held, JSON.stringify(ps.filter(isHeld), null, 1));
console.log('keep', ps.filter(p => !isHeld(p)).length, 'held', ps.filter(isHeld).map(p => p.id).join(','));
