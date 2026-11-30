const {chromium}=require('playwright');
const star4=(x,y,s)=>`<path d="M${x} ${y-s}Q${x+s*.18} ${y-s*.18} ${x+s} ${y}Q${x+s*.18} ${y+s*.18} ${x} ${y+s}Q${x-s*.18} ${y+s*.18} ${x-s} ${y}Q${x-s*.18} ${y-s*.18} ${x} ${y-s}Z"/>`;
const star5=(x,y,s)=>{let d='';for(let i=0;i<10;i++){const r=i%2?s*.42:s,a=-Math.PI/2+i*Math.PI/5;d+=(i?'L':'M')+(x+Math.cos(a)*r).toFixed(1)+' '+(y+Math.sin(a)*r).toFixed(1)}return `<path d="${d}Z"/>`};
/* each icon: solid ink shapes, with knock-outs drawn in black inside a mask (like the carved lines of a rubber stamp) */
const ICON={
 CHN:{ink:`<rect x="78" y="108" width="84" height="74" rx="6"/><path d="M74 104h92v12H74z"/>
   <g stroke-width="8" stroke-linecap="round" stroke="currentColor"><path d="M92 102 86 66M108 100 106 52M124 100V46M140 100 144 56M154 102 162 72"/></g>
   <circle cx="106" cy="50" r="6"/><circle cx="162" cy="70" r="5"/>
   <path d="M44 196c8-12 22-12 28 0 6-12 20-12 26 0z M142 196c8-12 22-12 28 0 6-12 20-12 26 0z"/>`,
   cut:`<text x="120" y="164" font-size="44" font-weight="900" text-anchor="middle" font-family="Noto Serif SC,serif">签</text><path d="M84 122h72" stroke-width="4" stroke="#000"/>`},
 THA:{ink:`<path d="M120 40 66 104h108z"/><path d="M62 104 46 92M178 104 194 92" stroke-width="8" stroke-linecap="round" stroke="currentColor"/>
   <path d="M114 40c0-12 12-14 12-4v6h-12z"/><rect x="60" y="104" width="120" height="14"/>
   <rect x="68" y="118" width="14" height="62"/><rect x="158" y="118" width="14" height="62"/><rect x="92" y="126" width="56" height="54"/>
   <rect x="52" y="180" width="136" height="12"/><rect x="60" y="194" width="120" height="8"/>`,
   cut:`<path d="M120 62 94 94h52z" stroke="#000" stroke-width="5" fill="none"/><path d="M108 180v-26q12-14 24 0v26z"/>`},
 VNM:{ink:`<path d="M120 38 48 112q72 18 144 0z"/>
   <path d="M120 198c-20-14-24-36 0-54 24 18 20 40 0 54z"/><path d="M120 198c-30 2-48-18-46-38 22 2 38 18 46 38z"/><path d="M120 198c30 2 48-18 46-38-22 2-38 18-46 38z"/>
   <rect x="58" y="200" width="124" height="7" rx="3"/>`,
   cut:`<g stroke="#000" stroke-width="4" fill="none"><path d="M120 46 92 112M120 46v68M120 46l28 66"/><path d="M78 100q42 10 84 0"/></g><path d="M120 190c-10-10-12-24 0-36" stroke="#000" stroke-width="3" fill="none"/>`},
 TWN:{ink:`<rect x="116" y="30" width="8" height="12"/><rect x="98" y="42" width="44" height="8" rx="2"/><path d="M98 50q-20 26 0 52h44q20-26 0-52z"/><rect x="98" y="102" width="44" height="8" rx="2"/><rect x="116" y="110" width="8" height="12"/>
   <path d="M58 194c-12-40 10-66 52-62-16 18-20 42-6 64z"/><path d="M182 194c12-40-10-66-52-62 16 18 20 42 6 64z"/><rect x="48" y="196" width="144" height="8" rx="3"/>`,
   cut:`<g stroke="#000" stroke-width="4" fill="none"><path d="M120 52v48M108 54q-8 22 0 44M132 54q8 22 0 44"/></g><path d="M150 140c-10 16-10 36 0 52" stroke="#000" stroke-width="5" fill="none"/>`},
 BGD:{ink:`<path d="M120 54c-18 30-18 66 0 92 18-26 18-62 0-92z"/><path d="M120 146c-30-6-48-32-44-62 24 8 40 34 44 62z"/><path d="M120 146c30-6 48-32 44-62-24 8-40 34-44 62z"/>
   <path d="M120 150c-36 8-64-6-72-32 30-2 54 12 72 32z"/><path d="M120 150c36 8 64-6 72-32-30-2-54 12-72 32z"/>
   <path d="M50 172q12-12 24 0t24 0 24 0 24 0 24 0 24 0" stroke-width="8" fill="none" stroke="currentColor" stroke-linecap="round"/>
   <path d="M66 192q12-12 24 0t24 0 24 0 24 0 24 0" stroke-width="8" fill="none" stroke="currentColor" stroke-linecap="round"/>`,
   cut:`<g stroke="#000" stroke-width="3.5" fill="none"><path d="M120 66v70M98 98q8 24 20 42M142 98q-8 24-20 42"/></g>`},
 PHL:{ink:`<circle cx="120" cy="122" r="32"/>
   ${[0,45,90,135,180,225,270,315].map(a=>{const r=Math.PI*a/180,c=Math.cos(r),s=Math.sin(r),p=(d,w)=>[(120+c*d-s*w).toFixed(1),(122+s*d+c*w).toFixed(1)].join(' ');return `<path d="M${p(40,-7)}L${p(70,0)}L${p(40,7)}Z"/>`}).join('')}
   ${star5(120,46,14)}${star5(62,190,13)}${star5(178,190,13)}`,
   cut:`<circle cx="120" cy="122" r="20" stroke="#000" stroke-width="4" fill="none"/>`}};
const DATA=[['CHN','CHINA','#b63a31'],['THA','THAILAND','#7552ad'],['VNM','VIETNAM','#558c3a'],['TWN','TAIWAN','#2f8fc4'],['BGD','BANGLADESH','#9e4469'],['PHL','PHILIPPINES','#3a5aaf']];
const svg=(id,name,c)=>{const n=name.length,fs=n>10?17:n>8?20:24,ls=n>10?1:n>8?2:4.5;return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 240 240" style="color:${c}">
 <defs><path id="top" d="M48 120 A72 72 0 0 1 192 120"/><path id="bot" d="M28 120 A92 92 0 0 0 212 120"/>
  <mask id="m"><rect width="240" height="240" fill="#fff"/><g transform="translate(120 122) scale(.73) translate(-120 -120)" fill="#000">${ICON[id].cut}</g></mask></defs>
 <circle cx="120" cy="120" r="112" fill="none" stroke="${c}" stroke-width="7"/>
 <circle cx="120" cy="120" r="100" fill="none" stroke="${c}" stroke-width="3"/>
 <text font-family="Josefin Sans,sans-serif" font-weight="700" font-size="${fs}" letter-spacing="${ls}" fill="${c}" stroke="${c}" stroke-width=".9" text-anchor="middle"><textPath href="#top" startOffset="50%">${name}</textPath></text>
 <text font-family="Josefin Sans,sans-serif" font-weight="700" font-size="15" letter-spacing="2.5" fill="${c}" stroke="${c}" stroke-width=".5" text-anchor="middle" dy="-7"><textPath href="#bot" startOffset="50%">STAMPED</textPath></text>
 <g fill="${c}">${star4(38,128,9)}${star4(202,128,9)}</g>
 <g mask="url(#m)"><g transform="translate(120 122) scale(.73) translate(-120 -120)" fill="${c}">${ICON[id].ink}</g></g></svg>`};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:480,height:480}});
 for(const [id,name,c] of DATA){
  await p.setContent(`<html><head><link href="https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@700&family=Noto+Serif+SC:wght@900&display=swap" rel="stylesheet"><style>html,body{margin:0;background:transparent}</style></head><body>${svg(id,name,c)}</body></html>`);
  await p.waitForTimeout(900);await p.locator('svg').screenshot({path:`raw-${id}.png`,omitBackground:true})}
 await b.close();console.log('done')})();
