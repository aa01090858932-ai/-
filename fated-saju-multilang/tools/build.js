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

const packs=['my','ko','ja','zh','en'].map(l=>read(`src/i18n-${l}.js`)).join('\n');
let app=read('src/app.js');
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
for(const img of ['logo-full.webp','mudang-kr.webp','mudang-face.webp','asia-map.webp','world-map.webp','stamp-kor.webp','stamp-jpn.webp','stamp-mmr.webp','stamp-ind.webp']){
  const uri='data:image/webp;base64,'+fs.readFileSync(path.join(root,img)).toString('base64');
  solo=solo.split(`src="${img}"`).join(`src="${uri}"`);
}
solo='<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+META+'<style>body{margin:0;padding:0}</style>\n</head>\n<body>\n'+solo+'</body>\n</html>\n';
fs.writeFileSync(path.join(root,'saju-standalone.html'),solo);
console.log(`built saju-multilang.html (${page.length} chars) and saju-standalone.html (${(solo.length/1024).toFixed(0)} KB)`);
