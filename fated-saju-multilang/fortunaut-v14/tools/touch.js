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
  try {
    await b.goto('http://127.0.0.1:8771/index.html?lang=ko', 3000);
    for (const [sel, check] of [
      ['#open-search', `!document.querySelector('#bar-search').hidden`],
      ['#search-back', `document.querySelector('#bar-search').hidden`],
      ['#menu-btn', `!document.querySelector('#main-menu').hidden`],
      ['[data-mm="map"]', `!document.querySelector('#mapv').hidden`],
      ['#mapv-back', `document.querySelector('#mapv').hidden`],
      ['#lang-btn', `!document.querySelector('#lang-menu').hidden`],
    ]) {
      const c = await center(sel);
      if (!c) { console.log('missing', sel); continue; }
      await tap(c[0], c[1]);
      console.log(sel, 'hit:', c[2], '->', await b.eval(check) ? 'worked' : 'NO EFFECT');
    }
    b.logs.filter(l => !/favicon/.test(l)).forEach(l => console.log('!', l));
  } finally { await b.close(); srv.close(); }
})();
