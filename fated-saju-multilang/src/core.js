  /* ===== Common fortune structure =====
     Every fortune result also yields a common output: { s:{love,wealth,career,health,personality} (0-100, an axis may be missing),
     kw:[3 keyword ids], ln:{m:methodId,a:[...]} }. Keyword ids and line ids are language-free; text comes from L.kf.kw / lineOf().
     Results are kept per device so country reports can be built from them. */
  const AX=['love','wealth','career','health','personality'];
  const clamp=v=>Math.max(5,Math.min(98,Math.round(v)));
  const RKEY='fn-results';let RES={};
  try{const v=JSON.parse(localStorage.getItem(RKEY)||'{}');if(v&&typeof v==='object')RES=v}catch(e){}
  function saveRes(country,id,out){const prev=RES[country]&&RES[country][id],same=prev&&JSON.stringify(prev.s)===JSON.stringify(out.s);
    (RES[country]=RES[country]||{})[id]={...out,at:Date.now()};try{localStorage.setItem(RKEY,JSON.stringify(RES))}catch(e){}
    if(!same){ev('fortune_done',{country,method:id});if(typeof checkUnlock==='function')checkUnlock(country)}}
  function lineOf(o){const m=o.ln&&o.ln.m,a=(o.ln&&o.ln.a)||[];
    if(m==='saju')return L.kf.line[a[0]];
    if(m==='yut')return L.kf.yut[a[0]];
    if(m==='samjae')return a[1]<0?L.kf.sjNone(a[0]):L.kf.sjNow(a[0],L.kf.sjNames[a[1]]);
    if(m==='dang')return L.kf.dgSum[a[0]];
    if(m==='tti')return L.kf.ttiLine[a[0]];
    if(m==='gung')return L.kf.ghLine[a[0]];
    if(m==='ny')return L.kf.nyLine[a[0]];
    return ''}
  function axisBlock(o){return `<div class="axes">${AX.map((k,i)=>o.s[k]==null?'':`<div class="ax"><span>${L.kf.ax[i]}</span><i><em style="width:${o.s[k]}%"></em></i><b>${o.s[k]}</b></div>`).join('')}</div>
    <div class="kws">${o.kw.map(k=>`<span>#${esc(L.kf.kw[k]||k)}</span>`).join('')}</div>`}
  function topAxis(s){let best=-1,bi=0;AX.forEach((k,i)=>{if(s[k]!=null&&s[k]>best){best=s[k];bi=i}});return bi}

  /* Saju → common output */
  function sajuOut(p,r,a){
    const g=grpCount(r),fam=catScore('family',p,r,a).d,lv=a.love;
    const s={love:clamp(58+8*Math.min(lv.starGods.length,2)-(lv.honjap?6:0)+(fam.spouseIn?8:0)+(fam.hap?4:0)-(fam.clash?4:0)),
      wealth:catScore('money',p,r,a).sc,career:catScore('job',p,r,a).sc,health:catScore('happy',p,r,a).sc,
      personality:clamp([64,72,80,90,80,72,64][a.level]+(g[1]?4:0))};
    const me=SAJU.GAN_EL[r.dS],tg=g.indexOf(Math.max(...g));
    const kw=['el'+me,'g'+tg,'el'+a.yong].filter((x,i,arr)=>arr.indexOf(x)===i);if(kw.length<3)kw.push('g'+((tg+1)%5));
    return {s,kw:kw.slice(0,3),ln:{m:'saju',a:[topAxis(s)]}};
  }
  function summaryCard(o,name,extra){
    return `<section class="sum"><p class="sum-k">${L.kf.sumK(esc(name))}</p><h3 class="sum-line">${lineOf(o)}</h3>${axisBlock(o)}${extra||''}</section>`}

  /* Birth info: entered once, kept on the device, reused everywhere ("edit" link only) */
  const BKEY='fn-birth';let BIRTH=null;
  try{const v=JSON.parse(localStorage.getItem(BKEY)||'null');if(v&&v.y&&v.m&&v.d)BIRTH=v}catch(e){}
  function saveBirth(b){BIRTH={...(BIRTH||{}),...b};try{localStorage.setItem(BKEY,JSON.stringify(BIRTH))}catch(e){};ev('birth_saved')}
  function clearBirth(){BIRTH=null;try{localStorage.removeItem(BKEY)}catch(e){}}
  function birthSolar(b){if(!b.lunar)return {y:b.y,m:b.m,d:b.d};try{const s=Lunar.fromYmd(b.y,b.leap?-b.m:b.m,b.d).getSolar();return {y:s.getYear(),m:s.getMonth(),d:s.getDay()}}catch(e){return {y:b.y,m:b.m,d:b.d}}}
  function birthInput(b){const so=birthSolar(b),pl=b.place||defaultPlace();return {name:b.name||'',y:b.y,m:b.m,d:b.d,lunar:!!b.lunar,leap:!!b.leap,time:b.time||null,gender:b.gender||'',place:pl,...placeTZ(pl,so.y,so.m,so.d,b.time||null)}}
