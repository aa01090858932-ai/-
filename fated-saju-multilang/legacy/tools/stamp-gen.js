const {chromium}=require('playwright');
const star4=(x,y,s)=>`<path d="M${x} ${y-s}Q${x+s*.18} ${y-s*.18} ${x+s} ${y}Q${x+s*.18} ${y+s*.18} ${x} ${y+s}Q${x-s*.18} ${y+s*.18} ${x-s} ${y}Q${x-s*.18} ${y-s*.18} ${x} ${y-s}Z"/>`;
const star5=(x,y,s)=>{let d='';for(let i=0;i<10;i++){const r=i%2?s*.42:s,a=-Math.PI/2+i*Math.PI/5;d+=(i?'L':'M')+(x+Math.cos(a)*r).toFixed(1)+' '+(y+Math.sin(a)*r).toFixed(1)}return `<path d="${d}Z"/>`};
/* each icon: solid ink shapes, with knock-outs drawn in black inside a mask (like the carved lines of a rubber stamp) */
const ICON={
 CHN:{/* Great Wall with a big watchtower, lantern with 福 */ink:`<path d="M20 196 Q70 160 120 174 T222 168 V206 H20Z" opacity=".3"/>
   <path d="M22 182 L96 138 L150 150 L216 112 L220 130 L152 168 L98 156 L28 200Z"/>
   ${[0,1,2,3,4,5,6].map(k=>{const x=28+k*10,y=178-k*6;return `<rect x="${x}" y="${y-10}" width="6" height="10"/>`}).join('')}
   ${[0,1,2,3,4,5].map(k=>{const x=156+k*10,y=146-k*5.8;return `<rect x="${x}" y="${y-10}" width="6" height="10"/>`}).join('')}
   <path d="M104 146h40v-46h-40z"/><path d="M96 102h56l-10-14h-36z"/><path d="M110 88h28l-6-10h-16z"/>
   <rect x="64" y="40" width="5" height="10"/><path d="M46 50h40q9 25 0 50h-40q-9-25 0-50z"/><rect x="53" y="100" width="26" height="6"/><path d="M66 106v12" stroke="currentColor" stroke-width="4"/>`,
   cut:`<text x="66" y="86" font-size="26" font-weight="900" text-anchor="middle" font-family="Noto Serif SC,serif">福</text><path d="M118 146v-22q6-8 12 0v22z"/><g stroke="#000" stroke-width="3"><path d="M108 116h32"/></g>`},
 THA:{/* Thai elephant in front of a Sala Thai roof */ink:`<path d="M120 30 82 66h76z"/><path d="M80 66 66 58M160 66 174 58" stroke-width="7" stroke-linecap="round" stroke="currentColor"/><rect x="88" y="66" width="64" height="10"/>
   <path d="M70 120q0-34 44-36h34q34 2 38 36v34h-14v34h-18v-30h-34v30h-18v-34q-8 0-14-6"/>
   <path d="M78 120q-30 6-26 40 2 14 14 12 10-2 8-12-14 0-10-14 2-12 18-14z"/>
   <path d="M84 96q-16 6-12 30l16 6z"/>`,
   cut:`<circle cx="92" cy="110" r="4"/><path d="M108 92h46v22h-46z" stroke="#000" stroke-width="3" fill="none"/><path d="M120 103h22" stroke="#000" stroke-width="3"/>`},
 VNM:{/* conical hat over Ha Long Bay karst peaks and a junk boat */ink:`<path d="M120 26 52 92q68 16 136 0z"/>
   <path d="M40 176c6-30 14-52 22-52s12 20 14 30c4-22 10-40 18-40s14 26 16 62z"/><path d="M146 176c4-24 10-44 18-44s12 18 14 26c4-18 8-30 14-30 8 0 12 28 14 48z"/>
   <path d="M96 168h50l-8 12H104z"/><path d="M110 166V122l22 14-22 6 22 12-22 8z"/>
   <path d="M34 192q10-8 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" stroke-width="6" fill="none" stroke="currentColor" stroke-linecap="round"/>`,
   cut:`<g stroke="#000" stroke-width="4" fill="none"><path d="M120 34 96 92M120 34v60M120 34l24 58"/><path d="M68 84q52 12 104 0"/></g>`},
 TWN:{/* Taipei 101 with plum blossoms and a moon block */ink:`<rect x="117" y="18" width="6" height="22"/><path d="M110 40h20l-2 12h-16z"/>
   ${[0,1,2,3,4,5,6,7].map(k=>{const y=52+k*15;return `<path d="M104 ${y}h32l6 12h-44z"/>`}).join('')}
   <path d="M96 172h48v22H96z"/><path d="M82 194h76v8H82z"/>
   ${[[56,96],[184,96],[62,152],[178,152]].map(([x,y])=>[0,72,144,216,288].map(a=>{const r=Math.PI*a/180;return `<circle cx="${(x+Math.cos(r)*9).toFixed(1)}" cy="${(y+Math.sin(r)*9).toFixed(1)}" r="7"/>`}).join('')).join('')}`,
   cut:`${[[56,96],[184,96],[62,152],[178,152]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5"/>`).join('')}<g stroke="#000" stroke-width="2.5">${[0,1,2,3,4,5,6,7].map(k=>`<path d="M112 ${58+k*15}h16"/>`).join('')}</g>`},
 BGD:{/* National Martyrs' Memorial (seven triangular planes) with a shapla and শুভ */ink:`<path d="M120 30 106 128h28z"/><path d="M100 70 90 128h14z"/><path d="M140 70 150 128h-14z"/><path d="M82 96 76 128h12z"/><path d="M158 96 164 128h-12z"/><path d="M66 112 62 128h10z"/><path d="M174 112 178 128h-10z"/>
   <rect x="50" y="128" width="140" height="6"/>
   <path d="M120 142c-10 16-10 32 0 44 10-12 10-28 0-44z"/><path d="M120 186c-18-2-30-16-28-34 14 4 24 18 28 34z"/><path d="M120 186c18-2 30-16 28-34-14 4-24 18-28 34z"/>
   <path d="M56 196q10-8 20 0t20 0 20 0 20 0 20 0 20 0 20 0" stroke-width="6" fill="none" stroke="currentColor" stroke-linecap="round"/>`,
   cut:``,extra:`<text x="120" y="226" font-size="0"> </text>`},
 PHL:{/* the flag's eight-rayed sun and three stars over Mayon volcano and rice terraces */ink:`<circle cx="120" cy="86" r="24"/>
   ${[0,45,90,135,180,225,270,315].map(a=>{const r=Math.PI*a/180,c=Math.cos(r),s=Math.sin(r),p=(d,w)=>[(120+c*d-s*w).toFixed(1),(86+s*d+c*w).toFixed(1)].join(' ');return `<path d="M${p(30,-6)}L${p(52,0)}L${p(30,6)}Z"/>`}).join('')}
   ${star5(40,120,11)}${star5(200,120,11)}${star5(120,150,0.01)}
   <path d="M52 182 Q100 116 120 116 Q140 116 188 182Z"/>
   <path d="M30 192q45-10 90 0t90 0" stroke-width="6" fill="none" stroke="currentColor"/><path d="M40 204q40-8 80 0t80 0" stroke-width="6" fill="none" stroke="currentColor"/>`,
   cut:`<circle cx="120" cy="86" r="14" stroke="#000" stroke-width="4" fill="none"/><path d="M112 118q8 14 2 30M128 118q-6 16 2 30" stroke="#000" stroke-width="4" fill="none"/>`}};
const DATA=[['CHN','CHINA','#b63a31'],['THA','THAILAND','#7552ad'],['VNM','VIETNAM','#558c3a'],['TWN','TAIWAN','#2f8fc4'],['BGD','BANGLADESH','#9e4469'],['PHL','PHILIPPINES','#3a5aaf']];
const svg=(id,name,c)=>{const n=name.length,fs=n>10?17:n>8?20:24,ls=n>10?1:n>8?2:4.5;return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 240 240" style="color:${c}">
 <defs><path id="top" d="M48 120 A72 72 0 0 1 192 120"/><path id="bot" d="M28 120 A92 92 0 0 0 212 120"/>
  <mask id="m"><rect width="240" height="240" fill="#fff"/><g transform="translate(120 122) scale(.73) translate(-120 -120)" fill="#000">${ICON[id].cut}</g></mask></defs>
 <circle cx="120" cy="120" r="112" fill="none" stroke="${c}" stroke-width="7"/>
 <circle cx="120" cy="120" r="100" fill="none" stroke="${c}" stroke-width="3"/>
 <text font-family="Josefin Sans,sans-serif" font-weight="700" font-size="${fs}" letter-spacing="${ls}" fill="${c}" stroke="${c}" stroke-width=".9" text-anchor="middle"><textPath href="#top" startOffset="50%">${name}</textPath></text>
 <text font-family="Josefin Sans,sans-serif" font-weight="700" font-size="15" letter-spacing="2.5" fill="${c}" stroke="${c}" stroke-width=".5" text-anchor="middle" dy="-7"><textPath href="#bot" startOffset="50%">STAMPED</textPath></text>
 <g fill="${c}">${star4(38,128,9)}${star4(202,128,9)}</g>
 ${id==="BGD"?`<text x="120" y="184" font-size="15" font-weight="700" text-anchor="middle" font-family="Noto Sans Bengali,sans-serif" fill="${c}">শুভ</text>`:""}<g mask="url(#m)"><g transform="translate(120 122) scale(.73) translate(-120 -120)" fill="${c}">${ICON[id].ink}</g></g></svg>`};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:480,height:480}});
 for(const [id,name,c] of DATA){
  await p.setContent(`<html><head><link href="https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@700&family=Noto+Serif+SC:wght@900&family=Noto+Sans+Bengali:wght@700&display=swap" rel="stylesheet"><style>html,body{margin:0;background:transparent}</style></head><body>${svg(id,name,c)}</body></html>`);
  await p.waitForTimeout(900);await p.locator('svg').screenshot({path:`raw-${id}.png`,omitBackground:true})}
 await b.close();console.log('done')})();
