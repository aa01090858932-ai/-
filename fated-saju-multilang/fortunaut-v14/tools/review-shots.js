// Review tour of finished screens: menu, search, glossary, map, Myanmar page, Mahabote, saju start, a legal page.
// node review-shots.js <app dir> <out dir> <lang> <WxH>
const { serve, launch } = require('./cdp.js');
const path = require('path'), fs = require('fs');
(async () => {
  const [,, dir, out, lang = 'ko', sz = '1440x900'] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const srv = await serve(dir, 8788), b = await launch({ port: 9357 });
  const E = s => b.eval(s), [w, h] = sz.split('x').map(Number);
  const shot = n => b.shot(path.join(out, `r-${lang}-${w}-${n}.png`));
  const info = async (n, js) => console.log(n, JSON.stringify(await E(js)));
  try {
    await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
    await b.goto(`http://127.0.0.1:8788/index.html?lang=${lang}`, 900);
    await E(`localStorage.clear();localStorage.setItem('fn-intro','1');localStorage.setItem('fn-skipcheck','1');localStorage.setItem('fn-birth',JSON.stringify({name:'Test',y:1995,m:5,d:15,lunar:false,leap:false,time:'14:30',gender:'f',place:'c:sel'}));1`);
    await b.goto(`http://127.0.0.1:8788/index.html?lang=${lang}`, 3200);
    await b.click('#menu-btn'); await b.wait(400); await shot('1-menu');
    await info('menu', `(()=>{const m=document.querySelector('.main-menu');const r=m.getBoundingClientRect();return {w:r.width,h:r.height,right:innerWidth-r.right,items:[...m.querySelectorAll(':scope>button')].map(x=>x.textContent.trim()).slice(0,12)}})()`);
    await b.click('#menu-btn'); await b.wait(200);
    for (const q of ['mahabote', lang === 'ko' ? '궁합' : 'love', lang === 'ko' ? '오늘' : 'today']) {
      await E(`(()=>{const i=document.querySelector('.search input');i.focus();i.value=${JSON.stringify(q)};i.dispatchEvent(new Event('input',{bubbles:true}))})();1`); await b.wait(500);
      await info('search ' + q, `[...document.querySelectorAll('.results .sr-t, .results article, .results button')].slice(0,6).map(x=>x.textContent.trim().replace(/\\s+/g,' ').slice(0,60))`);
    }
    await shot('2-search');
    await E(`(()=>{const i=document.querySelector('.search input');i.value='';i.dispatchEvent(new Event('input',{bubbles:true}));i.blur()})();1`); await b.wait(300);
    await E(`(()=>{const x=document.querySelector('[data-close-search],.search-close,#search-x');if(x)x.click();document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))})();1`); await b.wait(300);
    // Myanmar page with Mahabote
    for (let k = 0; k < 10; k++) { const t = await E(`location.pathname`); if (/mmr/i.test(t)) break; await b.click('[data-cstep="1"]'); await b.wait(200); }
    await b.click('[data-copen]'); await b.wait(600); await shot('3-myanmar');
    await info('myanmar methods', `[...document.querySelectorAll('#cv-other .kcard')].map(x=>x.textContent.trim().replace(/\\s+/g,' ').slice(0,50)+(x.classList.contains('off')?' [off]':''))`);
    await E(`(()=>{const x=document.querySelector('[data-wm="mahabote"]');if(x)x.click()})();1`); await b.wait(900);
    await E(`(()=>{const s=document.querySelector('#kv-body [data-kstart]');if(s)s.click()})();1`); await b.wait(600);
    await E(`(()=>{const body=document.querySelector('#kv-body');const bs=[...body.querySelectorAll('button')].filter(x=>!x.disabled&&/결과|보기|See|Result|Show|Voir|Anzeigen|Показ|ok/i.test(x.textContent));const go=bs.pop();if(go)go.click()})();1`); await b.wait(1200);
    await shot('4-mahabote');
    await info('mahabote', `(()=>{const k=document.querySelector('#kv');return k.hidden?'closed':k.innerText.replace(/\\s+/g,' ').slice(0,400)})()`);
    await E(`(()=>{for(let i=0;i<4;i++){const k=document.querySelector('#kv');if(!k||k.hidden)break;document.querySelector('#kv-back').click()}})();1`); await b.wait(300);
    // map
    await E(`document.querySelector('.nav [data-nav="map"]').click();1`); await b.wait(900); await shot('5-map');
    // settings → privacy policy
    await E(`document.querySelector('.nav [data-nav="set"]').click();1`); await b.wait(700);
    await info('settings links', `[...document.querySelectorAll('#sv-body button, #sv-body a')].map(x=>x.textContent.trim()).filter(Boolean).slice(-12)`);
    await shot('6-settings');
  } finally { await b.close(); srv.close(); }
})();
