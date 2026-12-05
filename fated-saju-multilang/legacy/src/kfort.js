  /* ===== Korean fortune pages (윷점·삼재·당사주·손 없는 날) and the six fortune categories =====
     Algorithms follow the Encyclopedia of Korean Culture (encykorea.aks.ac.kr): 윷점 E0042795, 삼재 E0026787,
     당사주 E0013895, 손 E0030463. Interpretations added by fated are marked as such on screen. */

  /* Titles, subtitles and character images for each Korean fortune page: fill these in later.
     An empty title/sub falls back to the name/description in the language pack; an empty img shows a dashed placeholder. */
  const KCOPY={
    saju:   {img:'',bg:'',face:'',title:{ko:'',my:'',en:'',ja:'',zh:''},sub:{ko:'',my:'',en:'',ja:'',zh:''}},
    yut:    {img:'',title:{ko:'',my:'',en:'',ja:'',zh:''},sub:{ko:'',my:'',en:'',ja:'',zh:''}},
    samjae: {img:'',title:{ko:'',my:'',en:'',ja:'',zh:''},sub:{ko:'',my:'',en:'',ja:'',zh:''}},
    dang:   {img:'',title:{ko:'',my:'',en:'',ja:'',zh:''},sub:{ko:'',my:'',en:'',ja:'',zh:''}},
    son:    {img:'',title:{ko:'',my:'',en:'',ja:'',zh:''},sub:{ko:'',my:'',en:'',ja:'',zh:''}},
    tti:    {img:'',title:{ko:'',my:'',en:'',ja:'',zh:''},sub:{ko:'',my:'',en:'',ja:'',zh:''}},
    gung:   {img:'',title:{ko:'',my:'',en:'',ja:'',zh:''},sub:{ko:'',my:'',en:'',ja:'',zh:''}},
    ny:     {img:'',title:{ko:'',my:'',en:'',ja:'',zh:''},sub:{ko:'',my:'',en:'',ja:'',zh:''}},
    tojeong:{img:'',title:{ko:'',my:'',en:'',ja:'',zh:''},sub:{ko:'',my:'',en:'',ja:'',zh:''}}
  };
  const KMETHODS=['tti','gung','ny','yut','samjae','dang','son','tojeong'],KOPEN={tti:1,gung:1,ny:1,yut:1,samjae:1,dang:1,son:1};
  const CATS=['love','money','job','happy','family','future'];
  const CAT_ICON=[
    '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    '<circle cx="12" cy="12" r="8"/><path d="M12 7.5v9M9.5 9.5c0-1 1.1-1.7 2.5-1.7s2.5.7 2.5 1.7-1 1.5-2.5 1.8-2.5.8-2.5 1.9 1.1 1.8 2.5 1.8 2.5-.7 2.5-1.7"/>',
    '<rect x="4" y="8" width="16" height="11" rx="2"/><path d="M9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M4 13h16"/>',
    '<circle cx="12" cy="12" r="8"/><path d="M8.5 14a4 4 0 0 0 7 0M9.5 10h.01M14.5 10h.01"/>',
    '<path d="M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
    '<path d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>'];
  const catIdx=c=>Math.max(0,CATS.indexOf(c));
  function catGrid(sel){return CATS.map((c,i)=>`<button type="button" class="kcat${c===sel?' on':''}" data-cat="${c}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CAT_ICON[i]}</svg><b>${L.kf.cats[i]}</b><small>${L.kf.catD[i]}</small></button>`).join('')}
  let CAT='love';
  /* saju flow artwork comes from KCOPY.saju (background bg, guide face); empty = none */
  {const bg=$('#scene-img');if(KCOPY.saju.bg){bg.src=KCOPY.saju.bg;bg.hidden=false}else bg.hidden=true;
   const av=document.querySelector('.guide .avatar');if(KCOPY.saju.face)av.src=KCOPY.saju.face;else{const ph=document.createElement('span');ph.className='avatar kph-av';ph.setAttribute('aria-hidden','true');av.replaceWith(ph)}}

  /* --- Saju flow, step 0: pick a category, then the usual intro and birth form --- */
  const catFlow=$('#catgrid-flow');
  function renderCatFlow(){catFlow.innerHTML=catGrid(null);$('#saju-org').innerHTML=orgChip('saju')}
  catFlow.addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(!b)return;CAT=b.dataset.cat;ev('fortune_start',{country:'KOR',method:'saju',cat:CAT});
    if(BIRTH&&BIRTH.gender){if(skipCheck()){forms[0].fill(BIRTH);forms[0].go()}else checkSheet(()=>{forms[0].fill(BIRTH);forms[0].go()},()=>{forms[0].fill(BIRTH);show(3)})}else show(3)});

  /* --- Saju result for the five non-love categories: one category page, then the common chart pages --- */
  const GRP={'比肩':0,'劫財':0,'食神':1,'傷官':1,'偏財':2,'正財':2,'偏官':3,'正官':3,'偏印':4,'正印':4};
  const CAT_GRPS={money:[2,1],job:[3,4,1],happy:[1,0],family:[4,0],future:[]};
  function grpCount(r){const g=[0,0,0,0,0];
    for(const k of ['year','month','day','hour']){const c=r.cols[k];if(!c)continue;if(k!=='day'&&GRP[c.godS]!=null)g[GRP[c.godS]]++;if(GRP[c.godZ]!=null)g[GRP[c.godZ]]++}return g}
  const grpEl=(r,gi)=>(SAJU.GAN_EL[r.dS]+gi)%5;
  function catScore(cat,p,r,a){
    const g=grpCount(r),lv=a.level;let sc=58,d={g};
    if(cat==='money'){const f=g[2],s=g[1];
      sc+=f===0?-8:f<=2?12:(lv>=3?6:-6);if(s)sc+=6;if(lv>=2&&lv<=4)sc+=4;const yi=a.yong===grpEl(r,2);if(yi)sc+=6;
      d={...d,f,s,none:f===0,many:f>=3,weak:lv<3,yongIs:yi}}
    else if(cat==='job'){const o=g[3],i=g[4],s=g[1];
      sc+=o===0?-6:o<=2?12:(lv>=3?4:-6);if(i&&o)sc+=6;if(s)sc+=4;if(a.yong===grpEl(r,3)||a.yong===grpEl(r,4))sc+=6;
      d={...d,o,i,s,none:o===0,many:o>=3,weak:lv<3,inseong:i>0&&o>0}}
    else if(cat==='happy'){const lack=a.count.map((c,i)=>c===0?i:-1).filter(i=>i>=0),yc=a.count[a.yong];
      sc=56+(lack.length===0?12:lack.length===1?4:-6)+(yc?8:0)+(lv>=2&&lv<=4?8:(lv===0||lv===6?-4:0));
      d={...d,lack:lack.length,lackEls:lack.map(EF).join(' · '),yc,yongEl:EF(a.yong)}}
    else if(cat==='family'){const i=g[4],b=g[0],sp=p.gender==='f'?3:2,pal=GRP[r.cols.day.godZ],dz=r.P.day.z,yz=r.P.year.z;
      const clash=SAJU.isClash(dz,yz),hap=SAJU.isLiuhe(dz,yz)||SAJU.isSamhap(dz,yz);
      if(i)sc+=8;if(pal===sp)sc+=8;if(b>=3)sc-=6;if(clash)sc-=8;else if(hap)sc+=6;
      d={...d,i,b,spouseIn:pal===sp,clash,hap}}
    else if(cat==='future'){const nowY=new Date().getFullYear(),age=nowY-r.solar.y+1;
      const cur=[...a.dae].reverse().find(x=>x.age<=age),nxt=a.dae.find(x=>x.age>age);
      const rate=x=>{const el=SAJU.GAN_EL[x.s];return {good:el===a.yong||el===a.hee,bad:el===a.gi}};
      const Y=SAJU.compute({y:nowY,m:7,d:1,lunar:false,time:'12:00',tz:localToday().tz,lmt:0}).P.year,yg=SAJU.GAN_EL[Y.s]===a.yong||SAJU.ZHI_EL[Y.z]===a.yong;
      const c=cur&&{age:cur.age,gj:gj(cur.s,cur.z),...rate(cur)},n=nxt&&{year:nxt.year,gj:gj(nxt.s,nxt.z),...rate(nxt)};
      if(c){sc+=c.good?14:c.bad?-8:0}if(n){sc+=n.good?6:n.bad?-3:0}if(yg)sc+=4;
      d={...d,cur:c,nxt:n,yearGood:yg}}
    sc=Math.max(25,Math.min(95,Math.round(sc)));
    return {sc,tier:sc>=72?0:sc>=55?1:2,d};
  }
  function catToday(cat,r,a){const t=todayInfo(r,a),tg=GRP[t.god];
    return cat==='future'?(t.el===a.yong?0:1):(CAT_GRPS[cat].slice(0,2).includes(tg)?0:1)}
  function pageCat(p,r,a){
    const ci=catIdx(CAT),{sc}=catScore(CAT,p,r,a),stars=Math.round(sc/20),g=grpCount(r),mx=Math.max(...g,1),hot=CAT_GRPS[CAT]||[];
    const rows=g.map((n,i)=>`<div class="kgrp${hot.includes(i)?' hot':''}"><span>${L.kf.grp[i]}<small>${L.kf.grpH[i]}</small></span><i><em style="width:${(n/mx*100).toFixed(0)}%"></em></i><b>${n}</b></div>`).join('');
    return `<section class="sheet"><h3>${L.kf.catOf(esc(p.name),L.kf.cats[ci])}</h3>
      <div class="kscore"><b>${sc}</b><span>/100</span><i aria-label="${stars} / 5">${'★'.repeat(stars)}${'☆'.repeat(5-stars)}</i></div>
      <div class="gauge"><span style="width:${sc}%"></span></div>
      <p class="sec-t" style="margin-top:18px">${L.kf.grpT}</p>
      <div class="kgrps">${rows}</div>
      <p class="r-note" style="margin-top:8px">${L.kf.grpNote}</p></section>`;
  }
  function stCat(p,r,a){
    const ci=catIdx(CAT),{tier,d}=catScore(CAT,p,r,a),c=L.kf.cats[ci];
    return `<section class="story"><h4>${c} · ${L.kf.luck[tier]}</h4>
      <p>${L.kf.tier[CAT][tier]}</p><p>${L.kf.why[CAT](d)}</p>
      <p><b>${L.kf.todayT(c)}</b><br>${L.kf.todayLine[CAT][catToday(CAT,r,a)]}</p></section>`;
  }
  function curSet(){
    const love=PAGES.map((pg,i)=>({pg,st:STORY[i],g:()=>L.guide[i],t:PAGE_TERMS[i]}));
    if(CAT==='love')return love;
    return [{pg:pageCat,st:stCat,g:()=>L.kf.catGuide[catIdx(CAT)],t:['sipseong','yongsin','ohaeng']},...love.slice(1,7)];
  }

  /* --- Korean fortune stamps: saju + the four methods, kept per device --- */
  const KKEY='fated-kr',KSTAMPS=['saju','tti','gung','ny','yut','samjae','dang','son'];let KDONE=[];
  try{const v=JSON.parse(localStorage.getItem(KKEY)||'[]');if(Array.isArray(v))KDONE=v.filter(x=>KSTAMPS.includes(x))}catch(e){}
  function markK(id){if(KDONE.includes(id)){markVisited('KOR');return}KDONE.push(id);try{localStorage.setItem(KKEY,JSON.stringify(KDONE))}catch(e){}markVisited('KOR');
    ev('kstamp',{m:id,count:KDONE.length});if(!VISITED.includes('KOR')){const n=cDone('KOR').length,need=cNeed('KOR');setTimeout(()=>toast(T(CPT.toast)((L.kf.cty.KOR||{}).n||'KOR',n,need)),id==='saju'?2300:0)}else if(cDone('KOR').length>cNeed('KOR'))setTimeout(()=>toast(L.kf.krToast(KDONE.length,KSTAMPS.length)),0);renderCProg();renderKProg();renderHomeK();if(CV)renderCountry()}
  function kName(id){return id==='saju'?L.kf.sajuN:L.kf.m[id].n}
  function renderKProg(){const el=$('#kprog');if(!el)return;
    el.innerHTML=`<p class="prog-t">${L.kf.krLabel(KDONE.length,KSTAMPS.length)}</p><div class="kchips">${KSTAMPS.map(id=>`<span class="${KDONE.includes(id)?'done':''}">${KDONE.includes(id)?'✓ ':''}${kName(id)}</span>`).join('')}</div>`}

  /* --- Home: list of Korean fortune pages --- */
  const klist=$('#klist');
  const kTitle=id=>natName(id,WF[id]?T(WF[id].name):(KCOPY[id].title[LANG]||'').trim()||(id==='saju'?L.kf.sajuN:L.kf.m[id].n)),kSub=id=>WF[id]?T(WF[id].sub):(KCOPY[id].sub[LANG]||'').trim()||L.kf.m[id].d;
  const kImg=(id,cls)=>(KCOPY[id]||{}).img?`<img class="${cls}" src="${esc(KCOPY[id].img)}" alt="" onerror="this.hidden=true">`:`<span class="${cls} kph">${L.kf.imgPh}</span>`;
  function renderHomeK(){
    klist.innerHTML=`<button type="button" class="kcard" data-km="saju">${kImg('saju','kcard-img')}
      <span class="kcard-t"><b>${esc(natName('saju',L.kf.sajuN))}</b><small>${esc(L.kf.sajuD)}</small><em>${L.kf.sajuTag}${KDONE.includes('saju')?' · ✓':''}</em></span></button>`+KMETHODS.map(id=>`<button type="button" class="kcard${KOPEN[id]?'':' off'}" data-km="${id}">${kImg(id,'kcard-img')}
      <span class="kcard-t"><b>${esc(kTitle(id))}</b><small>${esc(kSub(id))}</small><em>${KOPEN[id]?L.kf.m[id].tag:L.kf.soon}${KDONE.includes(id)?' · ✓':''}</em></span></button>`).join('')}
  klist.addEventListener('click',e=>{const b=e.target.closest('[data-km]');if(!b)return;const id=b.dataset.km;ev('kmethod',{m:id});
    if(id==='saju'){openFlow();return}
    if(!KOPEN[id]){toast(L.kf.soonToast(L.kf.m[id].n));return}openK(id)});

  /* --- Method page (dialog): intro + category → (input) → result --- */
  const kv=$('#kv'),kvBody=$('#kv-body'),kvT=$('#kv-t');
  let K={m:null,step:'intro',inp:null,yut:null};
  const STEPS={tti:['intro','ok','in','res'],gung:['intro','in','res'],ny:['intro','ok','in','res'],yut:['intro','throw','res'],samjae:['intro','ok','in','res'],dang:['intro','ok','in','res'],son:['intro','res']};
  function openK(id){closeMenus();closeSearch();K={m:id,step:'intro',inp:null,yut:null};kv.hidden=false;renderK()}
  function closeK(){kv.hidden=true;K.m=null}
  function kGo(step){K.step=step;nav('/k/'+K.m+(step==='intro'?'':'/'+step));renderK()}
  const stepsOf=id=>WF[id]?(WF[id].need==='none'?['intro','res']:['intro','ok','in','res']):STEPS[id];
  /* --- saved-info check: when birth info is already saved (login or an earlier fortune), show it for a quick check instead of a blank form --- */
  let CK_=null;const ckT=()=>CK_||(CK_={t:NM('이 정보로 볼까요?','Use these details?','この情報で占いますか？','用这些信息来看吗？','ဒီအချက်အလက်နဲ့ ကြည့်မလား?'),
    s:NM('저장해 둔 내 정보예요. 맞는지 한 번만 확인해 주세요.','These are your saved details. Please check them once.','保存してある情報です。一度だけ確認してください。','这是你保存的信息，请确认一下。','သိမ်းထားတဲ့ အချက်အလက်ပါ။ တစ်ချက် စစ်ပေးပါ။'),
    go:NM('이 정보로 보기','Use these details','この情報で占う','用这些信息查看','ဒီအချက်အလက်နဲ့ ကြည့်မယ်'),edit:NM('정보 수정하기','Edit details','情報を修正する','修改信息','ပြင်မယ်'),
    skip:NM('다음부터는 확인 없이 바로 보기','Skip this check next time','次からは確認せずに占う','下次不再确认，直接查看','နောက်တစ်ခါ မစစ်တော့ဘဲ ကြည့်မယ်'),
    name:NM('이름','Name','名前','名字','နာမည်'),date:NM('생년월일','Birth date','生年月日','出生日期','မွေးနေ့'),time:NM('태어난 시간','Birth time','出生時間','出生时间','မွေးချိန်'),
    place:NM('태어난 곳','Birthplace','出生地','出生地','မွေးရာ'),geo:NM('좌표','Coordinates','座標','坐标','ကိုဩဒိနိတ်'),gender:NM('성별','Gender','性別','性别','ကျား/မ'),
    none:NM('입력 안 함','Not entered','未入力','未填写','မထည့်ရသေး'),
    timeTip:NM('이 운세는 태어난 시간이 있으면 더 정확해요. 아시면 ‘정보 수정하기’에서 넣어 주세요.','This fortune is more accurate with your birth time. Add it via “Edit details” if you know it.','この占いは出生時間があるとより正確です。分かれば「情報を修正する」から入れてください。','这个占卜有出生时间会更准确，知道的话请在“修改信息”中填写。','မွေးချိန် ရှိရင် ပိုတိကျပါတယ်။')});
  const CKKEY='fn-skipcheck';const skipCheck=()=>{try{return localStorage.getItem(CKKEY)==='1'}catch(e){return false}};
  const needsTime=id=>(WF[id]&&WF[id].need==='time')||['dang','ny'].includes(id);
  function birthRows(b,id){const pl=b.place||'',c=pl.startsWith('c:')?placeById(pl.slice(2)):null,g=birthGeo(b),row=(k,v,warn)=>`<div class="ck-row${warn?' warn':''}"><span>${T(k)}</span><b>${esc(v)}</b></div>`;
    return row(ckT().name,b.name||T(ckT().none))+row(ckT().date,`${b.lunar?L.lunar:L.solar} ${b.y}.${pad(b.m)}.${pad(b.d)}${b.lunar&&b.leap?' ('+L.leap+')':''}`)+
      row(ckT().time,b.time||L.noTime,needsTime(id)&&!b.time)+row(ckT().place,c?c[1]:pl.startsWith('o:')?offLabel(+pl.slice(2)):T(ckT().none))+
      (needsTime(id)?row(ckT().geo,g?`${(+g.lat).toFixed(2)}, ${(+g.lon).toFixed(2)}`:T(ckT().none)):'')+(b.gender?row(ckT().gender,b.gender==='m'?L.male:L.female):'')}
  function checkCard(id){return `<div class="ck"><h3>${T(ckT().t)}</h3><p class="ck-s">${T(ckT().s)}</p><div class="ck-box">${birthRows(BIRTH,id)}</div>
      ${needsTime(id)&&!BIRTH.time?`<p class="ck-tip">${T(ckT().timeTip)}</p>`:''}
      <button type="button" class="cta" data-kconfirm>${T(ckT().go)}</button><button type="button" class="kghost ck-edit" data-kedit>${T(ckT().edit)}</button>
      <label class="au-c ck-skip"><input type="checkbox" data-kskip${skipCheck()?' checked':''}><span>${T(ckT().skip)}</span></label></div>`}
  /* same check as a sheet for the saju flow */
  function checkSheet(onGo,onEdit){const w=document.createElement('div');w.className='fn-cf';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
    w.innerHTML=`<div class="fn-cf-box ck">${checkCard('saju').replace('data-kconfirm','data-cgo').replace('data-kedit','data-cedit')}</div>`;document.body.appendChild(w);
    w.addEventListener('click',e=>{if(e.target.closest('[data-cgo]')){w.remove();onGo()}else if(e.target.closest('[data-cedit]')){w.remove();onEdit()}else if(e.target===w)w.remove()});
    w.addEventListener('change',e=>{if(e.target.matches('[data-kskip]'))try{localStorage.setItem(CKKEY,e.target.checked?'1':'0')}catch(_){}})}
  function markW(id){const c=WF[id].c,isNew=markWDone(c,id),had=VISITED.includes(c);markVisited(c);
    if(isNew&&!had&&!VISITED.includes(c)){const n=cDone(c).length,need=cNeed(c);setTimeout(()=>toast(T(CPT.toast)((L.kf.cty[c]||{}).n||c,n,need)),300)}
    renderCProg();if(CV)renderCountry()}
  /* Map: stamp progress for every country (n of the fortunes its stamp needs) */
  let CPT_=null;const CPT={get t(){return cpt().t},get h(){return cpt().h},get toast(){return cpt().toast},get got(){return cpt().got}};
  function cpt(){return CPT_||(CPT_={t:NM('나라별 도장 모으기','Stamps by country','国別スタンプ','各国印章','နိုင်ငံအလိုက် တံဆိပ်'),
    h:NM('운세 3개를 보면 그 나라 도장 1개','3 fortunes from a country = 1 stamp','占い3つでその国のスタンプ1つ','体验3种占卜＝1枚该国印章','ဗေဒင် ၃ မျိုး = တံဆိပ် ၁ ခု'),
    got:NM('도장 받음','Stamped','スタンプ獲得','已盖章','တံဆိပ်ရပြီ'),
    toast:NM((c,n,t)=>`${c} 운세 ${n}/${t} · 도장까지 ${t-n}개 남았어요`,(c,n,t)=>`${c} fortunes ${n}/${t} · ${t-n} more for the stamp`,(c,n,t)=>`${c}の占い ${n}/${t}・スタンプまであと${t-n}つ`,(c,n,t)=>`${c}占卜 ${n}/${t} · 再体验${t-n}种即可盖章`,(c,n,t)=>`${c} ဗေဒင် ${n}/${t} · တံဆိပ်ရဖို့ ${t-n} ခု ကျန်`)})}
  function renderCProg(){const el=$('#cprog');if(!el)return;
    el.innerHTML=`<p class="prog-t">${T(CPT.t)} <b>${VISITED.length}</b> / ${STAMPS.length}</p><p class="prog-h">${T(CPT.h)}</p><div class="cgrid">${STAMPS.map(st=>{const c=st.id,n=Math.min(cDone(c).length,cNeed(c)),need=cNeed(c),ok=VISITED.includes(c);
      return `<button type="button" class="cpc${ok?' done':''}" data-st="${c}"><span class="cpc-n">${esc((L.kf.cty[c]||{}).n||c)}</span><span class="cpc-c">${ok?'✓ '+T(CPT.got):n+' / '+need}</span><i><em style="width:${(n/need*100).toFixed(0)}%"></em></i></button>`}).join('')}</div>`}
  function kBack(){const s=stepsOf(K.m),i=s.indexOf(K.step);if(i<=0){closeK();return}
    if(K.step==='res'&&K.m==='yut'){K.yut=null;K.step='intro'}else if((K.step==='res'||K.step==='in')&&BIRTH&&s.includes('ok')&&!skipCheck())K.step='ok';else if(K.step==='in'||K.step==='ok'){K.step='intro'}else K.step=s[i-1];renderK()}
  $('#kv-back').onclick=back;
  const mmToday=localToday;
  const ymd=o=>`${o.y}-${pad(o.m)}-${pad(o.d)}`;
  function renderK(){
    if(!K.m)return;const id=K.m;kvT.textContent=kTitle(id);
    let h='';
    if(K.step==='intro')h=`<div class="khero">${kImg(id,'khero-img')}<h3>${esc(kTitle(id))}</h3><p>${esc(kSub(id))}</p></div>
      ${orgChip(id)}<div class="kabout"><p class="sec-t">${L.kf.aboutT}</p><p>${WF[id]?T(WF[id].sub):L.kf.m[id].a}</p></div>
      <button type="button" class="cta kstart" data-kstart>${id==='yut'?L.kf.yThrow:id==='son'?L.kf.sonGo:L.kf.go}</button>`;
    else if(K.step==='ok')h=BIRTH?checkCard(id):kForm(id);
    else if(K.step==='in')h=id==='tti'&&!BIRTH?ttiForm():id==='gung'&&BIRTH?gungForm():kForm(id);
    else if(K.step==='throw')h=yutThrowView();
    else if(K.step==='res')h=WF[id]?WF[id].run()+(WF[id].need!=='none'?kEditBtn():'')+kEnd():id==='yut'?yutRes():id==='samjae'?samjaeRes():id==='dang'?dangRes():id==='tti'?ttiRes():id==='gung'?gungRes():id==='ny'?nyRes():sonRes();
    kvBody.innerHTML=h;kv.scrollTop=0;
    if(K.step==='ok'&&!BIRTH)bindKForm();
    if(K.step==='in'){if(id==='tti'&&!BIRTH)bindTtiForm();else if(id==='gung'&&BIRTH)bindGungForm();else bindKForm()}
  }
  kvBody.addEventListener('change',e=>{if(e.target.matches('[data-kskip]'))try{localStorage.setItem(CKKEY,e.target.checked?'1':'0')}catch(_){}});
  kvBody.addEventListener('click',e=>{
    if(e.target.closest('[data-kstart]')&&K.step==='intro'){ev('fortune_start',{country:WF[K.m]?WF[K.m].c:'KOR',method:K.m});
      if(WF[K.m]){if(WF[K.m].need==='none'){markW(K.m);kGo('res')}else if(BIRTH&&!skipCheck())kGo('ok');else if(BIRTH){try{kFromBirth(BIRTH)}catch(e){toast(L.toastCalc);return}markW(K.m);kGo('res')}else kGo('in');return}
      if(K.m==='yut'){const L0=yutLocked();if(L0!=null){K.yut={code:L0,locked:true};markK('yut');kGo('res')}else{K.yut={t:[]};kGo('throw')}}
      else if(K.m==='son'){markK('son');kGo('res')}
      else if(K.m==='gung'){if(BIRTH)kFromBirth(BIRTH);kGo('in')}
      else if(BIRTH&&!skipCheck())kGo('ok');
      else if(BIRTH){try{kFromBirth(BIRTH)}catch(e){toast(L.toastCalc);return}markK(K.m);kGo('res')}
      else kGo('in');return}
    if(e.target.closest('[data-kconfirm]')){try{kFromBirth(BIRTH)}catch(err){toast(L.toastCalc);return}ev('birth_confirmed',{m:K.m});WF[K.m]?markW(K.m):markK(K.m);kGo('res');return}
    if(e.target.closest('[data-kedit]')){ev('birth_edit',{m:K.m});kGo('in');return}
    if(e.target.closest('[data-ythrow]')){yutThrow();return}
    if(e.target.closest('[data-kagain]')){K.step='intro';K.yut=null;renderK();return}
    if(e.target.closest('[data-khome]')){hardHome();closeK();return}
  });

  /* Birth input (삼재·당사주). Prefilled from the saju just viewed, if any. */
  function kForm(id){
    const s=BIRTH&&birthSolar(BIRTH),pt=BIRTH&&BIRTH.time,pp=(BIRTH&&BIRTH.place)||defaultPlace(),pre=K.inp||(s?{date:`${s.y}.${pad(s.m)}.${pad(s.d)}`,time:pt||'',notime:!pt,place:pp}:{date:'',time:'',notime:false,place:pp});
    return `<div class="kform"><h3>${L.kf.birthT}</h3><p class="kpick-s">${L.kf.birthS}</p>
      ${BIRTH?`<p class="kfill">${L.kf.useSaved}</p>`:''}
      <label class="klab" for="k-date">${L.kf.fDate}</label><input id="k-date" type="text" inputmode="numeric" maxlength="10" placeholder="0000.00.00" autocomplete="off" value="${esc(pre.date)}">
      <p class="kerr" id="k-derr" hidden>${L.errDate}</p>
      ${(['dang','ny','gung'].includes(id)||(WF[id]&&WF[id].need==='time'))?`<div class="krow"><label class="klab" for="k-time">${L.kf.fTime}</label><label class="kopt"><input type="checkbox" id="k-notime"${pre.notime?' checked':''}><span>${L.noTime}</span></label></div>
      <input id="k-time" type="text" inputmode="numeric" maxlength="5" placeholder="${esc(L.fTimePh)}" autocomplete="off" value="${esc(pre.time)}"${pre.notime?' disabled':''}><p class="kerr" id="k-terr" hidden>${L.errTime}</p>`:''}
      <label class="klab" for="k-place">${L.fPlace}</label><select id="k-place" class="kselect">${placeOptions(pre.place)}</select>
      ${(WF[id]&&WF[id].need==='time')?(()=>{const g=birthGeo(BIRTH)||placeGeo(pre.place);return `<div class="geo-row"><span class="klab">${L.geoT}</span><div class="geo-in"><input id="k-lat" type="text" inputmode="decimal" maxlength="9" placeholder="${esc(L.geoLat)}" aria-label="${esc(L.geoLat)}" value="${g?g.lat:''}"${g&&g.src!=='manual'?' data-auto="1"':''}><input id="k-lon" type="text" inputmode="decimal" maxlength="10" placeholder="${esc(L.geoLon)}" aria-label="${esc(L.geoLon)}" value="${g?g.lon:''}"${g&&g.src!=='manual'?' data-auto="1"':''}></div><p class="khint">${L.geoHint}</p><p class="kerr" id="k-gerr" hidden>${L.geoErr}</p></div>`})():''}
      <button type="button" class="cta" id="k-go">${L.kf.calc}</button></div>`;
  }
  function bindKForm(){
    const di=$('#k-date'),ti=$('#k-time'),nt=$('#k-notime'),go=$('#k-go');
    const fmt=(v,parts,sep)=>{const dg=v.replace(/\D/g,'');let o='',i=0;parts.forEach((n,k)=>{const sg=dg.slice(i,i+n);if(!sg)return;o+=(k?sep:'')+sg;i+=n});return o};
    const pd=()=>{const m=di.value.match(/^(\d{4})\.(\d{2})\.(\d{2})$/);if(!m)return null;const y=+m[1],mo=+m[2],d=+m[3];if(y<1901||y>2099)return null;const t=new Date(Date.UTC(y,mo-1,d));return t.getUTCMonth()===mo-1&&t.getUTCDate()===d?{y,m:mo,d}:null};
    const ptm=()=>{if(!ti||nt.checked)return '';const m=ti.value.match(/^(\d{2}):(\d{2})$/);return m&&+m[1]<24&&+m[2]<60?ti.value:null};
    const val=()=>{const a=pd(),b=ptm();$('#k-derr').hidden=!(di.value.length===10&&!a);if(ti)$('#k-terr').hidden=!(ti.value.length===5&&b===null);go.disabled=!(a&&b!==null);return a&&b!==null};
    di.addEventListener('input',()=>{di.value=fmt(di.value,[4,2,2],'.');val()});
    const la=$('#k-lat'),lo=$('#k-lon');if(la){$('#k-place').addEventListener('change',e=>{const g=placeGeo(e.target.value);la.value=g?g.lat:'';lo.value=g?g.lon:'';la.dataset.auto=lo.dataset.auto='1'});[la,lo].forEach(x=>x.addEventListener('input',()=>{x.dataset.auto='';$('#k-gerr').hidden=geoOK(la.value,lo.value)||(!la.value&&!lo.value)}))}
    if(ti){ti.addEventListener('input',()=>{ti.value=fmt(ti.value,[2,2],':');val()});nt.addEventListener('change',()=>{ti.disabled=nt.checked;if(nt.checked)ti.value='';val()})}
    val();
    go.onclick=()=>{if(!val())return;if(typeof Solar==='undefined'){toast(L.toastNet);return}
      const a=pd(),keepTime=!ti&&BIRTH&&BIRTH.time;saveBirth({y:a.y,m:a.m,d:a.d,lunar:false,leap:false,time:ti?(ptm()||null):(keepTime||null),place:$('#k-place').value,...(la?(geoOK(la.value,lo.value)?{lat:+la.value,lon:+lo.value,geoSrc:la.dataset.auto&&lo.dataset.auto?'city':'manual'}:{lat:null,lon:null,geoSrc:null}):{})});
      try{kFromBirth(BIRTH)}catch(e){toast(L.toastCalc);return}
      if(K.m==='gung'&&!K.inviter){renderK();return}WF[K.m]?markW(K.m):markK(K.m);kGo('res')};
  }
  function kFromBirth(b){const so=birthSolar(b),pl=b.place||defaultPlace(),t=b.time||null;
    K.inp={y:so.y,m:so.m,d:so.d,t,place:pl,date:`${so.y}.${pad(so.m)}.${pad(so.d)}`,time:t||'',notime:!t};
    K.r=SAJU.compute({y:so.y,m:so.m,d:so.d,lunar:false,time:t,...placeTZ(pl,so.y,so.m,so.d,t)})}
  const kEditBtn=()=>`<button type="button" class="kedit" data-kedit>${L.kf.editInfo}</button>`;
  const luckBadge=t=>`<span class="kluck l${t}">${L.kf.luck[t]}</span>`;
  const kEnd=()=>`<div class="kend"><button type="button" class="cta" data-kagain>${L.kf.again}</button><button type="button" class="kghost" data-khome>${L.homeBtn}</button></div>`;

  /* 윷점: three throws of four sticks; flat side up counts. 도1 개2 걸3, 윷·모 both 4 (encykorea). One result per category per day. */
  const YUT_H=['兒見慈母','鼠入倉中','昏夜得燭','蒼蠅遇春','大水逆流','罪中立功','飛蛾撲燈','金鐵遇火','鶴失羽翼','飢者得食','龍入大海','龜入筍中','樹木無根','死者復生','寒者得衣','貧者得寶',
    '日入雲中','霖天見日','弓失羽箭','鳥無羽翰','弱馬馱重','鶴登于天','飢鷹得肉','車無兩輪','嬰兒得乳','重病得藥','蝴蝶得花','弓得羽箭','拜見疎賓','河魚失水','水上生紋','龍得如意',
    '大魚入水','炎天贈扇','鷙鷹無爪','擲珠江中','龍頭生角','貧而且賤','貧士得祿','貓兒得鼠','魚變成龍','牛得蒭荳','樹花成實','沙門還俗','行人思家','馬無鞭策','行人得路','日照草露',
    '父母得子','有功無賞','龍入深淵','盲人直門','暗中見火','人無手臂','利見大人','角弓無弦','耳邊生風','穉兒得寶','得人還失','亂而不吉','生事茫然','魚呑釣鉤','飛鳥遇人','哥哥得弟'];
  /* luck per gua, 0 good 1 middling 2 bad: 111·112 good and 141 bad are from the source; the rest are fated's own reading of each verse */
  const YUT_LUCK='0000212120020200'+'2022202200001020'+'0022020200011101'+'0101102020112221';
  const yutIdx=code=>{const s=String(code);return (s[0]-1)*16+(s[1]-1)*4+(s[2]-1)};
  const YKEY='fated-yut';
  function yutStore(){try{const v=JSON.parse(localStorage.getItem(YKEY)||'{}');return v&&v.d===ymd(mmToday())?v:{d:ymd(mmToday()),r:{}}}catch(e){return {d:ymd(mmToday()),r:{}}}}
  function yutLocked(){const v=yutStore();return v.r&&v.r.all?v.r.all:null}
  function stick(){return crypto.getRandomValues(new Uint8Array(1))[0]<128}
  function sticksSVG(flats,roll){return `<div class="ysticks${roll?' roll':''}">${[0,1,2,3].map(i=>`<span class="ystick ${flats&&flats[i]?'flat':'round'}"></span>`).join('')}</div>`}
  function yutThrowView(){const t=K.yut.t,left=3-t.length,last=t[t.length-1];
    return `<div class="ythrow"><p class="kpick-t">${L.kf.m.yut.n}</p>
      <div id="ystage">${sticksSVG(last&&last.f,false)}</div>
      <div class="ymals">${[0,1,2].map(i=>t[i]?`<span class="ymal on"><b>${L.kf.yMal[t[i].k]}</b><small>${L.kf.yAnimal[t[i].k]}</small></span>`:`<span class="ymal"></span>`).join('')}</div>
      <p class="kpick-s">${left?L.kf.yHint(left):'&nbsp;'}</p>
      <button type="button" class="cta" data-ythrow${left?'':' disabled'}>${L.kf.yThrow}</button>
      <p class="r-note">${L.kf.yHow}</p></div>`}
  let yBusy=false;
  function yutThrow(){if(yBusy||!K.yut||K.yut.t.length>=3)return;yBusy=true;
    const f=[stick(),stick(),stick(),stick()],n=f.filter(Boolean).length,k=n===0?4:n-1; /* k: 0도 1개 2걸 3윷 4모 */
    const st=$('#ystage');if(st)st.innerHTML=sticksSVG(null,true);
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(()=>{K.yut.t.push({f,k});yBusy=false;
      if(K.yut.t.length<3){renderK();return}
      const v=K.yut.t.map(x=>Math.min(x.k+1,4)),code=v[0]*100+v[1]*10+v[2];
      const s=yutStore();s.r.all=code;try{localStorage.setItem(YKEY,JSON.stringify(s))}catch(e){}
      K.yut.code=code;K.yut.locked=false;ev('yut_done',{code});markK('yut');renderK();setTimeout(()=>{if(K.step==='throw')kGo('res')},reduce?0:650)},reduce?0:700);
  }
  function yutRes(){const code=K.yut.code,i=yutIdx(code),t=+YUT_LUCK[i],s=String(code),base=[78,60,42][t];
    const o={s:{love:clamp(base+(s[0]-2.5)*4),wealth:clamp(base+(s[1]-2.5)*4),career:clamp(base+(s[2]-2.5)*4),health:clamp(base)},kw:[['l0','el1','dg6'],['l1','el2','g4'],['l2','el2','dg1']][t],ln:{m:'yut',a:[i]}};saveRes('KOR','yut',o);
    const mal=d=>{const v=+d;return v===4?`${L.kf.yMal[3]}/${L.kf.yMal[4]}`:L.kf.yMal[v-1]};
    return `<section class="sheet kres"><p class="kgua">${L.kf.yGua(code)} · ${mal(s[0])} · ${mal(s[1])} · ${mal(s[2])}</p>
      <p class="kverse-h">${YUT_H[i]}</p><p class="kverse">${L.kf.yut[i]}</p>${luckBadge(t)}
      ${K.yut.locked?`<p class="r-note" style="margin-top:12px">${L.kf.yLocked}</p>`:''}${axisBlock(o)}</section>
      <div class="kcatline"><p class="sec-t">${L.kf.yReadT}</p><p>${L.kf.yRead[t]}</p></div><p class="r-note kfoot">${L.kf.yNote}</p>${kEnd()}`}

  /* 삼재: birth-year branch group → the three years whose branch starts the group's run (encykorea). Year boundary: 입춘, as in the saju engine. */
  const SJ_START=[2,11,8,5]; /* by branch %4: 子辰申→寅, 丑巳酉→亥, 寅午戌→申, 卯未亥→巳 */
  const zhiOfYear=y=>((y-4)%12+12)%12;
  function samjaeOf(bz,y){const k=(zhiOfYear(y)-SJ_START[bz%4]+12)%12;return k<3?k:-1}
  function samjaeRes(){
    const bz=K.r.P.year.z,t=mmToday(),nowZ=SAJU.compute({y:t.y,m:t.m,d:t.d,lunar:false,time:'12:00',tz:t.tz,lmt:0}).P.year.z;
    const Y=t.y-((zhiOfYear(t.y)-nowZ+12)%12===0?0:1); /* the current 입춘 year */
    const st=samjaeOf(bz,Y);let n=Y+1;while(samjaeOf(bz,n)!==0)n++;
    const grp=[0,1,2,3,4,5,6,7,8,9,10,11].filter(z=>z%4===bz%4).map(z=>L.animal[z]).join(' · ');
    const luck=st<0?0:st===2?1:2,SJS=[[62,70,66,76],[56,48,52,44],[58,54,56,50],[60,62,60,60]][st+1];
    const o={s:{love:SJS[0],wealth:SJS[1],career:SJS[2],health:SJS[3]},kw:[['l0','el1','dg3'],['l2','dg1','el2'],['l2','el2','g4'],['l1','dg3','el0']][st+1],ln:{m:'samjae',a:[Y,st]}};saveRes('KOR','samjae',o);
    const line=[...Array(12)].map((_,i)=>{const yy=Y+i,k=samjaeOf(bz,yy);return `<span class="ksj${k>=0?' s'+k:''}${i===0?' now':''}"><b>${String(yy).slice(2)}</b><small>${k>=0?L.kf.sjShort[k]:''}</small></span>`}).join('');
    return `<section class="sheet kres"><p class="kgua">${L.kf.sjTti(L.animal[bz])} · ${grp}</p>
      <p class="kverse-h">${st<0?L.kf.sjNone(Y):L.kf.sjNow(Y,L.kf.sjNames[st])}</p>${luckBadge(luck)}
      <p class="kverse">${st<0?L.kf.sjNoneD:L.kf.sjDesc[st]}</p>
      <p class="sec-t" style="margin-top:16px">${L.kf.sjLine}</p><div class="ksjline">${line}</div>
      <p class="r-note" style="margin-top:6px">${L.kf.sjNext(n,n+2)}</p>${axisBlock(o)}${kEditBtn()}</section>
      <div class="kcatline"><p class="sec-t">${L.kf.sjCharmT}</p><ul class="klist2">${L.kf.sjCharm.map(x=>`<li>${x}</li>`).join('')}</ul></div>
      <p class="r-note kfoot">${L.kf.sjNote}</p>${kEnd()}`;
  }

  /* 당사주: 12 stars on the 12 branches from 子; count lunar month from the year's branch, then day, then hour (encykorea) */
  const DG_AX=[[4,4,8,0,8],[-4,-4,-4,-10,0],[0,4,10,0,6],[-4,-10,-4,0,0],[0,4,4,0,8],[0,0,8,0,6],[4,10,0,4,0],[-6,0,2,-2,0],[-10,0,0,0,2],[-2,0,0,-8,-2],[4,2,4,0,8],[2,0,0,10,2]];
  const DG_H=['天貴','天厄','天權','天破','天奸','天文','天福','天驛','天孤','天刃','天藝','天壽'],DG_BAD=[0,1,0,1,0,0,0,1,1,1,0,0];
  function dangRes(){
    const r=K.r,lun=Solar.fromYmd(K.inp.y,K.inp.m,K.inp.d).getLunar(),lm=Math.abs(lun.getMonth()),ld=lun.getDay();
    const e=r.P.year.z,mi=(e+lm-1)%12,la=(mi+ld-1)%12,lf=r.P.hour?(la+r.P.hour.z)%12:null;
    const cards=[e,mi,la,lf].map((s,i)=>s==null?`<div class="kdg none"><p class="kdg-st">${L.kf.dgStage[i]}</p><p class="r-note">${L.kf.dgNoTime}</p></div>`:
      `<div class="kdg"><p class="kdg-st">${L.kf.dgStage[i]}</p><p class="kdg-h">${DG_H[s]}<small>${L.kf.dgStar[s]}</small></p>${luckBadge(DG_BAD[s]?2:0)}<p class="kdg-m">${L.kf.dgMean[s]}</p></div>`).join('');
    const ss=[e,mi,la,lf].filter(x=>x!=null),bad=ss.filter(s=>DG_BAD[s]).length,luck=bad===0?0:bad*2<=ss.length?1:2;
    const tot=[60,60,60,60,60];ss.forEach(x=>DG_AX[x].forEach((v,j)=>tot[j]+=v));
    const kw=[...new Set([lf,la,mi,e].filter(x=>x!=null))].slice(0,3).map(x=>'dg'+x);while(kw.length<3)kw.push(['l0','l1','l2'][luck]);
    const o={s:Object.fromEntries(AX.map((k,j)=>[k,clamp(tot[j])])),kw,ln:{m:'dang',a:[luck]}};saveRes('KOR','dang',o);
    return `<section class="sheet kres"><p class="kgua">${L.kf.dgLunar(lm,ld,lun.getMonth()<0)}</p><div class="kdgs">${cards}</div>${axisBlock(o)}${kEditBtn()}</section>
      <div class="kcatline"><p class="sec-t">${L.kf.dgSumT}</p><p>${L.kf.dgSum[luck]}</p></div><p class="r-note kfoot">${L.kf.dgNote}</p>${kEnd()}`;
  }

  /* 손 없는 날: lunar day ending 1·2 east, 3·4 south, 5·6 west, 7·8 north, 9 sky, 0 earth; sky/earth = no son (encykorea) */
  const SON_DIR=[5,0,0,1,1,2,2,3,3,4];
  function sonRes(){
    const t=mmToday(),lun=Solar.fromYmd(t.y,t.m,t.d).getLunar(),dir=SON_DIR[lun.getDay()%10],free=dir>=4;
    const wd=new Intl.DateTimeFormat(L.htmlLang,{weekday:'short'}),list=[];
    for(let i=1;i<=60&&list.length<6;i++){const dt=new Date(Date.UTC(t.y,t.m-1,t.d+i)),s=Solar.fromYmd(dt.getUTCFullYear(),dt.getUTCMonth()+1,dt.getUTCDate()),l=s.getLunar();
      if(l.getDay()%10===9||l.getDay()%10===0)list.push(`<li><b>${dt.getUTCMonth()+1}/${dt.getUTCDate()}</b> ${wd.format(dt)}<small>${L.kf.snLunar(Math.abs(l.getMonth()),l.getDay())}</small></li>`)}
    return `<section class="sheet kres"><p class="r-date" style="font-size:20px;margin:0">${t.y} . ${pad(t.m)} . ${pad(t.d)}</p><p class="kgua">${L.kf.snLunar(Math.abs(lun.getMonth()),lun.getDay())}</p>
      <div class="kson"><span class="kson-c${free?' free':''}">${L.kf.snDir[dir]}</span></div>
      <p class="kverse-h">${free?L.kf.snFree:L.kf.snAt(L.kf.snDir[dir])}</p>${luckBadge(free?0:1)}
      <p class="kverse">${free?L.kf.snFreeD:L.kf.snAvoid(L.kf.snDir[dir])}</p></section>
      <div class="kcatline"><p class="sec-t">${L.kf.snDoAllT}</p><ul class="klist2">${L.kf.snDo.map(x=>`<li>${x}</li>`).join('')}</ul></div>
      <div class="kcatline"><p class="sec-t">${L.kf.snList}</p><ul class="kdays">${list.join('')}</ul></div>
      <p class="r-note kfoot">${L.kf.snWhy}</p><p class="r-note kfoot">${L.kf.snNote}</p>${kEnd()}`;
  }

  /* ===== New Korean fortunes ===== */
  /* 띠 운세: this year's branch against your zodiac branch (합·삼합·충·원진). Birth year only. */
  function ttiForm(){return `<div class="kform"><h3>${L.kf.ttiYearT}</h3><label class="klab" for="k-year">${L.kf.ttiYear}</label>
    <input id="k-year" type="text" inputmode="numeric" maxlength="4" placeholder="1996" autocomplete="off" value="${K.ttiY||''}"><button type="button" class="cta" id="k-go" disabled>${L.kf.calc}</button></div>`}
  function bindTtiForm(){const yi=$('#k-year'),go=$('#k-go');const ok=()=>{const v=+yi.value;go.disabled=!(yi.value.length===4&&v>=1901&&v<=2099)};
    yi.addEventListener('input',()=>{yi.value=yi.value.replace(/\D/g,'');ok()});ok();go.onclick=()=>{K.ttiY=+yi.value;markK('tti');kGo('res')}}
  function curYear(){const t=mmToday(),z=SAJU.compute({y:t.y,m:t.m,d:t.d,lunar:false,time:'12:00',tz:t.tz,lmt:0}).P.year;return {y:t.y-((zhiOfYear(t.y)-z.z+12)%12===0?0:1),s:z.s,z:z.z}}
  function relOf(a,b){return a===b?2:SAJU.isLiuhe(a,b)?0:SAJU.isSamhap(a,b)?1:SAJU.isClash(a,b)?5:SAJU.isWonjin(a,b)?4:3}
  function ttiRes(){
    const z=BIRTH&&K.r?K.r.P.year.z:zhiOfYear(K.ttiY),Y=curYear(),rel=relOf(z,Y.z),base=[80,74,62,64,52,46][rel];
    const o={s:{love:clamp(base+(rel===0?6:0)),wealth:clamp(base),career:clamp(base+(rel===1?4:0)),health:clamp(base-(rel===5?6:0)),personality:70},
      kw:['an'+z,['l0','l0','l1','l1','l2','l2'][rel],'el'+SAJU.ZHI_EL[z]],ln:{m:'tti',a:[rel]}};saveRes('KOR','tti',o);
    return `<section class="sheet kres"><p class="kgua">${L.kf.sjTti(L.animal[z])} · ${SAJU.ZHI[z]}</p>
      <p class="kverse-h">${L.kf.ttiHead(Y.y,gj(Y.s,Y.z))}</p><span class="kluck l${rel<2?0:rel<4?1:2}">${L.kf.ttiRel[rel]}</span>
      <p class="kverse">${L.kf.ttiLine[rel]}</p>${axisBlock(o)}</section>
      <div class="kcatline"><p class="sec-t">${L.kf.tipT}</p><p>${L.kf.ttiTip[rel]}</p></div>${BIRTH?kEditBtn():''}${kEnd()}`}

  /* 궁합: two charts — day-stem union, day/year branch relations, and whether each supplies the other's helpful element */
  let GP=null; /* partner input */
  function gungForm(){const inv=K.inviter;return `<div class="kform"><h3>${L.kf.ghPartnerT}</h3>
    ${inv?'':`<label class="klab" for="k-pname">${L.kf.ghPName}</label><input id="k-pname" type="text" maxlength="20" autocomplete="off" value="${esc(GP&&GP.name||'')}">`}
    <label class="klab" for="k-pdate">${L.kf.ghPDate}</label><input id="k-pdate" type="text" inputmode="numeric" maxlength="10" placeholder="0000.00.00" autocomplete="off" value="${esc(GP&&GP.date||'')}">
    <p class="kerr" id="k-derr" hidden>${L.errDate}</p>
    <div class="krow"><label class="klab" for="k-ptime">${L.kf.fTime}</label><label class="kopt"><input type="checkbox" id="k-pnotime"${GP&&!GP.time?' checked':''}><span>${L.noTime}</span></label></div>
    <input id="k-ptime" type="text" inputmode="numeric" maxlength="5" placeholder="${esc(L.fTimePh)}" autocomplete="off" value="${esc(GP&&GP.time||'')}">
    <button type="button" class="cta" id="k-go">${L.kf.calc}</button></div>`}
  function bindGungForm(){const di=$('#k-pdate'),ti=$('#k-ptime'),nt=$('#k-pnotime'),go=$('#k-go'),nm=$('#k-pname');
    const fmt=(v,parts,sep)=>{const dg=v.replace(/\D/g,'');let o='',i=0;parts.forEach((n,k)=>{const sg=dg.slice(i,i+n);if(!sg)return;o+=(k?sep:'')+sg;i+=n});return o};
    const pd=()=>{const m=di.value.match(/^(\d{4})\.(\d{2})\.(\d{2})$/);if(!m)return null;const y=+m[1],mo=+m[2],d=+m[3];if(y<1901||y>2099)return null;const t=new Date(Date.UTC(y,mo-1,d));return t.getUTCMonth()===mo-1&&t.getUTCDate()===d?{y,m:mo,d}:null};
    const pt=()=>{if(nt.checked)return '';const m=ti.value.match(/^(\d{2}):(\d{2})$/);return m&&+m[1]<24&&+m[2]<60?ti.value:null};
    const val=()=>{const a=pd(),b=pt();$('#k-derr').hidden=!(di.value.length===10&&!a);go.disabled=!(a&&b!==null);return a&&b!==null};
    di.addEventListener('input',()=>{di.value=fmt(di.value,[4,2,2],'.');val()});ti.addEventListener('input',()=>{ti.value=fmt(ti.value,[2,2],':');val()});
    nt.addEventListener('change',()=>{ti.disabled=nt.checked;if(nt.checked)ti.value='';val()});ti.disabled=nt.checked;val();
    go.onclick=()=>{if(!val())return;const a=pd(),t=pt()||null;GP={name:nm?nm.value.trim():'',date:di.value,time:t,...a};markK('gung');kGo('res')}}
  function gungScore(A,B){/* A,B: {r,a} */
    const ds1=A.r.dS,ds2=B.r.dS,d1=A.r.P.day.z,d2=B.r.P.day.z,y1=A.r.P.year.z,y2=B.r.P.year.z,why=[];let sc=60,comp=60;
    if((ds1+5)%10===ds2){sc+=12;why.push('stem')}else if(SAJU.GAN_EL[ds1]===SAJU.GAN_EL[ds2])sc+=4;
    if(SAJU.isLiuhe(d1,d2)){sc+=12;why.push('bh')}else if(SAJU.isSamhap(d1,d2)){sc+=8;why.push('bs')}
    if(SAJU.isClash(d1,d2)){sc-=12;why.push('bc')}else if(SAJU.isWonjin(d1,d2)){sc-=8;why.push('bw')}
    if(SAJU.isLiuhe(y1,y2))sc+=6;else if(SAJU.isSamhap(y1,y2))sc+=4;if(SAJU.isClash(y1,y2))sc-=6;else if(SAJU.isWonjin(y1,y2))sc-=4;
    const top=a=>a.count.indexOf(Math.max(...a.count));
    if(top(B.a)===A.a.yong){sc+=8;comp+=14;why.push('c1')}if(top(A.a)===B.a.yong){sc+=8;comp+=14;why.push('c2')}
    if(!why.length)why.push('none');
    return {sc:Math.max(25,Math.min(96,sc)),comp:clamp(comp),why}}
  function gungRes(){
    const me=birthInput(BIRTH),A={r:K.r,a:SAJU.analyze(K.r,me.gender||'f')};
    const src=K.inviter?K.inviter.inp:{y:GP.y,m:GP.m,d:GP.d,lunar:false,time:GP.time,...placeTZ(me.place,GP.y,GP.m,GP.d,GP.time)};
    const rB=SAJU.compute(src),B={r:rB,a:SAJU.analyze(rB,src.gender||'m')},g=gungScore(A,B),tier=g.sc>=78?0:g.sc>=60?1:2;
    const pn=K.inviter?(K.inviter.name||L.invFriend):(GP.name||L.kf.ghThey),mn=me.name||L.kf.ghMe;
    const o={s:{love:g.sc,personality:g.comp},kw:[['l0','an7','el1'],['l1','g1','el2'],['l2','g4','an10']][tier],ln:{m:'gung',a:[tier]}};saveRes('KOR','gung',o);
    const code=encodeInput({...me,gender:me.gender||'f'}),url=HOSTED?`${location.origin}/?g=${code}&n=${encodeURIComponent(me.name||'')}&utm_source=invite`:`${location.href.split('#')[0]}#g-${code}`;
    return `<section class="sheet kres"><p class="kgua">${esc(L.kf.ghAnd(mn,pn))}</p>
      <div class="kscore"><b>${g.sc}</b><span>/100</span></div><span class="kluck l${tier}">${L.kf.luck[tier]}</span>
      <p class="kverse">${L.kf.ghLine[tier]}</p>${axisBlock(o)}</section>
      <div class="kcatline"><p class="sec-t">${L.kf.ghWhyT}</p><ul class="klist2">${g.why.map(k=>`<li>${L.kf.ghWhy[k]}</li>`).join('')}</ul></div>
      ${K.inviter?'':`<div class="kcatline"><p class="sec-t">${L.kf.ghInvite}</p><p>${L.kf.ghInviteP}</p><button type="button" class="cta kinv" data-kinv="${esc(url)}">${L.copyLink}</button></div>`}${kEnd()}`}
  kvBody.addEventListener('click',async e=>{const b=e.target.closest('[data-kinv]');if(!b)return;ev('share',{method:'invite',m:'gung'});
    toast(await copyText(L.kf.ghInviteText(BIRTH&&BIRTH.name||'')+'\n'+b.dataset.kinv)?L.toastLinkCopied:L.toastCopyFail)});
  function openInvite(inv){K={m:'gung',step:'intro',inp:null,yut:null,inviter:inv};closeMenus();kv.hidden=false;ev('invite_open');
    if(BIRTH){try{kFromBirth(BIRTH)}catch(e){}markK('gung');K.step='res'}else K.step='in';renderK();
    toast(L.kf.ghInvT(inv.name||L.invFriend))}

  /* 2027 신년운 (丁未年): the year's stem as a ten-god group, its branch against your day branch, and fire/earth against your helpful element */
  const NY={y:2027,s:3,z:7};
  function nyRes(){
    const r=K.r,a=SAJU.analyze(r,(BIRTH&&BIRTH.gender)||'f'),g=GRP[SAJU.tenGod(r.dS,NY.s)],dz=r.P.day.z,male=BIRTH&&BIRTH.gender==='m';
    const t=[62,62,62,62,62];const add=(i,v)=>t[i]+=v;
    [[()=>{add(2,4);add(1,-6);add(4,6)}],[()=>{add(0,8);add(2,4)}],[()=>{add(1,12);if(male)add(0,6)}],[()=>{add(2,12);if(!male)add(0,6);add(3,-4)}],[()=>{add(3,6);add(2,4);add(4,4)}]][g][0]();
    const yy=[1,2].includes(a.yong),gi=[1,2].includes(a.gi);if(yy)t.forEach((_,i)=>t[i]+=6);if(gi)t.forEach((_,i)=>t[i]-=6);
    const br=SAJU.isLiuhe(dz,NY.z)?'hap':SAJU.isSamhap(dz,NY.z)?'sam':SAJU.isClash(dz,NY.z)?'clash':SAJU.isWonjin(dz,NY.z)?'won':'none';
    if(br==='hap')add(0,6);if(br==='sam')add(2,4);if(br==='clash'){add(0,-8);add(3,-8)}if(br==='won')add(0,-4);
    const s=Object.fromEntries(AX.map((k,i)=>[k,clamp(t[i])])),avg=t.reduce((x,y)=>x+y,0)/5,tier=avg>=70?0:avg>=58?1:2;
    const o={s,kw:['g'+g,['l0','l1','l2'][tier],'el'+(yy?a.yong:2)],ln:{m:'ny',a:[g]}};saveRes('KOR','ny',o);
    const good=[];for(let m=1;m<=12;m++){const P=SAJU.compute({y:NY.y,m,d:15,lunar:false,time:'12:00',tz:540,lmt:0}).P.month;if(SAJU.GAN_EL[P.s]===a.yong||SAJU.ZHI_EL[P.z]===a.yong)good.push(m)}
    return `<section class="sheet kres"><p class="kgua">${gj(NY.s,NY.z)} · ${SAJU.tenGod(r.dS,NY.s)}</p>
      <p class="kverse-h">${L.kf.nyHead(NY.y)}</p><span class="kluck l${tier}">${L.kf.luck[tier]}</span>
      <p class="kverse">${L.kf.nyLine[g]}</p>${axisBlock(o)}</section>
      <div class="kcatline"><p class="sec-t">${L.kf.nyBrT}</p><p>${L.kf.nyBr[br]}</p></div>
      <div class="kcatline"><p class="sec-t">${L.kf.nyMonthsT}</p><p>${good.length?good.slice(0,4).map(L.kf.nyMonth).join(' · '):L.kf.nyNoMonth}</p></div>${kEditBtn()}${kEnd()}`}

  /* language switch hook */
  function kfApply(){
    document.querySelectorAll('[data-kf]').forEach(el=>{el.textContent=L.kf[el.dataset.kf]});
    renderCatFlow();renderHomeK();renderKProg();
    if(!flow.hidden&&step===1)$('#s1-quote').innerHTML=L.kf.q1[catIdx(CAT)];
    if(!kv.hidden)renderK();
  }
