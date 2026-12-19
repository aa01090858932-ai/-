// R7 (2026-12-05; banner wording updated 2026-12-19): 2027 New Year passport tour — home banner (1 Dec 2026 – 20 Apr 2027), the tour page,
// per-country dates (Lunar New Year: Korea 7 Feb, China/Taiwan/Vietnam 6 Feb), links, and the 12-month strip in the Korean New Year fortune.
// The page clock is faked per scenario (Page.addScriptToEvaluateOnNewDocument), so the test does not depend on today's date.
// node r7-test.js <app dir> <out dir> [lang] [WxH]
const { serve, launch } = require('./cdp.js');
const path = require('path'), fs = require('fs');
(async () => {
  const [,, dir, out, , sz = '375x812'] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const [w, h] = sz.split('x').map(Number);
  const srv = await serve(dir, 8802), b = await launch({ port: 9372 });
  const E = s => b.eval(s), shot = n => b.shot(path.join(out, `r7-${w}-${n}.png`));
  let fails = 0; const ok = (n, c, x = '') => { console.log((c ? 'ok   ' : 'FAIL ') + n + (x ? ' ' + x : '')); if (!c) fails++; };
  const birth = (o = {}) => ({ name: 'Minji', y: 1995, m: 5, d: 15, lunar: false, leap: false, time: '14:30', place: 'c:sel', gender: 'f', ...o });
  let clock = null;
  const setDay = async (y, m, d) => { // page sees local noon of that date; the real clock keeps ticking from there
    if (clock) await b.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: clock });
    const r = await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `(()=>{const D=Date,T=new D(${y},${m - 1},${d},12,0,0).getTime(),off=T-D.now();class F extends D{constructor(...a){a.length?super(...a):super(D.now()+off)}static now(){return D.now()+off}}window.Date=F})()` });
    clock = r.identifier;
  };
  const seed = async (lang, b0) => {
    const url = `http://127.0.0.1:8802/index.html?lang=${lang}`;
    await b.goto(url, 500);
    await E(`localStorage.clear();localStorage.setItem('fn-intro','1');localStorage.setItem('fn-legal-seen','2026-12-04');${b0 ? `localStorage.setItem('fn-birth',${JSON.stringify(JSON.stringify(b0))});` : ''}1`);
    await b.goto(url, 2400);
  };
  const banner = () => E(`(()=>{const n=document.querySelector('.nyb');return n?{t:(n.querySelector('.nyb-t')||{}).textContent,s:(n.querySelector('.nyb-s')||{}).textContent,d:(n.querySelector('.nyb-d')||{}).textContent}:null})()`);
  const page = () => E(`(()=>{const x=document.getElementById('nyx');return {open:!x.hidden,stops:[...x.querySelectorAll('.ny-stop')].map(s=>({k:s.dataset.nys,st:s.className.replace('ny-stop ',''),chip:(s.querySelector('h2 em')||{}).textContent})),
    rows:[...x.querySelectorAll('.ny-row')].map(r=>({c:r.dataset.nyr,date:(r.querySelector('.ny-rh span')||{}).textContent,go:(r.querySelector('[data-nyopen]')||{}).dataset?.nyopen||'',nyc:!!r.querySelector('[data-nyc]'),done:!!r.querySelector('.ny-go.done')})),
    note:(x.querySelector('.ny-note')||{}).textContent||'',title:document.getElementById('nyx-t').textContent}})()`);
  const closeAll = () => E(`(()=>{const n=document.getElementById('nyx');if(!n.hidden)document.getElementById('nyx-back').click();for(let i=0;i<5;i++){const k=document.getElementById('kv');if(k.hidden)break;document.getElementById('kv-back').click()}const c=document.getElementById('cv');if(c&&!c.hidden&&document.getElementById('cv-back'))document.getElementById('cv-back').click();return 1})()`);
  try {
    await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });

    // 1. 5 Dec 2026, Korean, no birth: banner counts down to 1 January
    await setDay(2026, 12, 5); await seed('ko');
    let bn = await banner();
    ok('banner shown in December (ko)', bn && bn.t === '아시아 새해 운세 여행', JSON.stringify(bn));
    ok('banner: next is New Year’s Day, D-27', bn && /^1월 1일 양력 새해부터 나라별 새해 운세/.test(bn.s) && bn.d === 'D-27', JSON.stringify(bn));
    await E(`document.querySelector('.nyb').scrollIntoView({block:'center'});1`); await b.wait(300); await shot('1-banner');
    await E(`document.querySelector('.nyb').click();1`); await b.wait(600);
    let p = await page();
    ok('banner opens the tour page', p.open && p.title === '아시아 새해 운세 여행', JSON.stringify({ open: p.open, title: p.title }));
    ok('three stops: solar D-27, lunar D-63, water D-129', p.stops.map(s => s.k + ':' + s.chip).join(',') === 'solar:D-27,lunar:D-63,water:D-129', JSON.stringify(p.stops));
    ok('ten countries, one row each', p.rows.length === 10 && new Set(p.rows.map(r => r.c)).size === 10, p.rows.map(r => r.c).join(','));
    const R = Object.fromEntries(p.rows.map(r => [r.c, r]));
    ok('Lunar New Year: Korea 2월 7일, China/Taiwan/Vietnam 2월 6일', R.KOR.date === '2월 7일' && ['CHN', 'TWN', 'VNM'].every(c => R[c].date === '2월 6일'), JSON.stringify(['KOR', 'CHN', 'TWN', 'VNM'].map(c => R[c].date)));
    ok('fortune links: JPN omikuji, KOR ny, CHN qiuqian, TWN taisui, VNM xinxam, IND panchang', R.JPN.go === 'omikuji' && R.KOR.go === 'ny' && R.CHN.go === 'qiuqian' && R.TWN.go === 'taisui' && R.VNM.go === 'xinxam' && R.IND.go === 'panchang', JSON.stringify(p.rows.map(r => r.c + ':' + r.go)));
    ok('PHL, THA, MMR, BGD link to the country page', ['PHL', 'THA', 'MMR', 'BGD'].every(c => R[c].nyc && !R[c].go), '');
    ok('Myanmar date says mid-April, not a day', R.MMR.date === '4월 중순', R.MMR.date);
    ok('time-zone note explains 7 vs 6 Feb', /2월 7일/.test(p.note) && /2월 6일/.test(p.note), p.note);
    await shot('2-page-top');
    await E(`document.querySelector('#nyx [data-nys="lunar"]').scrollIntoView();1`); await b.wait(300); await shot('3-page-lunar');
    // a fortune link opens that fortune; Esc closes the page
    await E(`document.querySelector('#nyx [data-nyr="CHN"] [data-nyopen]').click();1`); await b.wait(900);
    const k1 = await E(`(()=>({ny:!document.getElementById('nyx').hidden,kv:!document.getElementById('kv').hidden,start:!!document.querySelector('#kv-body [data-kstart]')}))()`);
    ok('China link opens the Guanyin lots fortune (page closes)', !k1.ny && k1.kv && k1.start, JSON.stringify(k1));
    await closeAll(); await b.wait(400);
    await E(`document.querySelector('.nyb').click();1`); await b.wait(400);
    await E(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));1`); await b.wait(200);
    ok('Esc closes the tour page', await E(`document.getElementById('nyx').hidden`));
    // a country link opens the country page
    await E(`document.querySelector('.nyb').click();1`); await b.wait(400);
    await E(`document.querySelector('#nyx [data-nyr="THA"] [data-nyc]').click();1`); await b.wait(800);
    const cp = await E(`(()=>({ny:!document.getElementById('nyx').hidden,cv:!document.getElementById('cv').hidden,t:document.getElementById('cv-t').textContent}))()`);
    ok('Thailand link opens the Thailand page', !cp.ny && cp.cv && cp.t === '태국', JSON.stringify(cp));
    await closeAll(); await b.wait(400);

    // 2. other languages on the same day
    await seed('en');
    bn = await banner();
    ok('en banner', bn && bn.t === 'Asian New Year fortune trip' && /^Country by country, starting with New Year’s Day · January 1/.test(bn.s) && bn.d === 'D-27', JSON.stringify(bn));
    await seed('de');
    bn = await banner();
    ok('de banner translated', bn && bn.t === 'Neujahrsreise durch Asien' && /Neujahrstag · 1\. Januar/.test(bn.s), JSON.stringify(bn));
    await E(`document.querySelector('.nyb').click();1`); await b.wait(500);
    p = await page();
    ok('de page: Lunar New Year stop translated, note translated', p.stops[1] && /Februar/.test(p.note) && p.rows.length === 10, p.note.slice(0, 80));
    await closeAll();
    await seed('my');
    bn = await banner();
    ok('my banner', bn && bn.t === 'အာရှ နှစ်သစ် ဗေဒင်ခရီး', JSON.stringify(bn));

    // 3. 6 Feb 2027: China is in its new year, Korea's is tomorrow
    await setDay(2027, 2, 6);
    await seed('ko');
    bn = await banner();
    ok('6 Feb (ko): next is Korea’s Lunar New Year on 2월 7일, D-1', bn && /^2월 7일 음력 설부터/.test(bn.s) && bn.d === 'D-1', JSON.stringify(bn));
    await E(`document.querySelector('.nyb').click();1`); await b.wait(500);
    p = await page();
    ok('6 Feb page: solar passed, lunar now, water ahead', p.stops.map(s => s.st).join(',') === 'past,now,next' && p.stops[0].chip === '지났어요' && p.stops[1].chip === '지금 새해', JSON.stringify(p.stops));
    await shot('4-page-feb6');
    await closeAll();
    await seed('zh');
    bn = await banner();
    ok('6 Feb (zh): China’s new year is now', bn && /^现在：农历新年 · 2月6日/.test(bn.s) && bn.d === '正在过年', JSON.stringify(bn));

    // 4. after the season: no banner
    await setDay(2027, 4, 21);
    await seed('ko');
    ok('21 Apr 2027: banner gone', !(await banner()));
    await setDay(2026, 11, 30);
    await seed('ko');
    ok('30 Nov 2026: banner not yet', !(await banner()));

    // 5. Korean New Year fortune: 12-month strip, best months taken from it; the tour row shows ✓ afterwards
    await setDay(2026, 12, 5);
    for (const [i, bb] of [birth(), birth({ y: 1988, m: 11, d: 3, time: '07:10', gender: 'm' }), birth({ y: 2001, m: 2, d: 28, time: '' })].entries()) {
      await seed('ko', bb);
      if (i === 0) { await E(`document.querySelector('.nyb').click();1`); await b.wait(400); await E(`document.querySelector('#nyx .ny-me').click();1`); await b.wait(900); }
      else { await b.click('[data-copen]'); await b.wait(700); await E(`document.querySelector('#klist [data-km="ny"]').click();1`); await b.wait(700); }
      await E(`const s=document.querySelector('#kv-body [data-kstart]');if(s)s.click();1`); await b.wait(1200);
      const f = await E(`(()=>{const k=document.getElementById('kv-body'),cells=[...k.querySelectorAll('.nyfl .nyf')];const lines=[...k.querySelectorAll('.kcatline')];const best=lines.find(l=>/좋은 달/.test(l.textContent));
        return {n:cells.length,lv:cells.map(c=>+(c.className.match(/l(\\d)/)||[])[1]),lg:k.querySelectorAll('.nyf-lg span').length,best:best?best.querySelector('p:not(.sec-t)').textContent:'',hasDisc:!!k.querySelector('.kdisc')}})()`);
      const l0 = f.lv.map((v, j) => v === 0 ? j + 1 : 0).filter(Boolean), bestM = (f.best.match(/\d+(?=월)/g) || []).map(Number);
      ok(`ny result #${i + 1}: 12 month cells with a level each, 3-item legend`, f.n === 12 && f.lv.every(v => [0, 1, 2].includes(v)) && f.lg === 3, JSON.stringify(f.lv));
      ok(`ny result #${i + 1}: best months come from the tailwind months (≤4)`, bestM.length <= 4 && bestM.every(m => l0.includes(m)) && (l0.length ? bestM.length > 0 : /고르게/.test(f.best)), `best=${bestM} l0=${l0}`);
      if (i === 0) { await E(`document.querySelector('#kv-body .nyfl').scrollIntoView();1`); await b.wait(300); await shot('5-ny-strip'); }
      await closeAll(); await b.wait(300);
      if (i === 0) {
        await E(`document.querySelector('.nyb').click();1`); await b.wait(500);
        p = await page();
        ok('after the New Year fortune, the Korea row shows ✓', p.rows.find(r => r.c === 'KOR').done, JSON.stringify(p.rows.find(r => r.c === 'KOR')));
        await closeAll();
      }
    }
    // en strip legend
    await seed('en', birth());
    await b.click('[data-copen]'); await b.wait(700); await E(`document.querySelector('#klist [data-km="ny"]').click();1`); await b.wait(700);
    await E(`const s=document.querySelector('#kv-body [data-kstart]');if(s)s.click();1`); await b.wait(1200);
    const lg = await E(`[...document.querySelectorAll('#kv-body .nyf-lg span')].map(s=>s.textContent).join('|')`);
    ok('en legend: Tailwind | Steady | Take it slow', lg === 'Tailwind|Steady|Take it slow', lg);

    const errs = b.logs.filter(l => /EXCEPTION|Error/.test(l));
    ok('no page errors', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
  } catch (e) { console.log('ERR ' + (e && e.stack || e)); fails++; }
  finally { await b.close(); srv.close(); }
  console.log(fails ? `--- ${fails} failed` : '--- all ok'); process.exit(fails ? 1 : 0);
})();
