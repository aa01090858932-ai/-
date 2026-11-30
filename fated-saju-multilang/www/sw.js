/* Fortunaut service worker: page = network first (fresh content, offline fallback); images and fonts = cache first. Version changes with every build. */
const V='fn-057fc60ac4',SHELL=['/','/index.html','/logo-full.webp','/logo-mark.webp','/mudang-kr.webp','/mudang-face.webp','/asia-map.webp','/world-map.webp','/stamp-kor.webp','/stamp-jpn.webp','/stamp-mmr.webp','/stamp-ind.webp','/stamp-chn.webp','/stamp-tha.webp','/stamp-vnm.webp','/stamp-twn.webp','/stamp-bgd.webp','/stamp-phl.webp','/og-image.png','/icon-192.png','/icon-512.png','/icon-maskable-512.png','/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{if(!res||!res.ok)throw new Error('bad');const cp=res.clone();caches.open(V).then(c=>c.put('/index.html',cp));return res}).catch(()=>caches.match('/index.html').then(h=>h||caches.match('/'))));return}
  const cacheable=u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net|unpkg\.com/.test(u.host);
  if(cacheable)e.respondWith(caches.match(r,{ignoreSearch:true,ignoreVary:true}).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})))});
