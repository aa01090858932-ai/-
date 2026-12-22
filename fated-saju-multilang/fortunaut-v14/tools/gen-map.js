/* Draws fortunaut/asia-map.webp: the Asia map with no lettering, the ten fortune countries tinted.
   Data: Natural Earth (public domain) through the npm packages world-atlas@2.0.2 and topojson-client@3.1.0.
   node tools/gen-map.js <folder holding node_modules> <out.png>   then convert the png to webp.
   The box is 400 x 314 units: STAMPS in fortunaut/index.html places its stamps in the same units. */
const path=require('path'),[,,GEO,OUT]=process.argv,mod=p=>require(path.join(path.resolve(GEO),'node_modules',p));
const topo=mod('world-atlas/countries-50m.json'),tc=mod('topojson-client'),{chromium}=require('playwright');
const L0=69,L1=145,T=49.5,B=-2.5,W=400,k=W/(L1-L0),my=a=>Math.log(Math.tan(Math.PI/4+a*Math.PI/360))*180/Math.PI;
const H=Math.round((my(T)-my(B))*k),P=(lo,la)=>[(lo-L0)*k,(my(T)-my(Math.max(-80,Math.min(84,la))))*k];
const TEN=['410','156','392','104','764','704','158','050','356','608'];
const ring=r=>'M'+r.map(q=>P(q[0],q[1]).map(v=>v.toFixed(2)).join(',')).join('L'),near=r=>r.some(q=>q[0]>50&&q[0]<175);
const draw=g=>(g.type==='Polygon'?[g.coordinates]:g.coordinates).filter(p=>near(p[0])).map(p=>p.map(ring).join('Z')+'Z').join('');
const fs=tc.feature(topo,topo.objects.countries).features,mesh=tc.mesh(topo,topo.objects.countries,(a,b)=>a!==b);
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="1200" height="${H*3}" style="display:block;background:#dfe7ec">`+
 fs.map(f=>`<path d="${draw(f.geometry)}" fill="${TEN.includes(f.id)?'#f3e3bd':'#fbf7ea'}" stroke="${TEN.includes(f.id)?'#f3e3bd':'#fbf7ea'}" stroke-width=".3"/>`).join('')+
 `<path d="${mesh.coordinates.filter(near).map(ring).join('')}" fill="none" stroke="#cbb88c" stroke-width=".55" stroke-linejoin="round"/></svg>`;
console.log('box',W,H);
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:H*3}});await p.setContent(`<body style="margin:0">${svg}</body>`);await p.screenshot({path:OUT});await b.close()})();
