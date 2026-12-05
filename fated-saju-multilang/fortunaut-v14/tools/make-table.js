// Builds markdown table rows from harness outputs + notes. usage: node make-table.js <toolsDir>
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const notes = JSON.parse(fs.readFileSync(path.join(dir, 'notes.json'), 'utf8'));
const files = [['ko', 'out-ko.jsonl'], ['ko', 'out-ko3.jsonl'], ['ko', 'out-ko4.jsonl'], ['en', 'out-en.jsonl'], ['ja', 'out-ja.jsonl']];
const script = q => {
  if (/[\uac00-\ud7a3\u3131-\u318e]/.test(q)) return 'Hangul';
  if (/[\u3040-\u30ff]/.test(q)) return 'Kana';
  if (/[\u4e00-\u9fff]/.test(q)) return 'Hanzi';
  if (/[\u1000-\u109f]/.test(q)) return 'Burmese';
  if (/[\u0e00-\u0e7f]/.test(q)) return 'Thai';
  if (/[a-zA-Z\u00c0-\u024f\u1e00-\u1eff]/.test(q)) return 'Latin';
  if (/^\s*$/.test(q)) return 'spaces';
  return 'symbol/emoji/number';
};
const short = t => { const m = t.match(/^(.*?)\[(\w+)\](\d+)$/); if (!m) return t; let n = m[1].replace(/\s*\(([^)]*)\)/, (a, b) => ' (' + b.split(' · ')[0] + ')'); return `${n.trim()} [${m[2]}]` };
const esc = s => String(s).replace(/\|/g, '\\|').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const out = {};
let counts = { ok: 0, odd: 0, broken: 0 }, total = 0;
for (const [lang, f] of files) {
  const lines = fs.readFileSync(path.join(dir, f), 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean);
  out[lang] = out[lang] || [];
  for (const l of lines) {
    const o = JSON.parse(l);
    const q = o.q;
    let res;
    if (o.empty) res = 'nothing rendered';
    else {
      const tops = (o.top || '').split(' | ').filter(Boolean).map(short);
      const hub = o.hub ? `hub: ${o.hub.split(':')[0]} → ${short((o.hub.split(':').slice(1).join(':') || '') + '[x]0').replace(' [x]', '')}` : '';
      if (hub) res = `${hub}; +${o.n} other${o.n === 1 ? '' : 's'}${tops[0] ? ' (' + tops[0] + ')' : ''}`;
      else if (o.n === 0) res = 'empty (0)';
      else res = `${o.n}${o.n === 12 ? ' (cap)' : ''} · top: ${tops[0]}${tops[1] ? ' · 2nd: ' + tops[1] : ''}`;
      if (o.did) res += ' · "did you mean" banner';
    }
    const nk = notes[`${lang}|${q}`] || ['ok', ''];
    counts[nk[0]]++; total++;
    const qd = q === '' ? '(empty)' : (q.trim() === '' ? `"${q}" (spaces)` : (q.length > 30 ? q.slice(0, 12) + '…(' + q.length + ' chars)' : q));
    out[lang].push(`| ${esc(qd)} | ${lang} UI · ${script(q)} | ${esc(res)} | ${nk[0]} | ${esc(nk[1])} |`);
  }
}
const head = '| query | language (UI · query script) | result (count / top / empty) | verdict | note |\n|---|---|---|---|---|';
let md = '';
for (const lang of ['ko', 'en', 'ja']) md += `\n#### UI language: ${lang}\n\n${head}\n${out[lang].join('\n')}\n`;
fs.writeFileSync(path.join(dir, 'table.md'), md, 'utf8');
console.log(JSON.stringify({ total, counts }));
