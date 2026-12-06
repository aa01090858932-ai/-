// P1 from the plan review (2026-12-05): other-country cards on home and under every result, today's country row,
// "more" opens the topic picker, 'son' counts toward neither stamp nor report, finished-passport reward.
// node p1b-test.js <app dir> <out dir> [lang] [WxH]
const { serve, launch } = require('./cdp.js');
const path = require('path'), fs = require('fs');
(async () => {
  const [,, dir, out, , sz = '375x812'] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const [w, h] = sz.split('x').map(Number);
  const srv = await serve(dir, 8801), b = await launch({ port: 9371 });
  const E = s => b.eval(s), shot = n => b.shot(path.join(out, `p1b-${w}-${n}.png`));
  let fails = 0; const ok = (n, c, x = '') => { console.log((c ? 'ok   ' : 'FAIL ') + n + (x ? ' ' + x : '')); if (!c) fails++; };
  // method → country, read from the page source so the test follows the app
  const src = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const MC = {}; for (const m of src.matchAll(/WF\.(\w+)\s*=\s*\{[^}]*?c:'([A-Z]{3})'/g)) MC[m[1]] = m[2];
  const ONE = { KOR: 'saju', CHN: 'bazi', JPN: 'omikuji', MMR: 'mmday', THA: 'thcolor', VNM: 'tuvi', TWN: 'poe', BGD: 'rashifal', IND: 'vedic', PHL: 'tarot' };
  const ALL = Object.keys(ONE);
  const birth = { name: 'Minji', y: 1995, m: 5, d: 15, lunar: false, leap: false, time: '14:30', place: 'c:sel', gender: 'f' };
  const seed = async (lang, o = {}) => {
    const url = `http://127.0.0.1:8801/index.html?lang=${lang}`;
    await b.goto(url, 500);
    const set = { 'fn-intro': '1', 'fn-legal-seen': '2026-12-04', ...(o.birth ? { 'fn-birth': JSON.stringify(o.birth) } : {}),
      ...(o.stamps ? { 'fated-stamps': JSON.stringify(o.stamps) } : {}), ...(o.kr ? { 'fated-kr': JSON.stringify(o.kr) } : {}),
      ...(o.res ? { 'fn-results': JSON.stringify(o.res) } : {}), ...(o.stamped ? { 'fn-stamped': JSON.stringify(o.stamped) } : {}) };
    await E(`localStorage.clear();${Object.entries(set).map(([k, v]) => `localStorage.setItem(${JSON.stringify(k)},${JSON.stringify(v)});`).join('')}1`);
    await b.goto(url, 2400);
  };
  const ls = k => E(`JSON.parse(localStorage.getItem(${JSON.stringify(k)})||'null')`);
  const xc = sel => E(`(()=>{const s=document.querySelector(${JSON.stringify(sel)});if(!s)return null;return {h:(s.querySelector('h3,h4')||{}).textContent||'',ids:[...s.querySelectorAll('[data-xopen]')].map(x=>x.dataset.xopen)}})()`);
  const closeKv = () => E(`for(let i=0;i<5;i++){const k=document.getElementById('kv');if(k.hidden)break;document.getElementById('kv-back').click()}const c=document.getElementById('cv');if(c&&!c.hidden)document.getElementById('cv-back').click();1`);
  const FXT = await (async () => { // the FX strings, ko and en, straight from the source (used to compare headings)
    const g = k => { const m = src.match(new RegExp(k + ":NM\\('([^']*)','([^']*)'")); return m ? { ko: m[1], en: m[2] } : null };
    return { crossT: g('crossT'), crossNowT: g('crossNowT'), todayC: g('todayC'), passDoneT: g('passDoneT'), sonCount: g('sonCount') };
  })();
  try {
    await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
    ok('FX strings found in source', Object.values(FXT).every(Boolean), JSON.stringify(Object.keys(FXT).filter(k => !FXT[k])));

    // 1. Home with no birth: "no details needed" cross cards, three different countries
    await seed('ko');
    let x = await xc('.xcards.xhome');
    const cs = x ? x.ids.map(id => MC[id]) : [];
    ok('home (no birth): cross cards with the "no details" heading', x && x.h === FXT.crossNowT.ko && x.ids.length === 3, JSON.stringify(x));
    ok('home cross cards: three different countries, all instant fortunes', new Set(cs).size === 3 && cs.every(Boolean), JSON.stringify(cs));
    // today card: country-of-the-day row
    const tc = await E(`(()=>{const r=document.querySelector('.tcard [data-tcc]');return r?{c:r.dataset.tcc,t:r.textContent}:null})()`);
    ok('today card (no birth): country-of-the-day row', tc && ALL.includes(tc.c) && tc.t.includes(FXT.todayC.ko), JSON.stringify(tc));
    await shot('1-home-nobirth');
    await E(`document.querySelector('.tcard [data-tcc]').click();1`); await b.wait(900);
    const cvOpen = await E(`(()=>{const c=document.getElementById('cv');return {cv:!!c&&!c.hidden,txt:c?c.textContent.slice(0,200):''}})()`);
    ok('country-of-the-day row opens that country', cvOpen.cv, JSON.stringify(cvOpen).slice(0, 160));
    await shot('2-today-country');
    await closeKv(); await b.wait(400);

    // 2. A cross card from home → instant result → cross cards under it, none from the same country
    await seed('ko');
    const first = await E(`document.querySelector('.xcards.xhome [data-xopen]').dataset.xopen`);
    await E(`document.querySelector('.xcards.xhome [data-xopen]').click();1`); await b.wait(800);
    await E(`const s=document.querySelector('#kv-body [data-kstart]');if(s)s.click();1`); await b.wait(1200);
    x = await xc('#kv-body .xcards');
    ok(`instant result (${first}): cross cards under it, same "no details" heading`, x && x.h === FXT.crossNowT.ko && x.ids.length >= 1, JSON.stringify(x));
    ok('…and none from the same country', x && x.ids.every(id => MC[id] && MC[id] !== MC[first]), JSON.stringify(x && x.ids.map(id => MC[id])) + ' vs ' + MC[first]);
    const lastIsDisc = await E(`(()=>{const k=document.getElementById('kv-body'),x=k.querySelector('.xcards'),d=k.querySelector('.kdisc');return !!x&&!!d&&!!(x.compareDocumentPosition(d)&Node.DOCUMENT_POSITION_FOLLOWING)})()`);
    ok('cross cards come before the closing disclaimer', lastIsDisc);
    await E(`document.querySelector('#kv-body .xcards').scrollIntoView();1`); await b.wait(300); await shot('3-kv-cross');
    // clicking one opens that fortune
    const nxt = await E(`document.querySelector('#kv-body .xcards [data-xopen]').dataset.xopen`);
    await E(`document.querySelector('#kv-body .xcards [data-xopen]').click();1`); await b.wait(800);
    const km = await E(`(()=>{const k=document.getElementById('kv');return {open:!k.hidden,start:!!document.querySelector('#kv-body [data-kstart]')}})()`);
    ok(`a cross card under a result opens ${nxt}`, km.open && km.start, JSON.stringify(km));
    await closeKv(); await b.wait(400);

    // 3. Birth-based result (bazi, China) → birth heading, no China cards; Korea result → no Korea cards
    await seed('ko', { birth });
    x = await xc('.xcards.xhome');
    ok('home (with birth): cross cards with the birth heading', x && x.h === FXT.crossT.ko && x.ids.length === 3, JSON.stringify(x));
    await b.goC('CHN'); await b.wait(300);
    await b.click('[data-copen]'); await b.wait(700);
    await E(`document.querySelector('[data-wm="bazi"]').click();1`); await b.wait(700);
    await E(`document.querySelector('#kv-body [data-kstart]').click();1`); await b.wait(1200);
    x = await xc('#kv-body .xcards');
    ok('bazi result: birth heading, no China cards', x && x.h === FXT.crossT.ko && x.ids.length >= 1 && x.ids.every(id => MC[id] && MC[id] !== 'CHN'), JSON.stringify(x));
    await closeKv(); await b.wait(400);
    await seed('ko', { birth });
    await b.click('[data-copen]'); await b.wait(700);
    await E(`document.querySelector('#klist [data-km="samjae"]').click();1`); await b.wait(700);
    await E(`document.querySelector('#kv-body [data-kstart]').click();1`); await b.wait(1000);
    x = await xc('#kv-body .xcards');
    ok('Korea result (samjae): cross cards, none from Korea', x && x.ids.length >= 1 && x.ids.every(id => MC[id] && MC[id] !== 'KOR'), JSON.stringify(x));
    await closeKv(); await b.wait(400);

    // 4. Today card with birth: row filled in (no placeholder left), "more" opens the topic picker, not a result
    await seed('ko', { birth });
    const t2 = await E(`(()=>{const c=document.querySelector('.tcard');return {row:!!(c&&c.querySelector('[data-tcc]')),ph:!!c&&c.innerHTML.includes('%%TCC%%')}})()`);
    ok('today card (with birth): country row, no %%TCC%% left', t2.row && !t2.ph, JSON.stringify(t2));
    await shot('4-home-birth');
    await E(`document.querySelector('.tcard [data-tgo="more"]').click();1`); await b.wait(1200);
    /* F8 (2026-12-06): "more" opens the saju intro (topics are tabs on the result), still no result opened for you */
    const fl = await E(`(()=>{const k=document.getElementById('kv'),r=document.getElementById('rpage');const vis=el=>!!el&&el.offsetParent!==null;return {intro:!!k&&!k.hidden&&!!document.querySelector('#kv-body [data-kstart]'),result:vis(r)&&!!r.querySelector('.kdisc')}})()`);
    ok('"more" opens the saju intro (no love result opened for you)', fl.intro && !fl.result, JSON.stringify(fl));
    await shot('5-more-picker');

    // 5. 'son' counts toward neither stamp nor report; a stamp already earned with it stays
    await seed('ko', { birth, kr: ['saju', 'tti'] });
    await b.click('[data-copen]'); await b.wait(700);
    await E(`document.querySelector('#klist [data-km="son"]').click();1`); await b.wait(700);
    await E(`document.querySelector('#kv-body [data-kstart]').click();1`); await b.wait(1000);
    const sn = await E(`[...document.querySelectorAll('#kv-body .r-note.kfoot')].map(n=>n.textContent)`);
    ok('son result says it does not count', sn.includes(FXT.sonCount.ko), JSON.stringify(sn).slice(0, 200));
    const kr = await ls('fated-kr'), st = await ls('fated-stamps');
    ok('son is recorded as done but gives no Korea stamp (2 + son of 3)', kr.includes('son') && !(st || []).includes('KOR'), JSON.stringify({ kr, st }));
    await E(`[...document.querySelectorAll('#kv-body .r-note.kfoot')].pop().scrollIntoView();1`); await b.wait(300); await shot('6-son');
    await closeKv(); await b.wait(400);
    await E(`document.querySelector('.nav [data-nav="pass"]').click();1`); await b.wait(700);
    const kp = await E(`(()=>{const s=document.querySelector('[data-pst="KOR"] .pst-n');return s?s.textContent.trim():''})()`);
    ok('passport shows Korea at 2 / 3 (son not counted)', kp === '2 / 3', kp);
    await seed('ko', { birth, kr: ['saju', 'tti', 'son'], stamps: ['KOR'] });
    ok('a Korea stamp earned earlier with son is kept', ((await ls('fated-stamps')) || []).includes('KOR'), JSON.stringify(await ls('fated-stamps')));

    // 6. Finishing the passport: the 10th stamp shows the reward toast
    const res9 = {}, st9 = {}; ALL.filter(c => c !== 'KOR').forEach(c => { res9[c] = { [ONE[c]]: { at: Date.now() - 864e5 } }; st9[c] = 1; });
    await seed('ko', { birth, kr: ['saju', 'tti'], stamps: ALL.filter(c => c !== 'KOR'), res: res9, stamped: st9 });
    ok('seed: 9 stamps survive the re-check', ((await ls('fated-stamps')) || []).length === 9, JSON.stringify(await ls('fated-stamps')));
    await b.click('[data-copen]'); await b.wait(700);
    await E(`document.querySelector('#klist [data-km="samjae"]').click();1`); await b.wait(700);
    await E(`document.querySelector('#kv-body [data-kstart]').click();1`); await b.wait(3000);
    const toastT = await E(`document.getElementById('toast').textContent`);
    ok('10th stamp → "passport complete" toast', ((await ls('fated-stamps')) || []).length === 10 && toastT === FXT.passDoneT.ko, toastT);
    await closeKv(); await b.wait(400);

    // 7. Full passport: banner + image of all ten stamps (ko and en)
    for (const lang of ['ko', 'en']) {
      const res = {}, stp = {}; ALL.forEach(c => { res[c] = { [ONE[c]]: { at: Date.now() - 864e5 } }; stp[c] = 1; });
      await seed(lang, { birth, kr: ['saju'], stamps: ALL, res, stamped: stp });
      await E(`document.querySelector('.nav [data-nav="pass"]').click();1`); await b.wait(700);
      const pf = await E(`(()=>{const p=document.querySelector('.pfull');return p?{t:(p.querySelector('b')||{}).textContent,btn:!!p.querySelector('[data-shimg="passport"]')}:null})()`);
      ok(`full passport ${lang}: banner with image button`, pf && pf.t === FXT.passDoneT[lang] && pf.btn, JSON.stringify(pf));
      if (lang === 'ko') await shot('7-pass-full');
      await E(`document.querySelector('.pfull [data-shimg="passport"]').click();1`); await b.wait(2500);
      const im = await E(`(()=>{const i=document.querySelector('.shimg img');return i?{w:i.naturalWidth,h:i.naturalHeight}:null})()`);
      ok(`passport image ${lang}: 1080 px wide`, im && im.w === 1080 && im.h >= 1080, JSON.stringify(im));
      if (lang === 'ko') await shot('8-pass-image');
      await E(`const c=document.querySelector('.shimg [data-shclose]');if(c)c.click();1`); await b.wait(300);
    }
    // not full → no banner
    await seed('ko', { birth });
    await E(`document.querySelector('.nav [data-nav="pass"]').click();1`); await b.wait(700);
    ok('passport not full: no banner', !(await E(`!!document.querySelector('.pfull')`)));

    // 8. dictionary language: the new lines are translated (de)
    await seed('de');
    const de = await E(`(()=>({h:(document.querySelector('.xcards.xhome h3,.xcards.xhome h4')||{}).textContent||'',r:(document.querySelector('.tcard [data-tcc] .tc-c')||{}).textContent||''}))()`);
    ok('de: cross heading and country-of-the-day translated', de.h === 'Deutungen aus anderen Ländern – ganz ohne Angaben' && de.r === 'Land des Tages', JSON.stringify(de));
    await shot('9-de-home');

    const errs = b.logs.filter(l => /EXCEPTION|Error/.test(l));
    ok('no page errors', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
  } catch (e) { console.log('ERR ' + (e && e.stack || e)); fails++; }
  finally { await b.close(); srv.close(); }
  console.log(fails ? `--- ${fails} failed` : '--- all ok'); process.exit(fails ? 1 : 0);
})();
