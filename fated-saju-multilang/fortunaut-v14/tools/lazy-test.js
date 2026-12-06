// Web build: every language loads on its own (?lang=xx) and switching to the next one works.  node tools/lazy-test.js <web build dir>
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=process.argv[2];const T={'.js':'text/javascript','.css':'text/css','.html':'text/html','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.json':'application/json'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.startsWith('/_vercel/')){r.writeHead(404);return r.end()}let f=path.join(root,p);if(!fs.existsSync(f)||fs.statSync(f).isDirectory())f=path.join(root,'index.html');r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(8799);
(async()=>{const b=await chromium.launch();const L=['en','ko','ja','zh','my','fr','de','ru','es','pt','it','vi','id','ms','tl','th'];let bad=0;
for(const lg of L){const c=await b.newContext({locale:'en-US'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://localhost:8799/?lang='+lg,{waitUntil:'load'});await p.waitForTimeout(400);
const r=await p.evaluate(()=>({lang:LANG,full:!!(I18N[LANG]&&!I18N[LANG].lazy),loaded:FN_LAZY.loaded,title:document.querySelector('.brand-line,h1')?.textContent?.slice(0,30),xt:typeof XT!=='undefined'&&XT[LANG]?Object.keys(XT[LANG]).length:0}));
/* switch to next language through the menu path */
const nx=L[(L.indexOf(lg)+1)%L.length];await Promise.all([p.waitForNavigation({waitUntil:'load'}).catch(()=>null),p.evaluate(n=>{document.querySelector('[data-lang="'+n+'"]')?.click()||0},nx)]);await p.waitForTimeout(500);
const r2=await p.evaluate(()=>({lang:LANG,full:!!(I18N[LANG]&&!I18N[LANG].lazy)}));
const ok=r.lang===lg&&r.full&&r2.lang===nx&&r2.full&&!errs.filter(e=>!/favicon|404/.test(e)).length;if(!ok)bad++;
console.log(ok?'ok ':'BAD',lg,JSON.stringify(r),'->',nx,JSON.stringify(r2),errs.slice(0,2).join(' | '));await c.close()}
console.log(bad?bad+' bad':'all ok');await b.close();srv.close()})();
