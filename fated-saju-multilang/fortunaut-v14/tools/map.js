// Usage: node map.js <index.html> <from> <to> <regex> [maxlen]
const fs = require('fs');
const [,, file, from, to, re, maxlen] = process.argv;
const lines = fs.readFileSync(file, 'utf8').split('\n');
const rx = new RegExp(re);
const ml = +(maxlen || 160);
for (let i = (+from || 1) - 1; i < Math.min(lines.length, +to || lines.length); i++) {
  const m = lines[i].match(rx);
  if (m) {
    const idx = Math.max(0, m.index - 20);
    console.log(`${i + 1}\t${lines[i].slice(idx, idx + ml).trim()}`);
  }
}
