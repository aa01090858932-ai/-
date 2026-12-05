// Checks for B1-B3: new terms/policy render, the one-time change notice, the result-screen note.
// node legal-test.js <app dir> <out dir> <lang> <WxH>
const { serve, launch } = require('./cdp.js');
const path = require('path'), fs = require('fs');
(async () => {
  const [,, dir, out, lang = 'ko', sz = '375x812'] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const srv = await serve(dir, 8801), b = await launch({ port: 9371 });
  const E = s => b.eval(s), [w, h] = sz.split('x').map(Number);
  const shot = n => b.shot(path.join(out, `lg-${lang}-${w}-${n}.png`));
  let fails = 0; const ok = (name, cond, extra = '') => { console.log((cond ? 'ok   ' : 'FAIL ') + name + (extra ? ' ' + extra : '')); if (!cond) fails++; };
  try {
    await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
    // first-time visitor: no notice
    await b.goto(`http://127.0.0.1:8801/index.html?lang=${lang}`, 600);
    await E(`localStorage.clear();1`);
    await b.goto(`http://127.0.0.1:8801/index.html?lang=${lang}`, 2600);
    ok('first visit: no change notice', await E(`!document.querySelector('.lgbar')`));
    ok('first visit: current version recorded', await E(`localStorage.getItem('fn-legal-seen')==='2026-12-04'`));
    // returning visitor from an older version: notice once
    await E(`localStorage.setItem('fn-intro','1');localStorage.setItem('fn-legal-seen','2026-12-01');1`);
    await b.goto(`http://127.0.0.1:8801/index.html?lang=${lang}`, 2800);
    const bar = await E(`(()=>{const x=document.querySelector('.lgbar');return x?x.innerText.replace(/\\s+/g,' '):null})()`);
    ok('returning visitor sees the notice', !!bar, JSON.stringify(bar));
    await shot('1-notice');
    await E(`document.querySelector('.lgbar [data-lgv]').click();1`); await b.wait(700);
    const doc = await E(`(()=>{const a=document.querySelector('#auth');return {open:!a.hidden,h3:[...a.querySelectorAll('.lg h3')].map(x=>x.textContent).slice(0,30)}})()`);
    ok('view opens the policy', doc.open && doc.h3.length >= 15, JSON.stringify(doc.h3.slice(0, 4)));
    ok('policy has the new sections', doc.h3.some(x => /4-1/.test(x)) && doc.h3.some(x => /8-1/.test(x)), JSON.stringify(doc.h3.filter(x => /-1/.test(x))));
    await shot('2-policy');
    await E(`document.querySelector('#auth [data-goback]').click();1`); await b.wait(500);
    ok('back closes the document', await E(`document.querySelector('#auth').hidden`));
    await b.goto(`http://127.0.0.1:8801/index.html?lang=${lang}`, 2800);
    ok('notice shown only once', await E(`!document.querySelector('.lgbar')`));
    // terms from settings
    await E(`document.querySelector('.nav [data-nav="set"]').click();1`); await b.wait(600);
    await E(`document.querySelector('#sv-body [data-sdoc="terms"]').click();1`); await b.wait(700);
    const terms = await E(`[...document.querySelectorAll('#auth .lg h3')].map(x=>x.textContent)`);
    ok('terms show 16 articles + addendum', terms.length >= 17, String(terms.length));
    const txt = await E(`document.querySelector('#auth .lg').innerText`);
    ok('terms say sign-in is not open yet', /아직 열려 있지 않습니다|not open yet/.test(txt));
    ok('no ${ left in text', !/\$\{/.test(txt));
    await shot('3-terms');
    await E(`document.querySelector('#auth [data-goback]').click();1`); await b.wait(400);
    await E(`document.querySelector('#sv [data-tclose]').click();1`); await b.wait(300);
    // result note
    await b.click('[data-cstep="1"]'); await b.wait(500); await b.click('[data-copen]'); await b.wait(700);
    await E(`document.querySelector('[data-wm="huangli"]').click();1`); await b.wait(700);
    await E(`document.querySelector('#kv-body [data-kstart]').click();1`); await b.wait(900);
    const note = await E(`(()=>{const x=document.querySelector('#kv-body .kdisc');return x?x.textContent:null})()`);
    ok('result shows the entertainment note', !!note, JSON.stringify(note));
    const errs = b.logs.filter(l => /EXCEPTION|Error/.test(l));
    ok('no page errors', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
    console.log(fails ? `--- ${fails} FAIL` : '--- all ok');
  } finally { await b.close(); srv.close(); }
})();
