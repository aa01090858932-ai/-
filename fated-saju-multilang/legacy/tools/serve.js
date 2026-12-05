// Local preview: node tools/serve.js . 5178  then open http://localhost:5178
const http=require('http'),fs=require('fs'),path=require('path');
const dir=path.resolve(process.argv[2]),port=+process.argv[3]||5178;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
http.createServer((req,res)=>{
  const p=path.join(dir,decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/,'')||'saju-standalone.html');
  if(!p.startsWith(dir)){res.writeHead(403);return res.end()}
  fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);return res.end('not found')}res.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});res.end(b)});
}).listen(port,'127.0.0.1',()=>console.log('serving',dir,'on',port));
