// Checks for the audit P2 changes (F4 menu, F5 report cards, F6 map/passport progress, F7 share row, F10 intro title, F13 language select, F14 soon line).
// node p2-test.js <app dir> <out dir> <lang> <WxH>
const { serve, launch } = require('./cdp.js');
const path = require('path'), fs = require('fs');
(async () => {
  const [,, dir, out, lang = 'ko', sz = '375x812'] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const srv = await serve(dir, 8799), b = await launch({ port: 9369 });
  const E = s => b.eval(s), [w, h] = sz.split('x').map(Number);
  const shot = n => b.shot(path.join(out, `p2-${lang}-${w}-${n}.png`));
  let fails = 0; const ok = (name, cond, extra = '') => { console.log((cond ? 'ok   ' : 'FAIL ') + name + (extra ? ' ' + extra : '')); if (!cond) fails++; };
  const birth = JSON.stringify({ name: 'Minji', y: 1995, m: 5, d: 15, lunar: false, leap: false, time: '14:30', gender: 'f', place: 'c:sel' });
  const closeAll = `for(let i=0;i<4;i++){const k=document.getElementById('kv');if(k.hidden)break;document.getElementById('kv-back').click()}1`;
  try {
    await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
    await b.goto(`http://127.0.0.1:8799/index.html?lang=${lang}`, 600);
    await E(`localStorage.clear();localStorage.setItem('fn-intro','1');localStorage.setItem('fn-birth',${JSON.stringify(birth)});1`);
    await b.goto(`http://127.0.0.1:8799/index.html?lang=${lang}`, 3000);
    await b.click('#menu-btn'); await b.wait(300);
    const mm = await E(`[...document.querySelectorAll('.main-menu>button')].filter(x=>x.offsetParent).map(x=>x.dataset.mm)`);
    ok('F4 menu has no bottom-tab duplicates', !mm.some(x => ['home', 'map', 'pass', 'set'].includes(x)), JSON.stringify(mm));
    await shot('1-menu');
    await b.click('#menu-btn'); await b.wait(200);
    // China page: methods, then soon line, then the report card
    await b.goC('CHN'); await b.wait(300); await b.click('[data-copen]'); await b.wait(700);
    const cn = await E(`(()=>{const o=document.getElementById('cv-other'),hero=document.getElementById('cv-hero');const kids=[...o.children].map(x=>x.className||x.tagName);return {heroCard:!!hero.querySelector('[data-rpcard]'),kids,off:o.querySelectorAll('.klist .kcard.off').length,soon:(o.querySelector('.ksoon')||{}).textContent||''}})()`);
    ok('F5 report card not at top of country page', !cn.heroCard);
    ok('F5 report card after the methods', cn.kids[cn.kids.length - 1] === 'cv-rpb', JSON.stringify(cn.kids));
    ok('F14 no locked method cards, one soon line', cn.off === 0 && cn.soon.length > 0, JSON.stringify(cn));
    await E(`document.querySelector('[data-wm="bazi"]').click();1`); await b.wait(700);
    ok('F10 intro header title hidden visually', await E(`document.getElementById('kv-t').classList.contains('vh')`));
    await E(`document.querySelector('#kv-body [data-kstart]').click();1`); await b.wait(900);
    ok('F10 result header title visible', await E(`!document.getElementById('kv-t').classList.contains('vh')`));
    await E(closeAll); await b.wait(300);
    // Korea jeomjip
    await E(`document.getElementById('cv-back').click();1`); await b.wait(300);
    await b.goC('KOR'); await b.wait(300); await b.click('[data-copen]'); await b.wait(700);
    const kr = await E(`(()=>({off:document.querySelectorAll('#klist .kcard.off').length,soon:(document.querySelector('#jj-more .ksoon')||{}).textContent||'',rp:!!document.querySelector('#jj-more [data-rpcard]'),heroRp:!!document.querySelector('#cv-hero [data-rpcard]')}))()`);
    ok('F14 Korea: no locked cards, soon line, report at bottom', kr.off === 0 && kr.soon && kr.rp && !kr.heroRp, JSON.stringify(kr));
    await E(`window.scrollTo(0,0);document.getElementById('cv').scrollTop=99999;1`); await b.wait(300); await shot('2-korea-bottom');
    await E(`document.getElementById('cv-back').click();1`); await b.wait(300);
    // passport
    await E(`document.querySelector('.nav [data-nav="pass"]').click();1`); await b.wait(700);
    const pp = await E(`(()=>{const p=document.getElementById('pv-body');return {n:p.querySelectorAll('.pst-n').length,rp:p.querySelectorAll('.prp-all [data-rpopen]').length,loose:p.querySelectorAll('[data-rpopen]').length-p.querySelectorAll('.prp-all [data-rpopen]').length,folded:!!p.querySelector('.prp-all')&&!p.querySelector('.prp-all').open,h:p.scrollHeight}})()`);
    ok('F6 passport shows per-country progress', pp.n >= 9, JSON.stringify(pp));
    ok('F5 passport keeps all 10 reports in one folded section', pp.rp === 10 && pp.loose === 0 && pp.folded, JSON.stringify(pp));
    await shot('3-passport');
    await E(`document.querySelector('#pv [data-tclose]').click();1`); await b.wait(300);
    // map
    await E(`document.querySelector('.nav [data-nav="map"]').click();1`); await b.wait(800);
    ok('F6 map hides duplicate progress cards', await E(`getComputedStyle(document.getElementById('cprog')).display==='none'&&getComputedStyle(document.getElementById('kprog')).display==='none'`));
    await E(`document.getElementById('mapv-back').click();1`); await b.wait(300);
    // settings language select
    await E(`document.querySelector('.nav [data-nav="set"]').click();1`); await b.wait(600);
    const sel = await E(`(()=>{const s=document.querySelector('#sv-body [data-slangsel]');return s?{n:s.options.length,v:s.value}:null})()`);
    ok('F13 language select present', !!sel && sel.n >= 14, JSON.stringify(sel));
    await E(`(()=>{const s=document.querySelector('#sv-body [data-slangsel]');s.value='en';s.dispatchEvent(new Event('change',{bubbles:true}))})();1`); await b.wait(700);
    ok('F13 select switches language', await E(`document.documentElement.lang.startsWith('en')`));
    console.log('     settings height', await E(`document.getElementById('sv-body').scrollHeight`));
    await shot('4-settings');
    // share sheet buttons: MY tab → Share → country fortunes
    await E(`document.querySelector('#sv-body [data-sshare]').click();1`); await b.wait(400);
    ok('F7 one share sheet: link, invite, country fortunes, reports', await E(`[...document.querySelectorAll('.shs-w [data-hub]')].map(x=>x.dataset.hub).join()`) === 'link,inv,c,r');
    await E(`(()=>{const s=document.querySelector('.shs-w [data-hub="c"]');if(s)s.click()})();1`); await b.wait(500);
    await E(`(()=>{const i=document.querySelector('.shs-w button.shs-i');if(i)i.click()})();1`); await b.wait(300);
    const sh = await E(`[...document.querySelectorAll('.shs-row [data-sht]')].map(x=>x.dataset.sht)`);
    ok('F7 share row has no copy-only duplicates here', sh.length > 0 && !sh.includes('ins') && !sh.includes('kakao') && !sh.includes('fb'), JSON.stringify(sh));
    await shot('5-share');
    const errs = b.logs.filter(l => /EXCEPTION|Error/.test(l));
    ok('no page errors', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
    console.log(fails ? `--- ${fails} FAIL` : '--- all ok');
  } finally { await b.close(); srv.close(); }
})();
