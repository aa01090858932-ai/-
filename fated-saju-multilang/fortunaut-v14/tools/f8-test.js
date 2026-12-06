// F8 check: Korean saju opens the method intro, start → form or result, topic tabs, back/home/edit paths.
// node tools/f8-test.js <bundled out dir> [lang]   (bundle first: node tools/bundle.js fortunaut <out>)
const {serve,launch}=require('./cdp.js');
const out=process.argv[2],lang=process.argv[3]||'ko';
(async()=>{const srv=await serve(out,8794);const api=await launch({width:375,height:812});let bad=0;
const chk=(n,v)=>{console.log((v?'ok   ':'FAIL ')+n);if(!v)bad++};
const st=()=>api.eval(`({kv:!document.querySelector('#kv').hidden,flow:!document.querySelector('#flow').hidden,step:document.querySelector('#flow').dataset.step,kt:document.querySelector('#kv-t').textContent,tabs:document.querySelectorAll('[data-rcat]').length,on:(document.querySelector('.rcat.on')||{}).dataset?.rcat||'',sec:document.querySelectorAll('#rpage .rsec').length})`);
await api.goto(`http://127.0.0.1:8794/?lang=${lang}`);await api.eval(`localStorage.clear()`);await api.goto(`http://127.0.0.1:8794/?lang=${lang}`,2500);
// 1 new visitor: open saju from Korean list
await api.eval(`openKr=()=>{};(document.querySelector('[data-km="saju"]')||{click(){}}).click()`);await api.wait(400);
let s=await st();if(!s.kv){await api.eval(`document.querySelector('#card')&&document.querySelector('#card').click()`);await api.wait(500);await api.click('[data-km="saju"]');await api.wait(400);s=await st()}
chk('saju opens method intro (kv) '+JSON.stringify(s),s.kv&&!s.flow);await api.shot(out+'/f8-intro.png');
await api.click('[data-kstart]');await api.wait(400);s=await st();chk('new visitor: start → birth form (step 3)',s.flow&&s.step==='3'&&!s.kv);
// fill form
await api.type('#flow [data-s="3"] [data-k="name"]','민지');await api.type('#flow [data-s="3"] [data-k="date"]','1995.05.15');await api.type('#flow [data-s="3"] [data-k="time"]','14:30');
await api.click('#flow [data-s="3"] .gbtn[data-g="f"]');await api.wait(200);await api.click('#flow [data-s="3"] [data-submit]');await api.wait(800);
s=await st();chk('submit → result with 6 tabs, love on '+JSON.stringify(s),s.step==='5'&&s.tabs===6&&s.on==='love'&&s.sec>0);await api.shot(out+'/f8-result.png');
await api.click('[data-rcat="money"]');await api.wait(400);s=await st();chk('money tab re-renders',s.on==='money'&&s.step==='5');
// back → intro
await api.click('#back');await api.wait(500);s=await st();chk('back from result → saju intro',s.kv&&!s.flow);
// returning visitor: start goes straight to result
await api.click('[data-kstart]');await api.wait(800);s=await st();chk('saved info: start → result directly',s.flow&&s.step==='5');
await api.click('#r-next');await api.wait(500);s=await st();chk('home button → home (no intro)',!s.kv&&!s.flow);
// edit from intro
await api.click('[data-km="saju"]');await api.wait(300);await api.click('#kv-body [data-kedit]');await api.wait(400);s=await st();chk('intro edit → form',s.flow&&s.step==='3');
await api.click('#back');await api.wait(400);s=await st();chk('back from form → intro',s.kv&&!s.flow);
chk('no page errors '+JSON.stringify(api.logs.filter(l=>/EXCEPTION/.test(l))),!api.logs.some(l=>/EXCEPTION/.test(l)));
await api.close();srv.close();console.log(bad?`--- ${bad} problem(s)`:'--- all ok');process.exitCode=bad?1:0})();
