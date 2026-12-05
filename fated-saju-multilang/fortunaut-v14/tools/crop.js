// node crop.js <in.webp> <out.webp> <sx> <sy> <sw> <sh> <outSize>
const { launch } = require('./cdp.js');
const fs = require('fs');
(async () => {
  const [,, inp, out, sx, sy, sw, sh, size] = process.argv;
  const src = 'data:image/webp;base64,' + fs.readFileSync(inp).toString('base64');
  const b = await launch({ port: 9341, width: 400, height: 400 });
  try {
    await b.goto('about:blank', 200);
    const url = await b.eval(`new Promise((res,rej)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=${+size};c.getContext('2d').drawImage(i,${+sx},${+sy},${+sw},${+sh},0,0,${+size},${+size});res(c.toDataURL('image/webp',0.92))};i.onerror=()=>rej('load');i.src=${JSON.stringify(src)}})`);
    fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
    console.log('wrote', out, fs.statSync(out).size);
  } finally { await b.close(); }
})();
