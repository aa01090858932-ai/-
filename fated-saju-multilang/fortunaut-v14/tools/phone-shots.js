// Phone-screen check on wide screens: screenshots of the main screens and a list of visible elements that spill outside the 430px column.
// node phone-shots.js <app dir> <out dir> <lang> <WxH>
const { serve, launch } = require('./cdp.js');
const path = require('path'), fs = require('fs');
(async () => {
  const [,, dir, out, lang = 'ko', sz = '1440x900'] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const [w, h] = sz.split('x').map(Number);
  const srv = await serve(dir, 8793), b = await launch({ port: 9362 });
  const E = s => b.eval(s), shot = n => b.shot(path.join(out, `ph-${lang}-${w}-${n}.png`));
  const birth = JSON.stringify({ name: 'Minji', y: 1995, m: 5, d: 15, lunar: false, leap: false, time: '14:30', gender: 'f', place: 'c:sel' });
  let fails = 0; const ok = (n, c, x = '') => { console.log((c ? 'ok   ' : 'FAIL ') + n + (x ? ' ' + x : '')); if (!c) fails++; };
  const spill = name => E(`(()=>{const W=innerWidth,L=(W-430)/2,R=L+430,bad=[];
    for(const el of document.querySelectorAll('body *')){const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||el.closest('[hidden]'))continue;
      const r=el.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>innerHeight)continue;
      if((r.left<L-1||r.right>R+1)&&!(el.id==='scene-img')){const p=el.parentElement&&el.parentElement.getBoundingClientRect();if(p&&(p.left<L-1||p.right>R+1)&&el.parentElement!==document.body)continue;
        bad.push((el.id?'#'+el.id:el.tagName.toLowerCase()+(el.className&&typeof el.className==='string'?'.'+el.className.trim().split(/\\s+/).join('.'):''))+' '+Math.round(r.left)+'..'+Math.round(r.right))}}
    return bad.slice(0,8)})()`).then(x => ok(`${name}: nothing outside the phone column`, !x.length, JSON.stringify(x)));
  try {
    await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
    await b.goto(`http://127.0.0.1:8793/index.html?lang=${lang}`, 600);
    await E(`localStorage.clear();localStorage.setItem('fn-intro','1');localStorage.setItem('fn-legal-seen','2026-12-04');localStorage.setItem('fn-birth',${JSON.stringify(birth)});1`);
    await b.goto(`http://127.0.0.1:8793/index.html?lang=${lang}`, 2500);
    const col = await E(`(()=>{const r=document.querySelector('.app').getBoundingClientRect();return {l:Math.round(r.left),w:Math.round(r.width)}})()`);
    ok('app column is phone width', col.w <= 430, JSON.stringify(col));
    await shot('1-home'); await spill('home');
    await b.click('[data-copen]'); await b.wait(800); await shot('2-country'); await spill('country');
    await E(`(document.querySelector('#klist [data-km="saju"]')||document.querySelector('#card')).click();1`); await b.wait(900);
    await E(`document.querySelector('#catgrid-flow [data-cat="money"]').click();1`); await b.wait(1400);
    await shot('3-result'); await spill('result');
    await E(`for(let i=0;i<5;i++){const f=document.getElementById('flow');if(f.hidden)break;(document.querySelector('#flow .back,#flow [data-back],#fback')||{click(){}}).click()}1`);
    await b.goto(`http://127.0.0.1:8793/index.html?lang=${lang}`, 2000);
    await E(`document.querySelector('.nav [data-nav="set"]').click();1`); await b.wait(700); await shot('4-settings'); await spill('settings');
    await E(`document.querySelector('#sv [data-tclose]').click();1`); await b.wait(300);
    await E(`document.querySelector('.nav [data-nav="pass"]').click();1`); await b.wait(700); await shot('5-passport'); await spill('passport');
    await E(`document.querySelector('#pv [data-tclose]').click();1`); await b.wait(300);
    await E(`document.querySelector('.nav [data-nav="map"]').click();1`); await b.wait(1200); await shot('6-map'); await spill('map');
    await b.goto(`http://127.0.0.1:8793/index.html?lang=${lang}`, 2000);
    await b.click('#menu-btn'); await b.wait(400); await shot('7-menu'); await spill('menu');
    const errs = b.logs.filter(l => /EXCEPTION|Error/.test(l));
    ok('no page errors', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
  } catch (e) { console.log('ERR ' + (e && e.stack || e)); fails++; }
  finally { await b.close(); srv.close(); }
  console.log(fails ? `--- ${fails} failed` : '--- all ok'); process.exit(fails ? 1 : 0);
})();
