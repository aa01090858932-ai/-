// Build the multilingual fated page from src/ + the original page it is based on.
// Usage (from the project folder):  node tools/build.js
// Outputs:
//   saju-multilang.html   page body for a claude.ai Artifact (publish with the 4 .webp images as separate files)
//   saju-standalone.html  complete HTML document with the 4 images embedded; open it directly in a browser
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/\r\n/g,'\n');

const orig=read('original-latest.html'),lines=orig.split('\n');
// head: everything after the original <title> line up to (not including) </style>
const styleEnd=lines.findIndex(l=>l.trim()==='</style>');
if(styleEnd<0)throw new Error('</style> not found in original-latest.html');
const head=lines.slice(1,styleEnd).join('\n');
// saju engine: from its comment line to the first line that is exactly '})();' (copied verbatim, never edited)
const s0=lines.findIndex(l=>l.startsWith('/* Saju (Four Pillars) core'));
const s1=lines.findIndex((l,i)=>i>s0&&l.trim()==='})();');
if(s0<0||s1<0)throw new Error('SAJU core not found in original-latest.html');
const saju=lines.slice(s0,s1+1).join('\n');
// lunar-javascript loader tag, kept verbatim
const lunar=lines.find(l=>l.startsWith('<script id="lunar-lib"'));
if(!lunar)throw new Error('lunar-lib tag not found');

const packs=['my','ko','ja','zh','en','extra'].map(l=>read(`src/i18n-${l}.js`)).join('\n');
let app=read('src/app.js');
app=app.replace('/*@@PLATFORM@@*/',()=>read('src/platform.js'));
if(!app.includes('/*@@I18N@@*/'))throw new Error('I18N marker missing in src/app.js');
app=app.replace('/*@@I18N@@*/',()=>packs);
if(!app.includes('/*@@KFORT@@*/'))throw new Error('KFORT marker missing in src/app.js');
app=app.replace('/*@@KFORT@@*/',()=>read('src/kfort.js'));
app=app.replace('/*@@CORE@@*/',()=>read('src/core.js'));
app=app.replace('/*@@WORLD@@*/',()=>read('src/world.js'));
app=app.replace('/*@@AUTH@@*/',()=>read('src/auth.js'));

const page='<title>Fortunaut</title>\n'+head+'\n'+read('src/extra.css')+'\n</style>\n\n'+
  read('src/markup.html')+'\n<script>\n'+saju+'\n\n'+app+'</script>\n'+lunar+'\n';
fs.writeFileSync(path.join(root,'saju-multilang.html'),page);

// meta / Open Graph for the hosted page (copy these into the deployed index.html head)
const META=['<meta name="description" content="Try fortune-telling from countries around the world, collect stamps, and get each country\'s reading of your fortune.">',
  '<meta property="og:title" content="Fortunaut · Your fortune, read by the world">',
  '<meta property="og:description" content="Korean saju, yut and more, with fortunes from 9 more countries on the way. Collect a stamp for every country.">',
  '<meta property="og:image" content="/og-image.png">','<meta property="og:type" content="website">','<meta name="twitter:card" content="summary_large_image">',
  '<link rel="icon" href="/logo-mark.webp">'].join('\n')+'\n';
fs.writeFileSync(path.join(root,'meta-og.html'),META);
// standalone: full document, images inlined as data URIs
let solo=page;
for(const img of ['logo-full.webp','mudang-kr.webp','mudang-face.webp','asia-map.webp','world-map.webp','stamp-kor.webp','stamp-jpn.webp','stamp-mmr.webp','stamp-ind.webp','stamp-chn.webp','stamp-tha.webp','stamp-vnm.webp','stamp-twn.webp','stamp-bgd.webp','stamp-phl.webp']){
  const uri='data:image/webp;base64,'+fs.readFileSync(path.join(root,img)).toString('base64');
  solo=solo.split(`src="${img}"`).join(`src="${uri}"`);
}
solo='<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+META+'<style>body{margin:0;padding:0}</style>\n</head>\n<body>\n'+solo+'</body>\n</html>\n';
fs.writeFileSync(path.join(root,'saju-standalone.html'),solo);
console.log(`built saju-multilang.html (${page.length} chars) and saju-standalone.html (${(solo.length/1024).toFixed(0)} KB)`);

// www/: the deployable web root (Vercel) and the Capacitor webDir for the store apps. Same page, images as files, PWA manifest + service worker.
const www=path.join(root,'www');fs.mkdirSync(www,{recursive:true});
const ASSETS=['logo-full.webp','logo-mark.webp','mudang-kr.webp','mudang-face.webp','asia-map.webp','world-map.webp','stamp-kor.webp','stamp-jpn.webp','stamp-mmr.webp','stamp-ind.webp','stamp-chn.webp','stamp-tha.webp','stamp-vnm.webp','stamp-twn.webp','stamp-bgd.webp','stamp-phl.webp','og-image.png','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
for(const f of ASSETS)fs.copyFileSync(path.join(root,f),path.join(www,f));
const PWA=['<meta name="chill-hosted" content="1">','<link rel="manifest" href="/manifest.webmanifest">','<meta name="theme-color" content="#fbf7ef">',
  '<meta name="apple-mobile-web-app-capable" content="yes">','<meta name="mobile-web-app-capable" content="yes">','<meta name="apple-mobile-web-app-title" content="Fortunaut">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="default">','<link rel="apple-touch-icon" href="/apple-touch-icon.png">'].join('\n')+'\n';
const SWREG='<script>if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost")&&!window.Capacitor){addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}))}</script>\n';
fs.writeFileSync(path.join(www,'index.html'),'<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<title>Fortunaut</title>\n'+META+PWA+'<style>body{margin:0;padding:0}</style>\n</head>\n<body>\n'+page+SWREG+'</body>\n</html>\n');
fs.writeFileSync(path.join(www,'manifest.webmanifest'),JSON.stringify({name:'Fortunaut',short_name:'Fortunaut',description:'Your fortune, read by the world',id:'/',start_url:'/?source=pwa',scope:'/',display:'standalone',orientation:'portrait',background_color:'#fbf7ef',theme_color:'#fbf7ef',lang:'en',categories:['lifestyle','entertainment'],
  icons:[{src:'/icon-192.png',sizes:'192x192',type:'image/png'},{src:'/icon-512.png',sizes:'512x512',type:'image/png'},{src:'/icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},null,2));
const ver=require('crypto').createHash('sha1').update(page).digest('hex').slice(0,10);
fs.writeFileSync(path.join(www,'sw.js'),`/* Fortunaut service worker: page = network first (fresh content, offline fallback); images and fonts = cache first. Version changes with every build. */
const V='fn-${ver}',SHELL=['/','/index.html',${ASSETS.filter(f=>/webp|png/.test(f)).map(f=>"'/"+f+"'").join(',')}];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{if(!res||!res.ok)throw new Error('bad');const cp=res.clone();caches.open(V).then(c=>c.put('/index.html',cp));return res}).catch(()=>caches.match('/index.html').then(h=>h||caches.match('/'))));return}
  const cacheable=u.origin===location.origin||/fonts\\.(googleapis|gstatic)\\.com|cdn\\.jsdelivr\\.net|unpkg\\.com/.test(u.host);
  if(cacheable)e.respondWith(caches.match(r,{ignoreSearch:true,ignoreVary:true}).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})))});
`);
console.log('built www/ (index.html, manifest, sw.js, '+ASSETS.length+' assets)');
