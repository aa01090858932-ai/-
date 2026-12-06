// Country characters for Fortunaut with the Gemini image model, in the style of the Korean and Chinese guides.
// node tools/gen-chars.js <out dir> <JPN,TWN,…|all> [variants=4] [model]
//   Sends fortunaut/mudang-kr.webp and mudang-cn.webp as reference images plus art/characters/prompts.json (style + country).
//   The API key is added by the session's network proxy (environment network secret for generativelanguage.googleapis.com,
//   header x-goog-api-key); this script sends a placeholder. Without a model argument it picks the newest Flash image model.
//   Writes <out>/<CODE>-<n>.png and <out>/log.json (prompt, model, time).
const fs = require('fs'), path = require('path');
const [,, out, which = 'JPN', nArg = '4', modelArg] = process.argv;
if (!out) { console.error('usage: node tools/gen-chars.js <out dir> <codes|all> [variants] [model]'); process.exit(1); }
const ROOT = path.join(__dirname, '..'), P = JSON.parse(fs.readFileSync(path.join(ROOT, 'art/characters/prompts.json'), 'utf8'));
const API = 'https://generativelanguage.googleapis.com/v1beta', H = { 'content-type': 'application/json', 'x-goog-api-key': 'set-by-proxy' };
const ref = f => ({ inline_data: { mime_type: 'image/webp', data: fs.readFileSync(path.join(ROOT, 'fortunaut', f)).toString('base64') } });
async function pickModel() {
  if (modelArg) return modelArg;
  const r = await fetch(API + '/models?pageSize=200', { headers: H }); if (!r.ok) throw new Error('model list ' + r.status + ' ' + (await r.text()).slice(0, 300));
  const names = (await r.json()).models.map(m => m.name.replace('models/', '')).filter(n => /image/.test(n) && /flash/.test(n) && !/lite/.test(n));
  if (!names.length) throw new Error('no Flash image model listed');
  names.sort((a, b) => (b.match(/\d+(\.\d+)?/) || [0])[0] - (a.match(/\d+(\.\d+)?/) || [0])[0] || a.length - b.length);
  return names[0];
}
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const model = await pickModel(), codes = which === 'all' ? Object.keys(P.countries) : which.split(','), n = +nArg;
  console.log('model', model);
  const logf = path.join(out, 'log.json'), log = fs.existsSync(logf) ? JSON.parse(fs.readFileSync(logf, 'utf8')) : [];
  for (const c of codes) {
    if (!P.countries[c]) { console.log('unknown country', c); continue; }
    const text = 'Reference image 1: the Korean guide. Reference image 2: the Chinese guide. Both show the same woman and the target art style.\n\n' + P.style + '\n\nThis image: ' + P.countries[c];
    for (let i = 1; i <= n; i++) {
      const body = { contents: [{ role: 'user', parts: [ref('mudang-kr.webp'), ref('mudang-cn.webp'), { text }] }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '4:5' } } };
      const t0 = Date.now(); const r = await fetch(`${API}/models/${model}:generateContent`, { method: 'POST', headers: H, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { console.log(c, i, 'error', r.status, JSON.stringify(j).slice(0, 300)); if (r.status === 401 || r.status === 403) process.exit(2); continue; }
      const img = (j.candidates?.[0]?.content?.parts || []).find(p => p.inlineData || p.inline_data);
      if (!img) { console.log(c, i, 'no image', JSON.stringify(j).slice(0, 300)); continue; }
      const f = path.join(out, `${c}-${i}.png`); fs.writeFileSync(f, Buffer.from((img.inlineData || img.inline_data).data, 'base64'));
      log.push({ file: path.basename(f), country: c, model, ms: Date.now() - t0, usage: j.usageMetadata || null, at: new Date().toISOString() });
      fs.writeFileSync(logf, JSON.stringify(log, null, 1)); console.log(c, i, 'ok', ((Date.now() - t0) / 1000).toFixed(1) + 's');
    }
  }
})().catch(e => { console.error(e.message); process.exit(1); });
