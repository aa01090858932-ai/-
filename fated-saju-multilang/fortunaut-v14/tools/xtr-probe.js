// Find where xtr() gets a non-string: open Korean methods in a language with FN_DEBUG on and print the warnings with stacks.
// node xtr-probe.js <app dir> <lang> <km ids comma-separated>
const { serve, launch } = require('./cdp.js');
(async () => {
  const [,, dir, lang, ids] = process.argv;
  const srv = await serve(dir, 8786), b = await launch({ port: 9355 });
  try {
    await b.goto(`http://127.0.0.1:8786/index.html?lang=${lang}`, 900);
    await b.eval(`localStorage.setItem('fn-skipcheck','1');localStorage.setItem('fn-intro','1');localStorage.setItem('fn-birth',JSON.stringify({name:'Test',y:1995,m:5,d:15,lunar:false,leap:false,time:'14:30',gender:'f',place:'c:sel'}));1`);
    await b.goto(`http://127.0.0.1:8786/index.html?lang=${lang}`, 3000);
    await b.eval(`window.FN_DEBUG=1;window.__xw=[];const ow=console.warn;console.warn=(...a)=>{if(a[0]==='xtr: not a string')__xw.push(JSON.stringify(a[1]).slice(0,200)+' @ '+new Error().stack.split('\\n').slice(2,6).join(' | '));ow(...a)};1`);
    await b.eval(`document.querySelector('[data-copen]').click();1`); await b.wait(700);
    for (const id of ids.split(',')) {
      await b.eval(`(()=>{const k=document.querySelector('[data-km="${id}"]');if(k)k.click()})();1`); await b.wait(900);
      await b.eval(`(()=>{const s=document.querySelector('#kv-body [data-kstart]');if(s)s.click()})();1`); await b.wait(600);
      await b.eval(`(()=>{const body=document.querySelector('#kv-body');const bs=[...body.querySelectorAll('button')].filter(x=>!x.disabled);const go=bs.pop();if(go)go.click()})();1`); await b.wait(1000);
      console.log(id, JSON.stringify(await b.eval(`__xw.splice(0)`), null, 1));
      await b.eval(`(()=>{for(let i=0;i<4;i++){const k=document.querySelector('#kv');if(!k||k.hidden)break;document.querySelector('#kv-back').click()}})();1`); await b.wait(400);
    }
    b.logs.filter(l => /EXCEPTION/.test(l)).forEach(l => console.log('!', l.slice(0, 300)));
  } finally { await b.close(); srv.close(); }
})();
