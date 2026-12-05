// Checks for C3 (stamps survive new methods), C2 (exact fortune name ranks above glossary terms), C4 (ten-god meaning outside ko/ja/zh).
// node c234-test.js <app dir>
const { serve, launch } = require('./cdp.js');
(async () => {
  const [,, dir] = process.argv;
  const srv = await serve(dir, 8797), b = await launch({ port: 9367 });
  const E = s => b.eval(s), U = l => `http://127.0.0.1:8797/index.html?lang=${l}`;
  let fails = 0; const ok = (n, c, x = '') => { console.log((c ? 'ok   ' : 'FAIL ') + n + (x ? ' ' + x : '')); if (!c) fails++; };
  const birth = JSON.stringify({ name: 'Minji', y: 1995, m: 5, d: 15, lunar: false, leap: false, time: '14:30', gender: 'f', place: 'c:sel' });
  const seed = async (lang, stamps, res, stamped) => {
    await b.goto(U(lang), 600);
    await E(`localStorage.clear();localStorage.setItem('fn-intro','1');localStorage.setItem('fn-birth',${JSON.stringify(birth)});
      localStorage.setItem('fated-stamps',${JSON.stringify(JSON.stringify(stamps))});localStorage.setItem('fn-results',${JSON.stringify(JSON.stringify(res))});
      ${stamped ? `localStorage.setItem('fn-stamped',${JSON.stringify(JSON.stringify(stamped))});` : ''}1`);
    await b.goto(U(lang), 2500);
  };
  const st = () => E(`({v:JSON.parse(localStorage.getItem('fated-stamps')||'[]'),s:JSON.parse(localStorage.getItem('fn-stamped')||'{}')})`);
  try {
    await b.send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });
    const before = Date.parse('2026-12-03T09:00:00Z'), after = Date.parse('2026-12-04T09:00:00Z');
    // C3-a: Myanmar stamp earned with one fortune before Mahabote opened stays
    await seed('ko', ['MMR'], { MMR: { mmday: { at: before } } });
    let s = await st(); ok('C3 old Myanmar stamp kept', s.v.includes('MMR'), JSON.stringify(s));
    ok('C3 stamp requirement remembered', s.s.MMR >= 1, JSON.stringify(s.s));
    // C3-b: one Myanmar fortune after the change does not earn a stamp
    await seed('ko', [], { MMR: { mmday: { at: after } } });
    s = await st(); ok('C3 new single Myanmar fortune gives no stamp', !s.v.includes('MMR'), JSON.stringify(s));
    // C3-c: a stamp lost before this fix comes back (old result, stamp list already emptied)
    await seed('ko', [], { MMR: { mmday: { at: before } } });
    s = await st(); ok('C3 revoked Myanmar stamp restored', s.v.includes('MMR'), JSON.stringify(s));
    // C3-d: a remembered stamp survives a higher requirement elsewhere
    await seed('ko', ['THA'], { THA: { thcolor: { at: after } } }, { THA: 1 });
    s = await st(); ok('C3 remembered stamp kept', s.v.includes('THA'), JSON.stringify(s));

    // C2: exact fortune name comes before glossary terms
    for (const [lang, qv] of [['ko', '궁합'], ['en', 'compatibility']]) {
      await seed(lang, [], {});
      await E(`document.getElementById('bar-default').hidden=true;document.getElementById('bar-search').hidden=false;const q=document.getElementById('q');q.value=${JSON.stringify(qv)};q.dispatchEvent(new Event('input'));1`);
      await b.wait(500);
      const o = await E(`(()=>{const a=[...document.querySelectorAll('#results article.sr')];const fi=a.findIndex(x=>!x.classList.contains('sr-term')),ti=a.findIndex(x=>x.classList.contains('sr-term'));return {n:a.length,fi,ti,first:(a[0]||{}).innerText?.slice(0,60)}})()`);
      ok(`C2 ${lang} "${qv}" fortune before term`, o.fi >= 0 && (o.ti < 0 || o.fi < o.ti), JSON.stringify(o));
    }

    // C4: ten-god meaning in the saju result (en shows group, ja shows characters only, ko shows hangul)
    for (const lang of ['en', 'es', 'ja', 'ko']) {
      await seed(lang, [], {});
      await b.click('[data-copen]'); await b.wait(700);
      await E(`(document.querySelector('#klist [data-km="saju"]')||document.querySelector('#card')).click();1`); await b.wait(900);
      await E(`document.querySelector('#catgrid-flow [data-cat="money"]').click();1`); await b.wait(1400);
      const t = await E(`document.getElementById('flow').textContent`);
      const grp = await E(`(typeof I18N!=='undefined'&&I18N[${JSON.stringify(lang)}]&&I18N[${JSON.stringify(lang)}].kf.grp)||[]`);
      const m = t.match(/(比肩|劫財|食神|傷官|偏財|正財|偏官|正官|偏印|正印)\s?\(([^)]{1,30})\)/);
      if (lang === 'ja') ok('C4 ja: characters only', !m || !grp.includes(m[2]), m ? m[0] : 'no paren');
      else if (lang === 'ko') ok('C4 ko: hangul reading', !!m && /[가-힣]/.test(m[2]), m ? m[0] : 'none');
      else ok(`C4 ${lang}: group meaning`, !!m && grp.includes(m[2]), m ? m[0] : 'none; grp=' + grp.join(','));
    }
    const errs = b.logs.filter(l => /EXCEPTION|Error/.test(l));
    ok('no page errors', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
  } catch (e) { console.log('ERR ' + (e && e.stack || e)); fails++; }
  finally { await b.close(); srv.close(); }
  console.log(fails ? `--- ${fails} failed` : '--- all ok'); process.exit(fails ? 1 : 0);
})();
