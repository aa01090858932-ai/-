// Text overflow at 360px: home, a country page, every method result, MY and the menu, per language.  node tools/overflow-test.js <one-file preview.html> <lang,lang,…>
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const file=process.argv[2];
for(const lang of process.argv[3].split(',')){const p=await b.newPage({viewport:{width:360,height:780}});const u='file://'+file+'?lang='+lang;await p.goto(u);
await p.evaluate(()=>{localStorage.setItem('fn-intro','1');localStorage.setItem('fn-birth',JSON.stringify({name:'Minji',y:1995,m:5,d:15,lunar:false,leap:false,time:'14:30',gender:'f',place:'c:sel'}))});
const chk=async name=>{const r=await p.evaluate(()=>{const W=innerWidth,out=[];for(const e of document.querySelectorAll('body *')){if(!e.offsetParent&&getComputedStyle(e).position!=='fixed')continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden')continue;
  const b=e.getBoundingClientRect();if(b.width===0)continue;
  // element overflowing its own box horizontally with visible overflow, or sticking out of the viewport
  const sticks=b.right>W+1&&!e.closest('[style*="overflow"],.rcats,.xgrid,.hscroll,.ccar,.cdots');
  const clip=e.scrollWidth>e.clientWidth+2&&cs.overflowX==='visible'&&e.children.length===0&&e.textContent.trim();
  if(sticks||clip)out.push((sticks?'out ':'txt ')+e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:'')+' '+e.textContent.trim().slice(0,30))}
  return {hs:document.documentElement.scrollWidth>W,out:[...new Set(out)].slice(0,6)}});
 if(r.hs||r.out.length)console.log(lang,name,r.hs?'H-SCROLL':'',JSON.stringify(r.out))};
await p.goto(u);await p.waitForTimeout(1800);await chk('home');
await p.evaluate(()=>document.querySelector('[data-cstep="1"]').click());await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('[data-copen]').click());await p.waitForTimeout(700);await chk('country');
const wms=await p.evaluate(()=>[...document.querySelectorAll('[data-wm]')].map(e=>e.dataset.wm));
for(const wm of wms){await p.evaluate(w=>document.querySelector('[data-wm="'+w+'"]').click(),wm);await p.waitForTimeout(600);await p.evaluate(()=>{const s=document.querySelector('#kv-body [data-kstart]');s&&s.click()});await p.waitForTimeout(1000);await chk('res:'+wm);await p.evaluate(()=>{for(let i=0;i<3;i++){const k=document.getElementById('kv');if(k.hidden)break;document.getElementById('kv-back').click()}});await p.waitForTimeout(300)}
await p.goto(u);await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelector('.nav [data-nav="set"]').click());await p.waitForTimeout(600);await chk('my');
await p.goto(u);await p.waitForTimeout(1500);await p.evaluate(()=>document.getElementById('menu-btn').click());await p.waitForTimeout(400);await chk('menu');
await p.close();console.log(lang,'done')}
await b.close()})();
