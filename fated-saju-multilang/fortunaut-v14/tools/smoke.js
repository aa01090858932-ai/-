// Smoke test: load the app, walk the saju flow, switch languages, and report errors.
// node smoke.js <app dir> <out dir> [dark]
const { serve, launch } = require('./cdp.js');
const fs = require('fs'), path = require('path');
(async () => {
  const [,, dir, out, dark] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const srv = await serve(dir, 8765);
  const b = await launch({ port: 9334, dark: dark === 'dark' });
  const step = async (name, fn) => { try { const r = await fn(); console.log('ok  ', name, r === undefined ? '' : JSON.stringify(r).slice(0, 200)); } catch (e) { console.log('FAIL', name, e.message.slice(0, 300)); } };
  try {
    await b.goto('http://127.0.0.1:8765/index.html?lang=ko', 4000);
    await step('globals', () => b.eval(`({L:!!L,LANG,packs:Object.keys(I18N).join(','),solar:typeof Solar})`));
    await b.shot(path.join(out, '01-home.png'));
    // open Korea -> saju -> love category -> form
    await step('open korea card', () => b.click('#card'));
    await b.wait(600);
    await step('list items', () => b.eval(`[...document.querySelectorAll('#klist [data-km],#klist button,#klist article')].slice(0,12).map(e=>(e.dataset.km||e.dataset.k||e.className)+':'+e.textContent.trim().slice(0,12))`));
    await b.shot(path.join(out, '02-korea.png'));
  } finally {
    console.log('--- console/errors ---'); b.logs.forEach(l => console.log(l.slice(0, 300)));
    await b.close(); srv.close();
  }
})();
