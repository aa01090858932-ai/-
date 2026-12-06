// Web build: after one online visit the chosen language still shows offline (service worker keeps the pack). Needs a copy of the build with the https check removed:  sed -i 's/location.protocol==="https:"/true/' <copy>/index.html; node tools/offline-test.js <copy>
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');const root=process.argv[2];
const T={'.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.startsWith('/_vercel/')){r.writeHead(404);return r.end()}let f=path.join(root,p);if(!fs.existsSync(f)||fs.statSync(f).isDirectory())f=path.join(root,'index.html');r.writeHead(200,{'content-type':T[path.extname(f)]||'text/html'});fs.createReadStream(f).pipe(r)}).listen(8796);
(async()=>{const b=await chromium.launch();const c=await b.newContext();const p=await c.newPage();
for(const lg of ['ko','fr']){
await p.goto('http://localhost:8796/?lang='+lg,{waitUntil:'load'});await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForTimeout(1500);
const keys=await p.evaluate(async()=>{const out=[];for(const n of await caches.keys()){const c=await caches.open(n);for(const r of await c.keys())if(r.url.includes('/i18n/'))out.push(r.url.split('/').pop())}return out});
await c.setOffline(true);await p.reload({waitUntil:'load'}).catch(e=>console.log('reload err',e.message));await p.waitForTimeout(500);
const r=await p.evaluate(()=>({lang:LANG,full:!L.lazy&&!L.partial}));console.log(lg,'cached:',keys.join(' '),'offline ->',JSON.stringify(r));await c.setOffline(false)}
await b.close();srv.close()})();
