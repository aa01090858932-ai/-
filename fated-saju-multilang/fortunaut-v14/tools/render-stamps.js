// Render the stamp SVGs to WebP (480x480, transparent) and a review sheet.
// node render-stamps.js <out dir for webp> <sheet png> [ids] [seed]
const { launch } = require('./cdp.js');
const fs = require('fs'), path = require('path');
delete require.cache[require.resolve('./stamps.js')];
const { stamp, ids } = require('./stamps.js');
(async () => {
  const [,, outDir, sheet, only, seedArg] = process.argv;
  const list = only && only !== 'all' ? only.split(',') : ids;
  fs.mkdirSync(outDir, { recursive: true });
  const svgDir = path.join(outDir, 'svg'); fs.mkdirSync(svgDir, { recursive: true });
  const b = await launch({ port: 9340, width: 1200, height: 900 });
  try {
    await b.goto('about:blank', 300);
    const out = {};
    for (const id of list) {
      const svg = stamp(id, seedArg ? +seedArg : 7);
      fs.writeFileSync(path.join(svgDir, `stamp-${id.toLowerCase()}.svg`), svg);
      const url = await b.eval(`new Promise((res,rej)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=480;c.height=480;c.getContext('2d').drawImage(i,0,0,480,480);res(c.toDataURL('image/webp',0.9))};i.onerror=()=>rej('svg load failed');i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(${JSON.stringify(svg)})})`);
      const f = path.join(outDir, `stamp-${id.toLowerCase()}.webp`);
      fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
      out[id] = url;
      console.log(id, fs.statSync(f).size, 'bytes');
    }
    if (sheet) {
      const cells = list.map(id => `<figure><img src="${out[id]}"><figcaption>${id}</figcaption></figure>`).join('');
      const html = `<html><body style="margin:0;font:12px sans-serif"><div style="display:grid;grid-template-columns:repeat(5,220px);gap:10px;padding:14px;background:#f4f1ea">${cells}</div><div style="display:grid;grid-template-columns:repeat(5,220px);gap:10px;padding:14px;background:#1e2740">${list.map(id => `<figure><img src="${out[id]}" style="width:110px"></figure>`).join('')}</div><style>figure{margin:0;text-align:center}img{width:210px;height:auto}</style></body></html>`;
      await b.eval(`document.open();document.write(${JSON.stringify(html)});document.close();1`);
      await b.wait(800);
      const h = await b.eval('document.body.scrollHeight');
      await b.send('Emulation.setDeviceMetricsOverride', { width: 1180, height: h, deviceScaleFactor: 1, mobile: false });
      await b.wait(300);
      await b.shot(sheet);
      console.log('sheet', sheet);
    }
    b.logs.forEach(l => console.log('!', l.slice(0, 200)));
  } finally { await b.close(); }
})();
