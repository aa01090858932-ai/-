// Real touch: open ☰, tap the home card outside the menu; the menu should close and the card should NOT open.
const { serve, launch } = require('./cdp.js');
(async () => {
  const dir = process.argv[2];
  const srv = await serve(dir, 8777);
  const b = await launch({ port: 9344 });
  await b.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  const tap = async (x, y) => { await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await b.wait(500); };
  const c = sel => b.eval(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);
  try {
    await b.goto('http://127.0.0.1:8777/index.html?lang=ko', 3000);
    const [mx, my] = await c('#menu-btn'); await tap(mx, my);
    console.log('menu open after tap:', await b.eval(`!document.querySelector('#main-menu').hidden`));
    await tap(60, 700);
    console.log('after outside tap:', await b.eval(`({menu:!document.querySelector('#main-menu').hidden,jeomjip:document.querySelector('#cv-t').textContent,flow:!document.querySelector('#flow').hidden})`));
    await tap(60, 700);
    console.log('second tap opens card:', await b.eval(`document.querySelector('#cv-t').textContent`));
  } finally { await b.close(); srv.close(); }
})();
