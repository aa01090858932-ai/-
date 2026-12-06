// Keyboard check: a screen that opens takes focus, Tab stays inside, Esc closes and focus returns.  node tools/kbd-test.js <one-file preview.html>
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:375,height:812}});const u='file://'+process.argv[2]+'?lang=en';await p.goto(u);
await p.evaluate(()=>{localStorage.setItem('fn-intro','1');localStorage.setItem('fn-birth',JSON.stringify({name:'Minji',y:1995,m:5,d:15,lunar:false,leap:false,time:'14:30',gender:'f',place:'c:sel'}))});await p.goto(u);await p.waitForTimeout(1500);
const st=()=>p.evaluate(()=>({open:[...document.querySelectorAll('[role=dialog]')].filter(d=>!d.hidden&&getComputedStyle(d).display!=='none').map(d=>d.id||d.className),focus:(document.activeElement&&(document.activeElement.id||document.activeElement.className||document.activeElement.tagName))+'',inDialog:!!(document.activeElement&&document.activeElement.closest('[role=dialog]'))}));
const log=async n=>console.log(n.padEnd(28),JSON.stringify(await st()));
await log('home');
// keyboard: tab to first control
for(let i=0;i<3;i++)await p.keyboard.press('Tab');await log('home after 3 tabs');
await p.evaluate(()=>document.querySelector('[data-cstep="1"]').click());await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('[data-copen]').click());await p.waitForTimeout(700);await log('country open');
await p.evaluate(()=>document.querySelector('[data-wm]').click());await p.waitForTimeout(700);await log('intro open (kv)');
const seen=new Set();for(let i=0;i<40;i++){await p.keyboard.press('Tab');seen.add(await p.evaluate(()=>!!document.activeElement.closest('#kv')))}console.log('kv 40 tabs, focus left kv?',seen.has(false));await log('kv after 40 tabs');
await p.keyboard.press('Escape');await p.waitForTimeout(500);await log('after Esc');
await p.keyboard.press('Escape');await p.waitForTimeout(500);await log('after Esc 2');
await p.evaluate(()=>document.getElementById('menu-btn').click());await p.waitForTimeout(300);await log('menu open');
await p.keyboard.press('Escape');await p.waitForTimeout(300);await log('menu after Esc');
await p.evaluate(()=>{const s=document.querySelector('#search-btn,[data-ia*="search"]');s&&s.click()});await p.waitForTimeout(400);await log('search open');
await p.keyboard.press('Escape');await p.waitForTimeout(300);await log('search after Esc');
await b.close()})();
