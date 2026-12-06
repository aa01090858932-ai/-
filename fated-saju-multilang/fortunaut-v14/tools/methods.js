// Open every non-Korean fortune method in every language, fill the birth form if asked, and flag errors or broken text.
// node methods.js <app dir> <langs> [countries 1-9] [verbose]
const { serve, launch } = require('./cdp.js');
(async () => {
  const [,, dir, langsArg, ctyArg, verbose] = process.argv;
  const langs = (langsArg || 'ko').split(','), ctys = ctyArg ? ctyArg.split(',').map(Number) : [1, 2, 3, 4, 5, 6, 7, 8, 9];
  /* METHODS_SLOT=0..3 lets several runs go at once (different ports) */
  const SLOT = +(process.env.METHODS_SLOT || 0), PORT = 8770 + SLOT * 10, CDP = 9336 + SLOT * 10;
  const srv = await serve(dir, PORT);
  const b = await launch({ port: CDP });
  const bad = /undefined|NaN|\[object|null\b|function \(|=>/;
  let fails = 0, total = 0;
  try {
    for (const lang of langs) for (const ci of ctys) {
      await b.goto(`http://127.0.0.1:${PORT}/index.html?lang=${lang}`, 1200);
      await b.eval(`localStorage.setItem('fn-skipcheck','1');1`);
      await b.goto(`http://127.0.0.1:${PORT}/index.html?lang=${lang}`, 2600);
      for (let k = 0; k < ci; k++) { await b.click('#cv-next'); await b.wait(150); }
      await b.eval(`(()=>{const c=document.querySelector('#cv-hero .ccard')||document.querySelector('#card');if(c)c.click()})()`); await b.wait(500);
      const cty = await b.eval(`document.querySelector('#cv-t').textContent`);
      /* the first country is the visitor's home (Korea for ko/en, Japan for ja, …): Korea lists its methods as data-km, the others as data-wm */
      const korea = await b.eval(`!!document.querySelector('#klist [data-km]')&&document.querySelector('#cv-t').textContent.length>0&&[...document.querySelectorAll('[data-wm]')].filter(e=>e.offsetParent).length===0`);
      const attr = korea ? 'km' : 'wm';
      const wms = await b.eval(`[...document.querySelectorAll('[data-${attr}]')].filter(e=>e.offsetParent||'${attr}'==='km').map(e=>e.dataset.${attr}).filter(k=>k!=='saju')`);
      for (const wm of wms) {
        total++;
        const before = b.logs.length;
        await b.eval(`(()=>{const k=document.querySelector('#kv');if(k&&!k.hidden)return;document.querySelector('[data-${attr}="${wm}"]').click()})();1`); await b.wait(700);
        await b.eval(`(()=>{const s=document.querySelector('#kv-body [data-kstart]');if(s)s.click()})()`); await b.wait(700);
        const form = await b.eval(`(()=>{const body=document.querySelector('#kv-body');const ins=[...body.querySelectorAll('input[type=text],input:not([type])')];if(!ins.length)return 'noform';
          const set=(e,v)=>{e.focus();e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};
          const d=ins.find(e=>e.placeholder==='0000.00.00');if(d)set(d,'1995.05.15');
          const t=ins.find(e=>/:|\\d\\d/.test(e.placeholder)&&e!==d&&!e.dataset.auto);if(t&&!t.disabled)set(t,'14:30');
          const g=body.querySelector('[data-g="f"],[data-gender="f"],[data-kg="f"]');if(g)g.click();
          const bs=[...body.querySelectorAll('button')].filter(x=>!x.disabled);const go=bs.pop();if(go){go.click();return 'submitted'}return 'nobutton'})()`);
        await b.wait(1100);
        // methods that draw (lots, coins, blocks): press the main action up to 6 times
        for (let k = 0; k < 6; k++) {
          const more = await b.eval(`(()=>{const body=document.querySelector('#kv-body');const x=body.querySelector('[data-ythrow],[data-draw],[data-toss],[data-shake],[data-throw],[data-pick],[data-flip],[data-cast]')||[...body.querySelectorAll('button')].find(b=>!b.disabled&&/던지|Throw|throw|投げ|掷|投|ပစ်/.test(b.textContent));if(x&&!x.disabled){x.click();return true}return false})()`);
          if (!more) break; await b.wait(1400);
        }
        const res = await b.eval(`(()=>{const v=document.querySelector('#kv');const t=v&&!v.hidden?v.innerText:'';return {len:t.length,txt:t.replace(/\\s+/g,' ').slice(0,4000)}})()`);
        const errs = b.logs.slice(before).filter(l => !/favicon/.test(l));
        const m = res.txt.match(bad);
        const flag = errs.length || m || res.len < 80;
        if (flag) fails++;
        console.log(`${flag ? 'FAIL' : 'ok  '} ${lang} ${cty} ${wm} form=${form} len=${res.len}${m ? ' bad="' + res.txt.slice(Math.max(0, m.index - 60), m.index + 40) + '"' : ''}`);
        if (verbose === 'v') console.log('     ', res.txt.slice(0, 600));
        // 'leak': in a translated language, show English sentences or Korean text that slipped through untranslated
        if (verbose === 'leak' && !['en', 'ko'].includes(lang)) {
          const re = /[^.!?。]*(?:\b(?:the|your|you|and|with|this|today|will|is|are|of|metal|autumn|summer|January|February|previous|next)\b|[가-힣]{2,})[^.!?。]*/gi;
          const hits = [...new Set((res.txt.match(re) || []).map(s => s.trim().slice(0, 140)))].slice(0, 4);
          hits.forEach(h => console.log('    leak:', h));
        }
        errs.forEach(l => console.log('    !', l.slice(0, 240)));
        await b.eval(`(()=>{for(let i=0;i<4;i++){const k=document.querySelector('#kv');if(!k||k.hidden)break;document.querySelector('#kv-back').click()}})()`); await b.wait(400);
      }
    }
    console.log(`--- ${total - fails}/${total} ok`);
  } finally { await b.close(); srv.close(); }
})();
