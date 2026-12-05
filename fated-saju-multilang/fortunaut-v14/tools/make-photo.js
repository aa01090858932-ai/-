// Resize / crop a photo to WebP in headless Edge (canvas.toDataURL('image/webp')).
// node make-photo.js <src dir> <src file> <out file> <outW> <outH> [sx sy sw sh] [quality]
const { serve, launch } = require('./cdp.js');
const fs = require('fs');
(async () => {
  const [,, dir, file, out, ow, oh, sx, sy, sw, sh, q = '0.82'] = process.argv;
  const srv = await serve(dir, 8792), b = await launch({ port: 9361 });
  try {
    await b.goto('http://127.0.0.1:8792/' + encodeURIComponent(file), 800);
    const r = await b.eval(`(async()=>{const img=document.querySelector('img')||Object.assign(new Image(),{src:location.href});await img.decode();
      const W=${+ow},H=${+oh},c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingQuality='high';
      const s=${sx === undefined ? 'null' : `[${+sx},${+sy},${+sw},${+sh}]`}||[0,0,img.naturalWidth,img.naturalHeight];
      x.drawImage(img,s[0],s[1],s[2],s[3],0,0,W,H);return {nw:img.naturalWidth,nh:img.naturalHeight,data:c.toDataURL('image/webp',${+q})}})()`);
    const buf = Buffer.from(r.data.split(',')[1], 'base64');
    fs.writeFileSync(out, buf);
    console.log(`source ${r.nw}x${r.nh} → ${out} ${ow}x${oh}, ${buf.length} bytes`);
  } finally { await b.close(); srv.close(); }
})();
