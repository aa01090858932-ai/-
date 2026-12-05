// Screenshot the header language menu open (light + dark, 375px). node langmenu-shots.js <app dir> <out dir>
const { serve, launch } = require('./cdp.js');
const path = require('path'), fs = require('fs');
(async () => {
  const [,, dir, out] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const srv = await serve(dir, 8783);
  for (const dark of [false, true]) {
    const b = await launch({ port: dark ? 9352 : 9351, dark });
    try {
      await b.goto('http://127.0.0.1:8783/index.html?lang=ko', 1000);
      await b.eval(`localStorage.setItem('fn-intro','1');1`);
      await b.goto('http://127.0.0.1:8783/index.html?lang=ko', 3000);
      await b.eval(`document.querySelector('#lang-btn').click();1`); await b.wait(400);
      console.log(dark ? 'dark' : 'light', await b.eval(`(()=>{const m=document.querySelector('#lang-menu'),r=m.getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height),sh:m.scrollHeight,items:[...m.querySelectorAll('button')].map(x=>Math.round(x.getBoundingClientRect().height)).join(',')}})()`));
      await b.shot(path.join(out, `langmenu-${dark ? 'dark' : 'light'}.png`));
      await b.eval(`document.querySelector('#lang-menu').scrollTop=999;1`); await b.wait(200);
      await b.shot(path.join(out, `langmenu-${dark ? 'dark' : 'light'}-bottom.png`));
    } finally { await b.close(); }
  }
  srv.close();
})();
