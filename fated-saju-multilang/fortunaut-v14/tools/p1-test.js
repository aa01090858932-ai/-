// Checks for the audit P1 changes (F1 login hidden, F2 dead buttons hidden, F9 details on intro, F11 toast at top, F12 contact).
// node p1-test.js <app dir> <out dir> <lang> <WxH>
const { serve, launch } = require('./cdp.js');
const path = require('path'), fs = require('fs');
(async () => {
  const [,, dir, out, lang = 'ko', sz = '375x812'] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const srv = await serve(dir, 8798), b = await launch({ port: 9368 });
  const E = s => b.eval(s), [w, h] = sz.split('x').map(Number);
  const shot = n => b.shot(path.join(out, `p1-${lang}-${w}-${n}.png`));
  let fails = 0; const ok = (name, cond, extra = '') => { console.log((cond ? 'ok   ' : 'FAIL ') + name + (extra ? ' ' + extra : '')); if (!cond) fails++; };
  const birth = JSON.stringify({ name: 'Minji', y: 1995, m: 5, d: 15, lunar: false, leap: false, time: '14:30', gender: 'f', place: 'c:sel' });
  try {
    await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
    await b.goto(`http://127.0.0.1:8798/index.html?lang=${lang}`, 600);
    await E(`localStorage.clear();localStorage.setItem('fn-intro','1');localStorage.setItem('fn-birth',${JSON.stringify(birth)});1`);
    await b.goto(`http://127.0.0.1:8798/index.html?lang=${lang}`, 3000);
    // F1 menu
    await b.click('#menu-btn'); await b.wait(300);
    ok('menu: account line on top, no separate login item (2026-12-05)', await E(`!document.querySelector('[data-mm="login"]')&&!!document.querySelector('#main-menu [data-mm="acct"]')`));
    await b.click('#menu-btn'); await b.wait(200);
    // settings
    await E(`document.querySelector('.nav [data-nav="set"]').click();1`); await b.wait(600);
    const st = await E(`(()=>{const s=document.getElementById('sv-body');return {txt:s.innerText,sau:!!s.querySelector('[data-sau]'),mkt:!!s.querySelector('[data-smkt]'),exp:!!s.querySelector('[data-sexp]'),imp:!!s.querySelector('[data-simp]'),inst:!!s.querySelector('[data-sinstall]'),skip:!!s.querySelector('[data-sskip]'),h:s.scrollHeight}})()`);
    ok('MY: profile card with login (2026-12-05 replaces F1)', st.sau);
    ok('F1 no news setting in MY (lives in account management)', !st.mkt && !/소식 받기|News/.test(st.txt));
    ok('backup and restore on every build (2026-12-05 replaces F2)', st.exp && st.imp);
    ok('F2 no add-to-home in MY (moved to menu, hosted only)', !st.inst);
    ok('F9 no skip-check setting', !st.skip);
    ok('F12 no contact placeholder', !/\[문의 이메일|Contact email\]/.test(st.txt));
    console.log('     settings height', st.h);
    await shot('1-settings');
    await E(`document.querySelector('#sv [data-tclose]').click();1`); await b.wait(300);
    // China → Bazi intro with saved details
    await b.click('[data-cstep="1"]'); await b.wait(500);
    await b.click('[data-copen]'); await b.wait(700);
    await E(`document.querySelector('[data-wm="bazi"]').click();1`); await b.wait(700);
    const intro = await E(`(()=>{const k=document.querySelector('#kv-body .kme');return k?k.innerText.replace(/\\s+/g,' '):null})()`);
    ok('F9 intro shows saved details', !!intro && /1995\.05\.15/.test(intro), JSON.stringify(intro));
    await shot('2-intro');
    await E(`document.querySelector('#kv-body [data-kstart]').click();1`); await b.wait(900);
    const res = await E(`(()=>({ck:!!document.querySelector('#kv-body .ck'),res:/乙亥|丙/.test(document.getElementById('kv-body').innerText)}))()`);
    ok('F9 start goes straight to result', !res.ck && res.res, JSON.stringify(res));
    await b.wait(400);
    const toast = await E(`(()=>{const t=document.getElementById('toast');const r=t.getBoundingClientRect();return {top:Math.round(r.top),txt:t.textContent}})()`);
    ok('F11 toast near top while a method is open', toast.top < 200, JSON.stringify(toast));
    await shot('3-result');
    await b.wait(2600);
    await E(`document.getElementById('kv-back').click();1`); await b.wait(500);
    ok('F9 back from result returns to intro', await E(`!!document.querySelector('#kv-body [data-kstart]')`));
    await E(`document.querySelector('#kv-body .kme [data-kedit]').click();1`); await b.wait(600);
    ok('F9 edit opens the form', await E(`!!document.querySelector('#kv-body input, #kv-body select')`));
    await E(`for(let i=0;i<4;i++){const k=document.getElementById('kv');if(k.hidden)break;document.getElementById('kv-back').click()}document.getElementById('cv-back').click();1`); await b.wait(500);
    // Birth without time → tip on a time method (ziwei)
    await E(`localStorage.setItem('fn-birth',${JSON.stringify(JSON.stringify({ name: 'Minji', y: 1995, m: 5, d: 15, lunar: false, leap: false, time: '', gender: 'f', place: 'c:sel' }))});1`);
    await b.goto(`http://127.0.0.1:8798/index.html?lang=${lang}`, 2500);
    await b.click('[data-cstep="1"]'); await b.wait(500);
    await b.click('[data-copen]'); await b.wait(700);
    await E(`document.querySelector('[data-wm="ziwei"]').click();1`); await b.wait(700);
    ok('F9 time tip when birth time missing', await E(`!!document.querySelector('#kv-body .kme.warn small')`));
    await E(`for(let i=0;i<4;i++){const k=document.getElementById('kv');if(k.hidden)break;document.getElementById('kv-back').click()}document.getElementById('cv-back').click();1`); await b.wait(400);
    // Korea saju (F8, 2026-12-06): method intro shows the saved details; start goes straight to the result, topics are tabs there
    await E(`localStorage.setItem('fn-birth',${JSON.stringify(birth)});1`);
    await b.goto(`http://127.0.0.1:8798/index.html?lang=${lang}`, 2500);
    await b.click('[data-copen]'); await b.wait(700);
    await E(`(document.querySelector('#klist [data-km="saju"]')||document.querySelector('#card')).click();1`); await b.wait(900);
    const s0 = await E(`(()=>{const k=document.querySelector('#kv-body .kme');return {me:k?k.innerText.replace(/\\s+/g,' '):null,kv:!document.getElementById('kv').hidden}})()`);
    ok('F9 saju intro shows saved details', s0.kv && !!s0.me, JSON.stringify(s0));
    await shot('4-saju0');
    await E(`document.querySelector('#kv-body [data-kstart]').click();1`); await b.wait(1200);
    await E(`document.querySelector('[data-rcat="money"]').click();1`); await b.wait(600);
    ok('F9 saju start goes straight to result, money tab works', await E(`!document.querySelector('.fn-cf .ck')&&document.getElementById('flow').dataset.step==='5'&&document.querySelector('.rcat.on').dataset.rcat==='money'`));
    await shot('5-saju-res');
    const errs = b.logs.filter(l => /EXCEPTION|Error/.test(l));
    ok('no page errors', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
    console.log(fails ? `--- ${fails} FAIL` : '--- all ok');
  } finally { await b.close(); srv.close(); }
})();
