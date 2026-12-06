// Accessibility check with axe-core on 7 screens (home, country, intro, result, MY, passport, menu) at 375px.
// node tools/a11y-test.js <one-file preview.html> [lang]   (needs axe-core: npm i axe-core@4.10.2 next to this file or in NODE_PATH)
const {chromium}=require('playwright');const fs=require('fs');
const AXE=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const file=process.argv[2],lang=process.argv[3]||'ko';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:375,height:812}});
const u='file://'+file+'?lang='+lang;await p.goto(u);
await p.evaluate(()=>{localStorage.setItem('fn-intro','1');localStorage.setItem('fn-birth',JSON.stringify({name:'Minji',y:1995,m:5,d:15,lunar:false,leap:false,time:'14:30',gender:'f',place:'c:sel'}))});
const all={};
const run=async name=>{await p.addScriptTag({content:AXE}).catch(()=>{});const r=await p.evaluate(async()=>{const r=await axe.run(document,{resultTypes:['violations']});return r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,help:v.help,ex:v.nodes.slice(0,40).map(n=>n.target.join(' ')+' | '+(n.failureSummary||'').split('\n').slice(1,2).join(''))}))});
 for(const v of r){const k=v.id;if(!all[k])all[k]={...v,screens:[]};all[k].screens.push(name+':'+v.n);if(all[k].ex!==v.ex)all[k].ex.push(...v.ex.map(e=>name+' '+e))}};
await p.goto(u);await p.waitForTimeout(2000);await run('home');
await p.evaluate(()=>{const s=document.querySelector('[data-cstep="1"]');s&&s.click()});await p.waitForTimeout(500);await p.evaluate(()=>document.querySelector('[data-copen]').click());await p.waitForTimeout(800);await run('country');
await p.evaluate(()=>{const e=document.querySelector('[data-wm]');e&&e.click()});await p.waitForTimeout(700);await run('intro');
await p.evaluate(()=>{const s=document.querySelector('#kv-body [data-kstart]');s&&s.click()});await p.waitForTimeout(1500);await run('result');
await p.goto(u);await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelector('.nav [data-nav="set"]').click());await p.waitForTimeout(600);await run('my');
await p.goto(u);await p.waitForTimeout(1500);await p.evaluate(()=>{const e=document.querySelector('.nav [data-nav="pass"]')||document.querySelectorAll('.nav button')[2];e.click()});await p.waitForTimeout(600);await run('passport');
await p.goto(u);await p.waitForTimeout(1500);await p.evaluate(()=>document.getElementById('menu-btn').click());await p.waitForTimeout(400);await run('menu');
for(const v of Object.values(all).sort((a,b)=>({critical:0,serious:1,moderate:2,minor:3}[a.impact]-{critical:0,serious:1,moderate:2,minor:3}[b.impact]))){console.log(`${v.impact} ${v.id} [${v.screens.join(' ')}] ${v.help}`);v.ex.forEach(e=>console.log('    ',e.slice(0,220)))}
await b.close()})();
