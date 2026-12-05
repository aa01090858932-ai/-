// Screens at phone, tablet, laptop and desktop sizes. node desk-shots.js <app dir> <out dir> [lang] [sizes like 1280x800,375x812]
const { serve, launch } = require('./cdp.js');
const path = require('path'), fs = require('fs');
(async () => {
  const [,, dir, out, lang = 'ko', sizesArg = '1280x800,1920x1080,820x1180,375x812'] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const srv = await serve(dir, 8784);
  const b = await launch({ port: 9353 });
  const E = s => b.eval(s);
  try {
    for (const sz of sizesArg.split(',')) {
      const [w, h] = sz.split('x').map(Number), mobile = w < 768;
      await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
      const shot = n => b.shot(path.join(out, `d-${lang}-${w}-${n}.png`));
      await b.goto(`http://127.0.0.1:8784/index.html?lang=${lang}`, 900);
      await E(`localStorage.clear();localStorage.setItem('fn-intro','1');localStorage.setItem('fn-skipcheck','1');localStorage.setItem('fn-birth',JSON.stringify({name:'Test',y:1995,m:5,d:15,lunar:false,leap:false,time:'14:30',gender:'f',place:'c:sel'}));1`);
      await b.goto(`http://127.0.0.1:8784/index.html?lang=${lang}`, 3200);
      await shot('1-home');
      const m = await E(`(()=>{const cv=document.querySelector('#cv');const t=document.querySelector('.tcard');if(t)t.scrollIntoView({block:'start'});return {cvW:cv.getBoundingClientRect().width,overflowX:document.documentElement.scrollWidth>innerWidth,tcard:!!t}})()`);
      console.log(sz, 'home', JSON.stringify(m)); await b.wait(300);
      await shot('2-today');
      // keyboard → turns the carousel on desktop
      const before = await E(`document.querySelector('#cv-t').textContent`);
      await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 }); await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 }); await b.wait(500);
      console.log(sz, 'arrow key:', before, '→', await E(`document.querySelector('#cv-t').textContent`));
      // Japan's page and a method result
      await E(`(()=>{document.querySelector('#cv').scrollTop=0;let n=0;while(document.querySelector('#cv-t').textContent&&!document.querySelector('.ccard')){n++;if(n>2)break}})();1`);
      for (let k = 0; k < 12; k++) { const id = await E(`location.pathname+location.hash`); if (/jpn/i.test(id)) break; await b.click('[data-cstep="1"]'); await b.wait(250); }
      await b.click('[data-copen]'); await b.wait(700);
      await shot('3-country');
      await E(`(()=>{document.querySelector('#cv-back').click()})();1`); await b.wait(500); await E(`(()=>{const x=document.querySelector('.tc-row[data-xopen="thcolor"]');if(x)x.click()})();1`); await b.wait(1200);
            await shot('4-result');
      console.log(sz, 'result', JSON.stringify(await E(`(()=>{const k=document.querySelector('#kv'),r=k.getBoundingClientRect();return {open:!k.hidden,w:r.width,x:r.x}})()`)));
      await E(`(()=>{for(let i=0;i<4;i++){const k=document.querySelector('#kv');if(!k||k.hidden)break;document.querySelector('#kv-back').click()}})();1`); await b.wait(400);
      // passport, settings, search
      await E(`(()=>{const p=document.querySelector('.nav [data-nav="pass"]');if(p)p.click()})();1`); await b.wait(700); await shot('5-passport');
      await E(`(()=>{const p=document.querySelector('.nav [data-nav="set"]');if(p)p.click()})();1`); await b.wait(700); await shot('6-settings');
      await E(`(()=>{const c=document.querySelector('[data-tclose]:not([hidden])');document.querySelectorAll('[data-tclose]').forEach(x=>{if(x.offsetParent)x.click()})})();1`); await b.wait(400);
      await E(`(()=>{const i=document.querySelector('.search input');if(i){i.focus();i.value='love';i.dispatchEvent(new Event('input',{bubbles:true}))}})();1`); await b.wait(600); await shot('7-search');
    }
  } finally { await b.close(); srv.close(); }
})();
