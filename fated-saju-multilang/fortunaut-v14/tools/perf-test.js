// Load timing of a web build on a slow phone (4x CPU, 1.6 Mbps, 150 ms) for en, ko, fr.  node tools/perf-test.js <web build dir>
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');const root=process.argv[2];
const T={'.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png'};
const zlib=require('zlib');
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(p.startsWith('/_vercel/')){r.writeHead(200,{'content-type':'text/javascript'});return r.end('')}let f=path.join(root,p);if(!fs.existsSync(f)||fs.statSync(f).isDirectory())f=path.join(root,'index.html');r.writeHead(200,{'content-type':T[path.extname(f)]||'text/html','content-encoding':'gzip'});fs.createReadStream(f).pipe(zlib.createGzip()).pipe(r)}).listen(8813);
(async()=>{const b=await chromium.launch();for(const lang of ['en','ko','fr']){const c=await b.newContext({viewport:{width:375,height:812}});const p=await c.newPage();const s=await c.newCDPSession(p);
await s.send('Emulation.setCPUThrottlingRate',{rate:4});await s.send('Network.enable');await s.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6e6/8,uploadThroughput:750e3/8});
const t0=Date.now();await p.goto('http://127.0.0.1:8813/?lang='+lang,{waitUntil:'load'});const load=Date.now()-t0;
const m=await p.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];const fcp=performance.getEntriesByName('first-contentful-paint')[0];return {dcl:Math.round(n.domContentLoadedEventEnd),fcp:fcp?Math.round(fcp.startTime):null,long:performance.getEntriesByType('longtask')?.length}});
const lt=await p.evaluate(()=>new Promise(r=>{let tot=0;new PerformanceObserver(l=>{for(const e of l.getEntries())tot+=e.duration}).observe({type:'longtask',buffered:true});setTimeout(()=>r(Math.round(tot)),300)}));
console.log(lang,'load',load,'ms · DOMContentLoaded',m.dcl,'· first paint',m.fcp,'· long tasks total',lt,'ms');await c.close()}
await b.close();srv.close()})();
