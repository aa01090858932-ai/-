  /* ===== Common fortune structure =====
     Every fortune result also yields a common output: { s:{love,wealth,career,health,personality} (0-100, an axis may be missing),
     kw:[3 keyword ids], ln:{m:methodId,a:[...]} }. Keyword ids and line ids are language-free; text comes from L.kf.kw / lineOf().
     Results are kept per device so country reports can be built from them. */
  const AX=['love','wealth','career','health','personality'];
  const clamp=v=>Math.max(5,Math.min(98,Math.round(v)));
  const RKEY='fn-results';let RES={};
  try{const v=JSON.parse(localStorage.getItem(RKEY)||'{}');if(v&&typeof v==='object')RES=v}catch(e){}
  /* Score shape: keep each method's own ranking of the axes, but widen narrow spreads around the mean (×2.2 at most, never below an 8-point gap),
     so bars keep the method's own order but don't look identical; wide spreads (12+) are left as they are, so a reading never shows five near-identical bars. */
  function shapeS(sc){const ks=Object.keys(sc).filter(k=>sc[k]!=null);if(ks.length<3)return sc;const v=ks.map(k=>sc[k]),m=v.reduce((a,b)=>a+b,0)/v.length,r=Math.max(...v)-Math.min(...v);
    if(r>=12||r<0.5)return sc;let f=Math.min(2.2,14/r);if(r*f<8)f=Math.min(4,8/r);const o={...sc};ks.forEach(k=>o[k]=clamp(m+(sc[k]-m)*f));return o}
  function saveRes(country,id,out){out.s=shapeS(out.s);const prev=RES[country]&&RES[country][id],same=prev&&JSON.stringify(prev.s)===JSON.stringify(out.s);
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
    if(m==='w')return WF[a[0]]?WF[a[0]].line(a[1]):'';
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

  /* ===== Country report (Korea first) =====
     Unlocks when N of the country's personal fortunes are done; combines their common outputs:
     axis averages, keywords the fortunes share most, and a closing line from that tradition's point of view. */
  /* Each country lists its personal fortunes here; a country with none yet shows its report as locked ("opens with its fortunes").
     The report needs min(REPORT_N, number of fortunes) of them. Text templates use {c} for the country name ({이} = Korean particle). */
  const REPORT_N=3,RPOOL={KOR:['saju','tti','gung','ny','yut','samjae','dang'],CHN:['bazi','ziwei','qiuqian','huangli','iching'],JPN:['omikuji','kyusei','rokuyo','sukuyo','tenchu'],MMR:['mmday'],THA:['thcolor','phra'],VNM:['tuvi','xinxam','menh','ngaytot'],TWN:['poe','twqian','taisui'],BGD:['rashifal','ratna'],IND:['vedic','numer','panchang'],PHL:['tarot','zodiac','kua']};
  const rpReq=c=>Math.min(REPORT_N,(RPOOL[c]||[]).length);
  function cf(str,c){const n=(L.kf.cty[c]||{}).n||c;return String(str).replace(/\{c\}/g,n).replace(/\{이\}/g,jo(n,'이','가'))}
  function rpCardHTML(c,attr){const pool=(RPOOL[c]||[]).length,r=rpReq(c),n=Math.min(rpDone(c).length,r),u=isUnlocked(c);
    return `<button type="button" class="kcard rpcard${u?'':' off'}" ${attr}="${c}"><span class="kcard-t"><b>${esc(cf(L.kf.rpCardT,c))}</b><small>${!pool?L.kf.rpSoon:u?L.kf.rpOpen:L.kf.rpLock(n,r)}</small></span><em class="rp-lock">${u?'→':'🔒'}</em></button>`}
  function rpProgHTML(c){const r=rpReq(c),n=Math.min(rpDone(c).length,r),u=isUnlocked(c);
    return r?`<p class="cv-prog">${u?L.kf.rpReady:L.kf.rpProg(n,r)}</p><div class="prog-bar cv-bar"><span style="width:${(n/r*100).toFixed(0)}%"></span></div>`:`<p class="cv-prog soon">${L.soon}</p>`}
  const rpDone=c=>(RPOOL[c]||[]).filter(id=>RES[c]&&RES[c][id]);
  const UKEY=c=>'fn-unlocked-'+c;
  function isUnlocked(c){const r=rpReq(c);return r>0&&rpDone(c).length>=r}
  function checkUnlock(c){if(!isUnlocked(c))return;let was=null;try{was=localStorage.getItem(UKEY(c))}catch(e){}
    if(!was){try{localStorage.setItem(UKEY(c),String(Date.now()))}catch(e){};ev('report_unlock',{country:c});setTimeout(()=>toast(cf(L.kf.rpUnlocked,c)),900)}
    if(typeof CV!=='undefined'&&CV)renderCountry()}
  function buildReport(c){const ids=rpDone(c),recs=ids.map(id=>RES[c][id]),s={},freq={};
    AX.forEach(k=>{const v=recs.map(r=>r.s[k]).filter(x=>x!=null);if(v.length)s[k]=Math.round(v.reduce((a,b)=>a+b,0)/v.length)});
    recs.forEach((r,ri)=>r.kw.forEach((k,ki)=>{freq[k]=(freq[k]||0)+10-ki-ri*0.01}));
    const kw=Object.keys(freq).sort((a,b)=>freq[b]-freq[a]).slice(0,3);
    let lo=0,lv=999;AX.forEach((k,i)=>{if(s[k]!=null&&s[k]<lv){lv=s[k];lo=i}});
    return {ids,recs,o:{s,kw,ln:null},top:topAxis(s),lo}}
  function reportHTML(c){const R2=buildReport(c);
    const from=R2.ids.map((id,i)=>`<li><b>${esc(id==='saju'?natName('saju',L.kf.sajuN):kTitle(id))}</b><br>${lineOf(R2.recs[i])}</li>`).join('');
    return `<section class="sum rp"><p class="sum-k">${cf(L.kf.rpT,c)}</p><h3 class="sum-line">${cf(L.kf.rpLine[R2.top],c)}</h3>${axisBlock(R2.o)}
      <p class="rp-low">${L.kf.rpLow[R2.lo]}</p>
      <button type="button" class="cta kinv" data-rpshare="${c}">${L.kf.rpShare}</button></section>
      <details class="rsec" open><summary>${L.kf.rpFromT(R2.ids.length)}</summary><ul class="klist2 rp-from">${from}</ul></details>
      <div class="kcatline"><p class="sec-t">${L.kf.rpNextT}</p><p>${L.kf.rpNext}</p><button type="button" class="kghost" data-gomap>${L.worldT}</button></div>`}

  /* ===== My passport and settings (bottom tabs) ===== */
  const pv=$('#pv'),pvBody=$('#pv-body'),sv=$('#sv'),svBody=$('#sv-body');
  function birthText(b){if(!b)return L.kf.setBirthNone;const pl=b.place||'',c=pl.startsWith('c:')?placeById(pl.slice(2)):null;
    return `${b.lunar?L.lunar+' ':''}${b.y}.${pad(b.m)}.${pad(b.d)} · ${b.time||L.noTime} · ${c?c[1]:pl.startsWith('o:')?offLabel(+pl.slice(2)):'—'}${b.gender?' · '+(b.gender==='m'?L.male:L.female):''}`}
  function renderPass(){
    const stamps=STAMPS.map(st=>{const done=VISITED.includes(st.id),nm=(L.kf.cty[st.id]||{}).n||st.id;
      return `<button type="button" class="pstamp${done?' done':''}${st.img?'':' ph'}" data-pst="${st.id}" aria-label="${esc(nm)}">${stampFace(st)}<span>${esc(nm)}</span></button>`}).join('');

    const done=Object.keys(RES).flatMap(c=>Object.keys(RES[c]).map(id=>({c,id,r:RES[c][id]}))).sort((a,b)=>b.r.at-a.r.at);
    pvBody.innerHTML=`<p class="cv-sec">${L.kf.ppStamps} <small>${VISITED.length} / ${STAMPS.length}</small></p><div class="pstamps">${stamps}</div>
      <p class="cv-sec">${L.kf.ppReports}</p>
      <div class="prps">${STAMPS.map(st=>rpCardHTML(st.id,'data-rpopen')).join('')}</div>
      <p class="cv-sec">${L.kf.ppDone}</p>${done.length?`<ul class="pdone">${done.map(x=>`<li><b>${esc(x.id==='saju'?natName('saju',L.kf.sajuN):kTitle(x.id))}</b><span>${lineOf(x.r)}</span></li>`).join('')}</ul>`:`<p class="kpick-s" style="margin:0;text-align:left">${L.kf.ppNone}</p>`}`}
  function renderSet(){
    svBody.innerHTML=`<p class="cv-sec">${L.kf.setLang}</p><div class="slang">${['ko','en','ja','zh','my',...Object.keys(XLANG)].map(c=>`<button type="button" data-slang="${c}"${c===LANG?' aria-pressed="true"':''}>${({ko:'한국어',en:'English',ja:'日本語',zh:'中文',my:'မြန်မာ'})[c]||XLANG[c].name}</button>`).join('')}</div>
      <p class="cv-sec">${L.kf.setBirth}</p><div class="kcatline"><p>${esc(birthText(BIRTH))}</p>
      <button type="button" class="kghost" data-sedit>${L.kf.editInfo}</button>${BIRTH?`<button type="button" class="kghost" data-sclear>${L.kf.setClear}</button>`:''}</div>
      <p class="cv-sec">${L.kf.setData}</p><button type="button" class="kghost sdanger" data-sreset>${L.kf.setReset}</button>`}
  function openTab(k){closeMenus();closeSearch();[pv,sv].forEach(x=>x.hidden=true);if(!mapv.hidden)closeMap();
    if(k==='pass'){renderPass();pv.hidden=false;pv.scrollTop=0;nav('/passport');ev('passport_open')}
    else if(k==='set'){renderSet();sv.hidden=false;sv.scrollTop=0;nav('/settings')}
    setNav(k)}
  function closeTabs(){pv.hidden=sv.hidden=true;setNav('')}
  document.querySelectorAll('[data-tclose]').forEach(b=>b.onclick=back);
  pvBody.addEventListener('click',e=>{const s=e.target.closest('[data-pst]');if(s){closeTabs();openCountry(s.dataset.pst);return}
    const r=e.target.closest('[data-rpopen]');if(r){const c=r.dataset.rpopen;if(!isUnlocked(c)){toast(rpReq(c)?L.kf.rpLock(rpDone(c).length,rpReq(c)):L.kf.rpSoon);return}closeTabs();openCountry(c);openReport(c)}});
  svBody.addEventListener('click',e=>{const lg=e.target.closest('[data-slang]');if(lg){applyLang(lg.dataset.slang);renderSet();ev('lang',{lang:lg.dataset.slang});return}
    if(e.target.closest('[data-sedit]')){closeTabs();openFlow();show(3);return}
    if(e.target.closest('[data-sclear]')){clearBirth();renderSet();toast(L.kf.setCleared);return}
    if(e.target.closest('[data-sreset]')){askConfirm(L.kf.setResetQ,true).then(ok=>{if(!ok)return;try{['fn-results','fn-birth','fated-stamps','fated-kr','fated-yut','fn-unlocked-KOR'].forEach(k=>localStorage.removeItem(k))}catch(e){}location.reload()})}});
  function openReport(c){c=c||CV;if(CV!==c){CV=c;cv.hidden=false}CVS='report';renderCountry();cv.scrollTop=0;nav('/c/'+c.toLowerCase()+'/report');ev('report_view',{country:c})}
  cv.addEventListener('click',async e=>{
    const rc=e.target.closest('[data-rpcard]');if(rc){const c=rc.dataset.rpcard;if(isUnlocked(c))openReport(c);else toast(rpReq(c)?L.kf.rpLock(rpDone(c).length,rpReq(c)):L.kf.rpSoon);return}
    if(e.target.closest('[data-gomap]')){openMap();return}
    const rs=e.target.closest('[data-rpshare]');if(rs){const c=rs.dataset.rpshare,R2=buildReport(c);ev('share',{method:'report',country:c});
      toast(await copyText(cf(L.kf.rpShareText(cf(L.kf.rpLine[R2.top],c),R2.o.kw.map(k=>'#'+(L.kf.kw[k]||k)).join(' ')),c)+(HOSTED?'\n'+location.origin+'/?utm_source=report':''))?L.kf.rpCopied:L.toastCopyFail)}});
