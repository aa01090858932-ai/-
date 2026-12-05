// China photo check: home card and country page. node china-shots.js <app dir> <out dir> <lang> <WxH,...>
const { serve, launch } = require('./cdp.js');
const path = require('path'), fs = require('fs');
(async () => {
  const [,, dir, out, lang = 'ko', sizes = '375x812,1440x900'] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const srv = await serve(dir, 8794), b = await launch({ port: 9363 });
  try {
    for (const sz of sizes.split(',')) {
      const [w, h] = sz.split('x').map(Number);
      await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
      await b.goto(`http://127.0.0.1:8794/index.html?lang=${lang}`, 800);
      await b.eval(`localStorage.clear();localStorage.setItem('fn-intro','1');localStorage.setItem('fn-skipcheck','1');1`);
      await b.goto(`http://127.0.0.1:8794/index.html?lang=${lang}`, 2500);
      await b.click('[data-cstep="1"]'); await b.wait(700);
      const card = await b.eval(`(()=>{const c=document.querySelector('.ccard'),i=c.querySelector('.ccard-bg');return {t:document.querySelector('#cv-t').textContent,cls:c.className,img:i?i.getAttribute('src'):null,loaded:i?i.complete&&i.naturalWidth>0:false}})()`);
      console.log(sz, 'card', JSON.stringify(card));
      await b.shot(path.join(out, `cn-${lang}-${w}-1-card.png`));
      await b.click('[data-copen]'); await b.wait(800);
      const page = await b.eval(`(()=>{const f=document.querySelector('.cv-portrait img');return {face:f?f.getAttribute('src'):null,loaded:f?f.complete&&f.naturalWidth>0:false,h3:(document.querySelector('.cv-hero h3')||{}).textContent}})()`);
      console.log(sz, 'page', JSON.stringify(page), 'errors', JSON.stringify(b.logs.filter(l => /EXCEPTION|Error/.test(l)).slice(0, 3)));
      await b.shot(path.join(out, `cn-${lang}-${w}-2-page.png`));
    }
  } finally { await b.close(); srv.close(); }
})();
