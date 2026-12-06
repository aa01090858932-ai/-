// Build the deployable website (Vercel) from the app source.
// node tools/web-build.js <app dir> <out dir> [--public [--site=https://launch.address]]
//   Default is a PRE-LAUNCH build: search engines are told not to index it (meta robots, X-Robots-Tag, robots.txt).
//   --public drops those three for the real launch.
// The page is the same single file as the artifact (language packs inlined) plus:
//   chill-hosted meta (turns on share links, analytics events, real login when AUTH_CFG is filled),
//   Vercel Web Analytics loader, Open Graph tags, PWA manifest + icons, service worker.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const [,, dir, out, ...flags] = process.argv;
if (!dir || !out) { console.error('usage: node tools/web-build.js <app dir> <out dir> [--public]'); process.exit(1); }
const PUBLIC = flags.includes('--public');
/* --site=https://example.com (the launch address): with --public adds hreflang links, og:url and sitemap.xml */
const SITE = ((flags.find(f => f.startsWith('--site=')) || '').slice(7)).replace(/\/+$/, '');
if (SITE && !/^https:\/\/[a-z0-9.-]+$/i.test(SITE)) throw new Error('--site must look like https://example.com');
const WEB = path.join(__dirname, '..', 'web');

fs.rmSync(out, { recursive: true, force: true });
execFileSync(process.execPath, [path.join(__dirname, 'bundle.js'), dir, out], { stdio: 'ignore' });
fs.rmSync(path.join(out, 'world-map.webp'), { force: true });   // not used by the page
for (const f of fs.readdirSync(WEB)) if (/\.(png|webp|svg|jpg)$/.test(f)) fs.copyFileSync(path.join(WEB, f), path.join(out, f));

let html = fs.readFileSync(path.join(out, 'index.html'), 'utf8');

/* Language packs: only English stays inlined (the fallback every screen needs). Every other pack (ko, ja, zh, my and fr, de, ru, …:
   a full pack plus, where it exists, its x- sentence file) is served as a file and only the visitor's language is loaded, by a small
   loader that picks the language the same way pickLang() in the app does. Languages not loaded get a stub {lazy:true}, so switching
   to one reloads the page (applyLang in the app). File URLs carry a content hash, so a changed pack is never served from an old cache. */
const INLINE = ['en'];
const blocks = [...html.matchAll(/<script>\/\* i18n\/((?:x-)?([a-z]+))\.js \*\/\n[\s\S]*?<\/script>/g)];
const lazyBlocks = blocks.filter(m => !INLINE.includes(m[2]));
const LAZY = [...new Set(lazyBlocks.map(m => m[2]))];
if (LAZY.length < 15) throw new Error('expected 15 lazily loaded languages, found ' + LAZY.length);
fs.mkdirSync(path.join(out, 'i18n'), { recursive: true });
const FILES = {};
for (const m of lazyBlocks) {
  const src = fs.readFileSync(path.join(dir, 'i18n', m[1] + '.js'));
  fs.writeFileSync(path.join(out, 'i18n', m[1] + '.js'), src);
  (FILES[m[2]] = FILES[m[2]] || []).push('/i18n/' + m[1] + '.js?v=' + crypto.createHash('sha1').update(src).digest('hex').slice(0, 8));
}
const ALL = ['my', 'ko', 'ja', 'zh', 'en', ...LAZY.filter(c => !['my', 'ko', 'ja', 'zh'].includes(c))];
const LOADER = `<script>/* language loader (web build) */
(function(){var ALL=${JSON.stringify(ALL)},F=${JSON.stringify(FILES)},ok=function(c){return ALL.indexOf(c)>=0},c=null;
try{c=new URLSearchParams(location.search).get('lang')}catch(e){}
if(!ok(c)){try{c=localStorage.getItem('fated-lang')}catch(e){c=null}}
if(!ok(c)){c=null;var ls=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''];
for(var i=0;i<ls.length;i++){var lo=String(ls[i]).toLowerCase(),k=lo.indexOf('fil')===0?'tl':lo.slice(0,2);if(ok(k)){c=k;break}}}
var full=Object.keys(F);window.FN_LAZY={full:full,loaded:F[c]?c:null};
for(var j=0;j<full.length;j++)if(full[j]!==c)I18N[full[j]]={htmlLang:full[j],lazy:true};
if(F[c])document.write(F[c].map(function(u){return '<script src="'+u+'"><\\/script>'}).join(''));})();
</script>`;
/* lunar-calendar library from our own site instead of jsDelivr/unpkg: no outside request before consent (B4). Same file, same SRI hash. */
const LUNAR = /<script id="lunar-lib"[^>]*><\/script>/;
if (!LUNAR.test(html)) throw new Error('lunar-lib script tag not found');
fs.mkdirSync(path.join(out, 'vendor'), { recursive: true });
fs.copyFileSync(path.join(WEB, 'vendor', 'lunar-1.7.3.js'), path.join(out, 'vendor', 'lunar-1.7.3.js'));
const sri = 'sha384-' + crypto.createHash('sha384').update(fs.readFileSync(path.join(WEB, 'vendor', 'lunar-1.7.3.js'))).digest('base64');
html = html.replace(LUNAR, `<script id="lunar-lib" async src="/vendor/lunar-1.7.3.js" integrity="${sri}"></script>`);
/* fonts from our own site too (B4): fetched from Google at build time; if that fails the Google links stay */
const fontMap = JSON.parse(execFileSync(process.execPath, [path.join(__dirname, 'self-host-fonts.js'), out], { stdio: ['ignore', 'pipe', 'inherit'] }).toString() || '{}');
for (const [g, local] of Object.entries(fontMap)) html = html.split(g).join(local);
if (Object.keys(fontMap).length) html = html.replace('<link rel="preconnect" href="https://fonts.googleapis.com">\n', '');
/* the font stylesheet (about 100 KB: unicode-range slices for CJK) must not hold up the first paint: load it without blocking, text shows in the system font until it arrives */
html = html.replace(/<link rel="stylesheet" href="(\/fonts\/f-[a-z0-9]+\.css)">/g, (m, u) => `<link rel="preload" as="style" href="${u}"><link rel="stylesheet" href="${u}" media="print" onload="this.media='all'"><noscript><link rel="stylesheet" href="${u}"></noscript>`);
/* privacy policy (ko, en): the website no longer contacts Google Fonts or the jsDelivr/unpkg CDN, so their transfer rows go */
const ROWS = [/<tr><td>jsDelivr[^\n]*?<\/tr>\n?/g];
if (Object.keys(fontMap).length) ROWS.push(/<tr><td>Google LLC[^\n]*?Google Fonts[^\n]*?<\/tr>\n?/g);
for (const re of ROWS) { const n = (html.match(re) || []).length; if (n !== 2) throw new Error('expected 2 policy rows (ko, en) for ' + re); html = html.replace(re, ''); }
let first = true;
for (const m of lazyBlocks) { html = html.replace(m[0], first ? LOADER : ''); first = false; }
const HEAD = [
  '<base href="/">',   /* hosted screens get paths like /c/kor; keep relative image paths at the site root */
  '<meta name="chill-hosted" content="1">',
  PUBLIC ? '' : '<meta name="robots" content="noindex,nofollow">',
  '<meta name="description" content="Traditional fortunes from 10 Asian countries in one place. Free, no login needed. Collect a passport stamp for every country.">',
  '<meta property="og:title" content="Fortunaut · Your fortune, read by the world">',
  '<meta property="og:description" content="Saju, omikuji, Jyotisha and more: traditional fortunes from 10 Asian countries, free. Collect a stamp for every country.">',
  '<meta property="og:image" content="/og-image.jpg">', '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">', '<meta property="og:type" content="website">', '<meta name="twitter:card" content="summary_large_image">',
  '<link rel="icon" href="/logo-mark.webp">', '<link rel="manifest" href="/manifest.webmanifest">', '<meta name="theme-color" content="#fbf7ef">',
  '<meta name="apple-mobile-web-app-capable" content="yes">', '<meta name="mobile-web-app-capable" content="yes">', '<meta name="apple-mobile-web-app-title" content="Fortunaut">',
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
  /* Vercel Web Analytics: the app calls window.va('event', …); the script only counts once Web Analytics is switched on for the project */
  '<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)}</script><script defer src="/_vercel/insights/script.js"></script>'
];
/* search engines (public launch with a known address): one URL per language, ?lang=xx, the page picks that language first */
const HL = { tl: 'fil' };
const urlFor = c => `${SITE}/?lang=${c}`;
/* no fixed canonical: every ?lang= address is served by this one file, and a canonical to / would mark the languages as duplicates */
if (PUBLIC && SITE) HEAD.push(`<meta property="og:url" content="${SITE}/">`,
  ...ALL.map(c => `<link rel="alternate" hreflang="${HL[c] || c}" href="${urlFor(c)}">`), `<link rel="alternate" hreflang="x-default" href="${SITE}/">`);
else if (PUBLIC) console.warn('web build: --public without --site=https://…: no hreflang links or sitemap');
if (html.split('<title>Fortunaut</title>').length !== 2) throw new Error('expected one <title>Fortunaut</title>');
html = html.replace('<title>Fortunaut</title>', '<title>Fortunaut</title>\n' + HEAD.filter(Boolean).join('\n'));
html = html.replace(/^<!doctype html><html>/i, '<!doctype html><html lang="en">');
/* without JavaScript the app cannot run: say so (and what the site is) instead of an empty page */
const NOSCRIPT = '<noscript><div style="max-width:430px;margin:40px auto;padding:0 20px;font:16px/1.6 system-ui,sans-serif;color:#1d2b4f"><h1 style="font-size:22px">Fortunaut</h1><p>Traditional fortunes from 10 Asian countries in one place. Please turn on JavaScript to use this site.</p></div></noscript>';
if (html.split('<div class="app"').length !== 2) throw new Error('expected one .app');
html = html.replace('<div class="app"', NOSCRIPT + '\n<div class="app"');
const SWREG = '<script>if("serviceWorker" in navigator&&location.protocol==="https:"&&!window.Capacitor){addEventListener("load",()=>{navigator.serviceWorker.register("/sw.js").catch(()=>{});navigator.serviceWorker.ready.then(r=>{const u=[...document.querySelectorAll(\'script[src^="/i18n/"]\')].map(s=>s.getAttribute("src"));if(u.length&&r.active)r.active.postMessage({keep:u})}).catch(()=>{})})}</script>\n';
if (html.split('</body>').length !== 2) throw new Error('expected one </body>');
html = html.replace('</body>', SWREG + '</body>');
fs.writeFileSync(path.join(out, 'index.html'), html);

fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify({
  name: 'Fortunaut', short_name: 'Fortunaut', description: 'Your fortune, read by the world', id: '/', start_url: '/?source=pwa', scope: '/',
  display: 'standalone', orientation: 'portrait', background_color: '#fbf7ef', theme_color: '#fbf7ef', lang: 'en', categories: ['lifestyle', 'entertainment'],
  icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }]
}, null, 2));

/* service worker: page network-first (fresh, offline fallback); images, fonts and the lunar library cache-first. Version = content hash. */
/* precache what the page shows; not the share image or the home-screen icons, which visitors never see in the page */
const assets = fs.readdirSync(out).filter(f => /\.(webp|png)$/.test(f) && !/^(og-image|icon-|apple-touch-icon)/.test(f)).sort();
const ver = crypto.createHash('sha1').update(html).digest('hex').slice(0, 10);
fs.writeFileSync(path.join(out, 'sw.js'), `/* Fortunaut service worker. Version changes with every build. */
const V='fn-${ver}',SHELL=['/',${assets.map(f => `'/${f}'`).join(',')}];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* the page sends the language pack it loaded before this worker took over, so the next offline visit has it too */
self.addEventListener('message',e=>{const k=e.data&&e.data.keep;if(Array.isArray(k))e.waitUntil(caches.open(V).then(c=>Promise.all(k.filter(u=>/^\\/i18n\\/[a-z-]+\\.js\\?v=[0-9a-f]+$/.test(u)).map(u=>c.match(u).then(h=>h||c.add(u))))).catch(()=>{}))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.pathname.startsWith('/_vercel/'))return;
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{if(!res||!res.ok)throw new Error('bad');const cp=res.clone();caches.open(V).then(c=>c.put('/',cp));return res}).catch(()=>caches.match('/')));return}
  const cacheable=u.origin===location.origin||/fonts\\.(googleapis|gstatic)\\.com|cdn\\.jsdelivr\\.net|unpkg\\.com/.test(u.host);
  if(cacheable)e.respondWith(caches.match(r,{ignoreSearch:true,ignoreVary:true}).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})))});
`);

fs.writeFileSync(path.join(out, 'robots.txt'), PUBLIC ? 'User-agent: *\nAllow: /\n' + (SITE ? `Sitemap: ${SITE}/sitemap.xml\n` : '') : 'User-agent: *\nDisallow: /\n');
if (PUBLIC && SITE) {
  const alts = ALL.map(c => `<xhtml:link rel="alternate" hreflang="${HL[c] || c}" href="${urlFor(c)}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/>`;
  const today = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    [`${SITE}/`, ...ALL.map(urlFor)].map(u => `<url><loc>${u.replace(/&/g, '&amp;')}</loc><lastmod>${today}</lastmod>${alts}</url>`).join('\n') + '\n</urlset>\n');
}
const headers = [
  { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
  { source: '/fonts/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
  /* language packs are loaded as /i18n/<file>.js?v=<content hash> and the lunar file name carries its version, so both can be kept for a year */
  { source: '/i18n/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
  { source: '/vendor/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
  { source: '/manifest.webmanifest', headers: [{ key: 'Content-Type', value: 'application/manifest+json' }] }
];
/* basic security headers for every path; the page uses no camera, microphone, location or payment, and is not meant to be framed by other sites */
headers.push({ source: '/(.*)', headers: [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" }] });
if (!PUBLIC) headers.push({ source: '/(.*)', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] });
/* hosted screens live at paths like /c/kor: a reload or shared link must still get the page (files win over rewrites, paths with a dot are files) */
const rewrites = [{ source: '/:path([^.]*)', destination: '/index.html' }];
fs.writeFileSync(path.join(out, 'vercel.json'), JSON.stringify({ rewrites, headers }, null, 2));
console.log(`web build (${PUBLIC ? 'public' : 'pre-launch, noindex'}): ${out} · index.html ${html.length} chars · ${assets.length} images · sw ${ver}`);
