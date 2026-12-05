// Screens for the new features. node feat-shots.js <app dir> <out dir> <lang>
const { serve, launch } = require('./cdp.js');
const path = require('path'), fs = require('fs');
(async () => {
  const [,, dir, out, lang] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const srv = await serve(dir, 8781);
  const b = await launch({ port: 9350 });
  const E = s => b.eval(s), shot = n => b.shot(path.join(out, `f-${lang}-${n}.png`));
  try {
    await b.goto(`http://127.0.0.1:8781/index.html?lang=${lang}`, 1000);
    await E(`localStorage.clear();localStorage.setItem('fn-intro','1');1`);
    await b.goto(`http://127.0.0.1:8781/index.html?lang=${lang}`, 3000);
    await shot('1-home-nobirth');
    await E(`localStorage.setItem('fn-skipcheck','1');localStorage.setItem('fn-birth',JSON.stringify({name:'Test',y:1995,m:5,d:15,lunar:false,leap:false,time:'14:30',gender:'f',place:'c:sel'}));1`);
    await b.goto(`http://127.0.0.1:8781/index.html?lang=${lang}`, 3500);
    console.log('today card:', await E(`(document.querySelector('.tcard')||{innerText:'none'}).innerText.replace(/\\s+/g,' ').slice(0,500)`));
    await shot('2-home-birth');
    // share image from the today card
    await E(`navigator.canShare=()=>false;document.querySelector('[data-shimg="today"]').click();1`); await b.wait(2500);
    console.log('share overlay:', await E(`(()=>{const i=document.querySelector('.shimg img');return i?{w:i.naturalWidth,h:i.naturalHeight}:'none'})()`));
    await shot('3-share-today');
    await E(`(()=>{const x=document.querySelector('[data-shclose]');if(x)x.click()})()`); await b.wait(300);
    // a cross-country row opens that method
    await E(`document.querySelector('.tc-row[data-xopen="thcolor"]').click();1`); await b.wait(800);
    console.log('row opens:', await E(`({kv:!document.querySelector('#kv').hidden,title:document.querySelector('#kv-t').textContent})`));
    await E(`document.querySelector('#kv-back').click();1`); await b.wait(300);
    // passport visit log
    await E(`document.querySelector('.nav [data-nav="pass"]').click();1`); await b.wait(600);
    console.log('visit log:', await E(`(document.querySelector('.vlog')||{innerText:'none'}).innerText.replace(/\\s+/g,' ')`));
    await shot('4-passport');
    // saju result: cross cards + share image button
    await b.goto(`http://127.0.0.1:8781/index.html?lang=${lang}`, 3000);
    await E(`document.querySelector('.tcard [data-tgo="more"]').click();1`); await b.wait(1200);
    console.log('result:', await E(`({xc:[...document.querySelectorAll('.xc b')].map(x=>x.textContent),img:!!document.querySelector('#rpage [data-shimg="saju"]')})`));
    await E(`(()=>{const s=document.querySelector('.step.result');const x=document.querySelector('.xcards');s.scrollTop=x.getBoundingClientRect().top+s.scrollTop-300})()`); await b.wait(300);
    await shot('5-result-cross');
    await E(`navigator.canShare=()=>false;document.querySelector('#rpage [data-shimg="saju"]').click();1`); await b.wait(2500);
    await shot('6-share-saju');
    b.logs.filter(l => !/favicon/.test(l)).forEach(l => console.log('!', l.slice(0, 300)));
  } finally { await b.close(); srv.close(); }
})();
