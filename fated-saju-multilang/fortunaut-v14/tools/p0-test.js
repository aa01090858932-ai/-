// P0 fixes from the plan review (2026-12-05): stamp wording, saju disclaimer, gender asked (not assumed),
// ja/zh Joseon name, zh "country/region".  node p0-test.js <app dir> <out dir> [lang] [WxH]
const { serve, launch } = require('./cdp.js');
const path = require('path'), fs = require('fs');
(async () => {
  const [,, dir, out, , sz = '375x812'] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const [w, h] = sz.split('x').map(Number);
  const srv = await serve(dir, 8800), b = await launch({ port: 9370 });
  const E = s => b.eval(s), shot = n => b.shot(path.join(out, `p0-${w}-${n}.png`));
  let fails = 0; const ok = (n, c, x = '') => { console.log((c ? 'ok   ' : 'FAIL ') + n + (x ? ' ' + x : '')); if (!c) fails++; };
  const birth = g => ({ name: 'Minji', y: 1995, m: 5, d: 15, lunar: false, leap: false, time: '14:30', place: 'c:sel', ...(g ? { gender: g } : {}) });
  const seed = async (lang, b0) => {
    const url = `http://127.0.0.1:8800/index.html?lang=${lang}`;
    await b.goto(url, 500);
    await E(`localStorage.clear();localStorage.setItem('fn-intro','1');localStorage.setItem('fn-legal-seen','2026-12-04');${b0 ? `localStorage.setItem('fn-birth',${JSON.stringify(JSON.stringify(b0))});` : ''}1`);
    await b.goto(url, 2400);
  };
  const kv = () => E(`(()=>{const k=document.getElementById('kv-body');return {g:k.querySelectorAll('[data-kg]').length,go:k.querySelector('#k-go')?k.querySelector('#k-go').disabled:null,form:!!k.querySelector('#k-date'),disc:!!k.querySelector('.kdisc')}})()`);
  const savedG = () => E(`(JSON.parse(localStorage.getItem('fn-birth')||'{}').gender)||''`);
  try {
    await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });

    // 1. stamp wording: 2–3, not 3
    for (const lang of ['ko', 'en', 'de', 'zh']) {
      await seed(lang, birth('f'));
      const t = await E(`(()=>{const P=I18N[${JSON.stringify(lang)}]||{};return {i:P.intro2||'',p:P.progHint||''}})()`);
      ok(`stamp text ${lang}: intro + map hint say 2–3`, /2\s?[–~～]\s?3/.test(t.i) && /2\s?[–~～]\s?3/.test(t.p), JSON.stringify(t).slice(0, 160));
    }
    await seed('ko', birth('f'));
    await E(`document.querySelector('.nav [data-nav="map"]').click();1`); await b.wait(700);
    const mapH = await E(`(()=>[...document.querySelectorAll('.prog-h')].map(x=>x.textContent).join(' | '))()`);
    ok('map hints say 2~3 (none says 3 alone)', /2~3/.test(mapH) && !/운세 3개를 보면/.test(mapH), mapH.slice(0, 160));
    await shot('1-map');

    // 2. Bazi with no gender saved → the form asks for it
    await seed('ko', birth(''));
    await b.click('[data-cstep="1"]'); await b.wait(500);
    await b.click('[data-copen]'); await b.wait(700);
    await E(`document.querySelector('[data-wm="bazi"]').click();1`); await b.wait(700);
    await E(`document.querySelector('#kv-body [data-kstart]').click();1`); await b.wait(800);
    let k = await kv();
    ok('bazi without gender: form with 2 gender buttons, calculate disabled', k.form && k.g === 2 && k.go === true, JSON.stringify(k));
    await shot('2-bazi-form');
    await E(`document.querySelector('#kv-body [data-kg="m"]').click();1`); await b.wait(200);
    k = await kv();
    ok('picking a gender enables calculate', k.go === false, JSON.stringify(k));
    await E(`document.querySelector('#kv-body #k-go').click();1`); await b.wait(1000);
    k = await kv();
    ok('bazi result shown, gender saved as m', !k.form && k.disc && (await savedG()) === 'm', JSON.stringify(k));
    await shot('3-bazi-result');
    // 3. with gender saved → straight to the result
    await E(`document.getElementById('kv-back').click();1`); await b.wait(500);
    await E(`document.querySelector('#kv-body [data-kstart]').click();1`); await b.wait(900);
    k = await kv();
    ok('bazi with gender saved: straight to result', !k.form && k.g === 0, JSON.stringify(k));
    await E(`for(let i=0;i<4;i++){const k=document.getElementById('kv');if(k.hidden)break;document.getElementById('kv-back').click()}document.getElementById('cv-back').click();1`); await b.wait(500);

    // 4. New-year fortune (Korea) with no gender → asks; a date-only fortune (samjae) does not
    await seed('ko', birth(''));
    await b.click('[data-copen]'); await b.wait(700);
    await E(`document.querySelector('#klist [data-km="ny"]').click();1`); await b.wait(700);
    await E(`document.querySelector('#kv-body [data-kstart]').click();1`); await b.wait(800);
    k = await kv();
    ok('new-year fortune without gender: asks for it', k.form && k.g === 2, JSON.stringify(k));
    await E(`document.querySelector('#kv-body [data-kg="f"]').click();document.querySelector('#kv-body #k-go').click();1`); await b.wait(1000);
    k = await kv();
    ok('new-year result after picking a gender', !k.form && (await savedG()) === 'f', JSON.stringify(k));
    await E(`for(let i=0;i<4;i++){const k=document.getElementById('kv');if(k.hidden)break;document.getElementById('kv-back').click()}1`); await b.wait(400);
    await seed('ko', birth(''));
    await b.click('[data-copen]'); await b.wait(700);
    await E(`document.querySelector('#klist [data-km="samjae"]').click();1`); await b.wait(700);
    await E(`document.querySelector('#kv-body [data-kstart]').click();1`); await b.wait(900);
    k = await kv();
    ok('samjae (no gender needed) still goes straight to result', !k.form && k.g === 0, JSON.stringify(k));
    await E(`for(let i=0;i<4;i++){const k=document.getElementById('kv');if(k.hidden)break;document.getElementById('kv-back').click()}1`); await b.wait(400);

    // 5. Saju result ends with the same disclaimer as every other fortune
    for (const lang of ['ko', 'en', 'th']) {
      await seed(lang, birth('f'));
      await b.click('[data-copen]'); await b.wait(700);
      await E(`(document.querySelector('#klist [data-km="saju"]')||document.querySelector('#card')).click();1`); await b.wait(900);
      await E(`document.querySelector('#catgrid-flow [data-cat="money"]').click();1`); await b.wait(1400);
      const d = await E(`(()=>{const r=document.getElementById('rpage'),x=r&&r.querySelector('.kdisc');return {has:!!x,last:!!x&&x===r.lastElementChild,txt:x?x.textContent:''}})()`);
      ok(`saju result ${lang}: closing disclaimer`, d.has && d.last && d.txt.length > 20 && (lang === 'en' || !/cultural entertainment/.test(d.txt)), JSON.stringify(d).slice(0, 160));
      if (lang === 'ko') { await E(`document.getElementById('rpage').lastElementChild.scrollIntoView();1`); await b.wait(300); await shot('4-saju-end'); }
    }

    // 6. ja/zh Joseon name; zh country/region
    await seed('ja', birth('f'));
    const ja = await E(`(()=>{const P=I18N.ja;return JSON.stringify(P).match(/朝鮮[^"',]{0,6}/g)})()`);
    ok('ja: fortune house is 朝鮮王朝の占い処 (no bare 朝鮮の占い処)', ja && ja.some(s => s.startsWith('朝鮮王朝の占い処')) && !ja.some(s => s.startsWith('朝鮮の占い処')), JSON.stringify(ja));
    await b.click('[data-copen]'); await b.wait(700);
    await shot('5-ja-card');
    await seed('zh', birth('f'));
    const zh = await E(`(()=>{const P=I18N.zh;return {menu:P.menuCountry,s:JSON.stringify(P).match(/朝鲜[^"',]{0,6}/g)}})()`);
    ok('zh: 朝鲜王朝占卜馆 and 选择国家/地区', zh.menu === '选择国家/地区' && zh.s.some(s => s.startsWith('朝鲜王朝占卜馆')) && !zh.s.some(s => s.startsWith('朝鲜占卜馆')), JSON.stringify(zh));
    await b.click('#menu-btn'); await b.wait(300); await shot('6-zh-menu'); await b.click('#menu-btn'); await b.wait(200);

    const errs = b.logs.filter(l => /EXCEPTION|Error/.test(l));
    ok('no page errors', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
  } catch (e) { console.log('ERR ' + (e && e.stack || e)); fails++; }
  finally { await b.close(); srv.close(); }
  console.log(fails ? `--- ${fails} failed` : '--- all ok'); process.exit(fails ? 1 : 0);
})();
