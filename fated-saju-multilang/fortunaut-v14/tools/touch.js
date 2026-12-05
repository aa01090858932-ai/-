// Usage: node tools/touch.js fortunaut
// Real touch taps (CDP Input.dispatchTouchEvent) on header controls in a 375px phone viewport.
const { serve, launch } = require('./cdp.js');
(async () => {
  const dir = process.argv[2];
  const srv = await serve(dir, 8771);
  const b = await launch({ port: 9337 });
  await b.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  const tap = async (x, y) => {
    await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await b.wait(500);
  };
  const center = sel => b.eval(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('button')?.id||'(other)']})()`);
  let bad = 0;
  try {
    await b.goto('http://127.0.0.1:8771/index.html?lang=ko', 3000);
    for (const [sel, check] of [
      ['#open-search', `!document.querySelector('#bar-search').hidden`],
      ['#search-back', `document.querySelector('#bar-search').hidden`],
      ['#menu-btn', `!document.querySelector('#main-menu').hidden`],
      ['#menu-btn', `document.querySelector('#main-menu').hidden`],
      ['[data-nav="map"]', `!document.querySelector('#mapv').hidden`],
      ['#mapv-back', `document.querySelector('#mapv').hidden`],
      ['#lang-btn', `!document.querySelector('#lang-menu').hidden`],
    ]) {
      const c = await center(sel);
      if (!c) { console.log('FAIL missing', sel); bad++; continue; }
      await tap(c[0], c[1]);
      const ok = await b.eval(check); if (!ok) bad++;
      console.log(ok ? 'ok  ' : 'FAIL', sel, 'hit:', c[2], '->', ok ? 'worked' : 'NO EFFECT');
    }
    const errs = b.logs.filter(l => !/favicon/.test(l)); errs.forEach(l => console.log('!', l)); bad += errs.length;
    console.log(bad ? `--- ${bad} problem(s)` : '--- all ok'); process.exitCode = bad ? 1 : 0;
  } finally { await b.close(); srv.close(); }
})();
