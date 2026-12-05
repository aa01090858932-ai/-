// Walk the saju flow for every category and language; report summary, section titles, table fit and errors.
// node flow.js <app dir> <out dir> [langs] [cats] [shots]
const { serve, launch } = require('./cdp.js');
const fs = require('fs'), path = require('path');
(async () => {
  const [,, dir, out, langsArg, catsArg, shotsArg] = process.argv;
  const langs = (langsArg || 'ko').split(','), cats = (catsArg || 'love').split(','), shots = shotsArg === 'shots';
  fs.mkdirSync(out, { recursive: true });
  const srv = await serve(dir, 8766);
  const b = await launch({ port: 9335 });
  try {
    for (const lang of langs) {
      await b.goto(`http://127.0.0.1:8766/index.html?lang=${lang}`, 1500);
      await b.eval(`localStorage.setItem('fn-skipcheck','1');localStorage.removeItem('fated-lang');1`);
      await b.goto(`http://127.0.0.1:8766/index.html?lang=${lang}`, 3000);
      for (const cat of cats) {
        const before = b.logs.length;
        await b.click('#card'); await b.wait(400);
        await b.click('#klist [data-km="saju"]'); await b.wait(500);
        const picked = await b.eval(`(()=>{const g=document.querySelector('#catgrid-flow');const bs=[...g.querySelectorAll('button')];const t=bs.find(x=>(x.dataset.cat||x.dataset.k||x.dataset.c)===${JSON.stringify(cat)})||bs[${JSON.stringify(['love','money','job','happy','family','future'])}.indexOf(${JSON.stringify(cat)})];if(!t)return 'nocat:'+bs.map(x=>JSON.stringify(x.dataset)).join('|');t.click();return 'ok'})()`);
        await b.wait(700);
        const dlg = await b.eval(`(()=>{const d=document.querySelector('.fn-cf');return d?d.innerText.slice(0,200):''})()`);
        if (dlg) { console.log('   dialog:', dlg.replace(/\s+/g, ' ')); await b.eval(`(()=>{const x=document.querySelector('.fn-cf [data-cf="1"]');if(x)x.click()})()`); await b.wait(500); }
        const form = await b.eval(`(()=>{if(document.querySelector('.step.result:not([hidden])'))return 'saved-birth';const r=document.querySelector('.step.form:not([hidden])');if(!r)return 'noform:'+[...document.querySelectorAll('.step:not([hidden]),.kv:not([hidden]),.cv:not([hidden]),.flow:not([hidden])')].map(e=>e.id||e.className).join('|');const set=(k,v)=>{const e=r.querySelector('[data-k="'+k+'"]');e.focus();e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};set('name','Test');set('date','1995.05.15');set('time','14:30');r.querySelector('[data-g="f"]').click();const s=r.querySelector('[data-submit]');if(s.disabled)return 'disabled';s.click();return 'ok'})()`);
        await b.wait(900);
        const res = await b.eval(`(()=>{const st=document.querySelector('.step.result:not([hidden])');if(!st)return {err:'noresult'};
          const sum=st.querySelector('.sum');const titles=[...st.querySelectorAll('details.rsec>summary')].map(s=>s.textContent.trim());
          st.querySelectorAll('details.rsec').forEach(d=>d.open=true);
          const w=st.querySelector('.tbl-wrap');return {k:sum.querySelector('.sum-k').textContent,head:sum.querySelector('.sum-line').textContent,sub:(sum.querySelector('.sum-sub')||{}).textContent||'',on:(sum.querySelector('.ax.on span')||{}).textContent||'',
            axes:[...sum.querySelectorAll('.ax span')].map(x=>x.textContent).join('/'),dup:titles.filter((t,i)=>titles.indexOf(t)!==i),n:titles.length,table:w?w.scrollWidth+'/'+w.clientWidth:'none'}})()`);
        console.log(lang, cat, picked, form, JSON.stringify(res));
        if (shots) {
          await b.eval(`document.querySelector('.step.result').scrollTop=0`); await b.wait(200);
          await b.shot(path.join(out, `res-${lang}-${cat}-top.png`));
          await b.eval(`(()=>{const st=document.querySelector('.step.result');const t=st.querySelector('table.saju');st.scrollTop=t.getBoundingClientRect().top+st.scrollTop-120})()`); await b.wait(200);
          await b.shot(path.join(out, `res-${lang}-${cat}-table.png`));
        }
        b.logs.slice(before).forEach(l => { if (!/favicon/.test(l)) console.log('   !', l.slice(0, 260)); });
        await b.eval(`(()=>{const x=document.querySelector('#r-next');if(x)x.click()})()`); await b.wait(400);
      }
    }
  } finally { await b.close(); srv.close(); }
})();
