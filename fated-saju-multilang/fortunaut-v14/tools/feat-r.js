  /* ===== Home "today" card (R1), daily visit log (R4), share image (R3), cross-country cards (R5) =====
     Everything is computed in the browser from the date and the saved birth data; nothing leaves the device. */
  const FX={title:NM('오늘의 운세','Today’s fortune','今日の運勢','今日运势','ယနေ့ ကံ'),
    empty:NM('생년월일을 한 번 넣어 두면 매일 나만의 오늘 운세를 여기서 보여 드려요.','Add your birth date once and your own fortune for today appears here every day.','生年月日を一度入れておくと、毎日ここにあなたの今日の運勢が出ます。','输入一次出生日期，每天都会在这里显示你的今日运势。','မွေးနေ့ကို တစ်ခါ ထည့်ထားရင် နေ့တိုင်း ဒီမှာ ကိုယ့် ယနေ့ကံ ပြပေးမယ်။'),
    add:NM('생년월일 넣기','Add birth date','生年月日を入れる','输入出生日期','မွေးနေ့ ထည့်မယ်'),lucky:NM('행운','Lucky','ラッキー','幸运','ကံကောင်း'),doT:NM('해볼 것','Try','やってみる','试试','လုပ်ကြည့်ရန်'),
    more:NM('자세히 보기','See details','くわしく見る','查看详情','အသေးစိတ်'),dayOf:NM('{g}의 날','{g} day','{g}の日','{g}日','{g} နေ့'),asia:NM('오늘의 아시아','Today across Asia','今日のアジア','今日亚洲','ယနေ့ အာရှ'),
    img:NM('이미지로 공유','Share as image','画像でシェア','分享图片','ပုံအဖြစ် မျှဝေမယ်'),hint:NM('이미지를 길게 눌러 저장하거나 공유하세요.','Press and hold the image to save or share it.','画像を長押しして保存・共有してください。','长按图片即可保存或分享。','ပုံကို ဖိထားပြီး သိမ်းပါ သို့မဟုတ် မျှဝေပါ။'),
    save:NM('저장하기','Save','保存','保存','သိမ်းမယ်'),close:NM('닫기','Close','閉じる','关闭','ပိတ်မယ်'),sajuOf:NM('사주로 본 {c}운','{c} luck by saju','四柱で見る{c}運','八字看{c}运','ဆာဂျူနဲ့ {c} ကံ'),
    visitT:NM('방문 기록','Visit log','訪問の記録','访问记录','လာရောက်မှု မှတ်တမ်း'),visitS:NM('이번 달 {n}일 들렀어요. 빠진 날이 있어도 괜찮아요.','You stopped by {n} days this month. Missing a day is fine.','今月は{n}日立ち寄りました。休んだ日があっても大丈夫です。','本月来过{n}天，漏掉几天也没关系。','ဒီလ {n} ရက် ဝင်ခဲ့တယ်။ ရက်ကျော်သွားလည်း ရပါတယ်။'),
    crossT:NM('같은 생년월일, 다른 나라 방식으로','Same birthday, another country’s way','同じ生年月日を、別の国の方法で','同一生日，换个国家的方法看','မွေးနေ့တူ၊ တခြားနိုင်ငံ နည်းနဲ့'),crossNew:NM('도장 아직 없음','No stamp yet','スタンプ未取得','还没有印章','တံဆိပ် မရသေး')};
  const firstSent=s=>{s=String(s||'');const m=s.match(/^.*?[.。!?！？](?=\s|$)/);return (m?m[0]:s).trim()};
  /* today in four traditions that need no birth data: Korean day pillar, Japanese rokuyō, Thai day colour, Burmese weekday sign */
  function asiaRows(){const lt=localToday(),wd=new Date(lt.y,lt.m-1,lt.d).getDay(),cn=c=>(L.kf.cty[c]||{}).n||c,rows=[];
    try{const P=SAJU.compute({y:lt.y,m:lt.m,d:lt.d,lunar:false,time:'12:00',tz:lt.tz,lmt:0}).P.day;rows.push({id:'saju',c:cn('KOR'),t:`${gj(P.s,P.z)}${LANG==='ko'?` (${gjk(P.s,P.z)})일`:''}`})}catch(e){}
    try{const r=rkOf(lt.y,lt.m,lt.d);rows.push({id:'rokuyo',c:cn('JPN'),t:`${r[0]} · ${firstSent(T(P4(r[3])))}`})}catch(e){}
    try{rows.push({id:'thcolor',c:cn('THA'),t:T(THC[wd][0]),dot:THC[wd][1]})}catch(e){}
    try{rows.push({id:'mmday',c:cn('MMR'),t:T(MWD[wd][0])})}catch(e){}
    return rows}
  /* daily visit log: one date per day the home opens; kept 400 days; never a streak warning */
  const VLOG='fn-visits';
  const visits=()=>{try{const v=JSON.parse(localStorage.getItem(VLOG)||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string'):[]}catch(e){return []}};
  function markVisit(){const lt=localToday(),k=`${lt.y}-${pad(lt.m)}-${pad(lt.d)}`,v=visits();if(v.includes(k))return;v.push(k);try{localStorage.setItem(VLOG,JSON.stringify(v.slice(-400)))}catch(e){}}
  function visitHTML(){const v=new Set(visits()),lt=localToday(),now=new Date(lt.y,lt.m-1,lt.d),mon=new Date(now);mon.setDate(now.getDate()-((now.getDay()+6)%7));
    const key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,days=[...Array(7)].map((_,i)=>{const d=new Date(mon);d.setDate(mon.getDate()+i);return d});
    let wn=d=>String(d.getDate());try{const f=new Intl.DateTimeFormat(L.htmlLang||'en',{weekday:'narrow'});wn=d=>f.format(d)}catch(e){}
    const n=[...v].filter(k=>k.startsWith(`${lt.y}-${pad(lt.m)}-`)).length;
    return `<p class="cv-sec">${esc(T(FX.visitT))}</p><div class="vlog"><div class="vweek">${days.map(d=>`<span class="vday${v.has(key(d))?' on':''}${key(d)===key(now)?' today':''}"><i>${v.has(key(d))?'✓':''}</i><small>${esc(wn(d))}</small></span>`).join('')}</div>
      <p class="vsum">${esc(T(FX.visitS).replace('{n}',n))}</p></div>`}
  let tcCache={k:'',h:''};
  function todayCard(){markVisit();
    const rows=asiaRows(),asia=rows.length?`<p class="tc-sub">${esc(T(FX.asia))}</p><div class="tc-asia">${rows.map(r=>`<button type="button" class="tc-row" data-xopen="${r.id}"><span class="tc-c">${esc(r.c)}</span><span class="tc-t">${r.dot?`<i class="tc-dot" style="background:${r.dot}"></i>`:''}${esc(r.t)}</span></button>`).join('')}</div>`:'';
    let day='';const lt=localToday();try{day=new Date(lt.y,lt.m-1,lt.d).toLocaleDateString(L.htmlLang||'en',{month:'long',day:'numeric',weekday:'short'})}catch(e){day=`${lt.m}/${lt.d}`}
    if(!BIRTH)return `<section class="tcard"><p class="tcard-k">${esc(T(FX.title))} · ${esc(day)}</p><p class="tcard-l">${esc(T(FX.empty))}</p>${asia}<button type="button" class="tcard-go" data-tgo="form">${esc(T(FX.add))}</button></section>`;
    if(typeof Solar==='undefined')return '';
    const key=[LANG,lt.y,lt.m,lt.d,JSON.stringify(BIRTH)].join('|');if(tcCache.k===key)return tcCache.h;
    let h='';try{const t=todayOf(),G=L.tgToday[t.god]||[],g=LANG==='ko'?`${SAJU.KO[t.god]}(${t.god})`:t.god;
      h=`<section class="tcard"><p class="tcard-k">${esc(T(FX.title))} · ${esc(day)}${BIRTH.name?` · ${esc(BIRTH.name)}`:''}</p>
        <p class="tcard-h"><span class="tcard-gj">${gj(t.T.s,t.T.z)}</span><span>${esc(T(FX.dayOf).replace('{g}',g))}</span><span class="kluck l${t.tier}">${L.kf.luck[t.tier]}</span></p>
        <p class="tcard-l">${esc(G[0]||'')}</p>${G[2]?`<p class="tc-do"><b>${esc(T(FX.doT))}</b> ${esc(G[2])}</p>`:''}
        <p class="tcard-lk"><b>${esc(T(FX.lucky))}</b> ${esc(L.elColor[t.a.yong])} · ${esc(L.elDir[t.a.yong])}${t.luckyH.length?' · '+esc(t.luckyH[0]):''}</p>
        ${asia}<div class="tc-btns"><button type="button" class="tcard-go" data-tgo="more">${esc(T(FX.more))}</button><button type="button" class="tc-img" data-shimg="today">${esc(T(FX.img))}</button></div></section>`}catch(e){h=''}
    tcCache={k:key,h};return h}
  function todayOf(){const p=birthInput(BIRTH),r=SAJU.compute(p),a=SAJU.analyze(r,p.gender),t=todayInfo(r,a);return {...t,a,tier:t.sc>=72?0:t.sc>=55?1:2}}
  /* R5: the same birthday read by other countries, countries without a stamp first */
  function crossCards(){const ids=['bazi','kyusei','tuvi','mmday','vedic','thcolor'].filter(id=>WF[id]&&!WF[id].soon);
    const list=ids.map(id=>({id,c:WF[id].c,done:VISITED.includes(WF[id].c)})).sort((a,b)=>a.done-b.done).slice(0,3);
    return `<section class="xcards"><h4>${esc(T(FX.crossT))}</h4><div class="xgrid">${list.map(x=>`<button type="button" class="xc" data-xopen="${x.id}"><span class="xc-c">${esc((L.kf.cty[x.c]||{}).n||x.c)}</span><b>${esc(uiName(x.id))}</b>${x.done?'':`<small>${esc(T(FX.crossNew))}</small>`}</button>`).join('')}</div></section>`}
  /* R3: a 1080x1350 image card. Share sheet where the browser allows files; otherwise show the image to press-and-hold. No birth date on the image. */
  const loadImg=src=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src});
  function wrapText(x,text,maxW){const seg=typeof Intl!=='undefined'&&Intl.Segmenter?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(String(text))].map(s=>s.segment):[...String(text)];
    const out=[];let line='';for(const ch of seg){const t=line+ch;if(x.measureText(t).width>maxW&&line){const sp=line.lastIndexOf(' ');if(sp>0&&ch!==' '){out.push(line.slice(0,sp));line=line.slice(sp+1)+ch}else{out.push(line);line=ch.trimStart()}}else line=t}if(line)out.push(line);return out}
  async function shareImage(kind){let data=null;
    try{if(kind==='today'&&BIRTH){const t=todayOf(),G=L.tgToday[t.god]||[];data={k:`${T(FX.title)} · ${new Date(t.y,t.m-1,t.d).toLocaleDateString(L.htmlLang||'en',{month:'long',day:'numeric'})}`,big:gj(t.T.s,t.T.z),sub:`${T(FX.dayOf).replace('{g}',LANG==='ko'?SAJU.KO[t.god]:t.god)} · ${L.kf.luck[t.tier]}`,line:G[0]||'',extra:asiaRows().map(r=>`${r.c} · ${r.t}`),stamp:'KOR'}}
      else if(kind==='saju'&&R[0]){const it=R[0],o=sajuOut(it.p,it.r,it.a),f=catFocus(it,o);data={k:T(FX.sajuOf).replace('{c}',f.cat).replace('運運','運').replace('运运','运'),big:'',sub:'',line:f.head,axes:AX.map((k,i)=>o.s[k]==null?null:[L.kf.ax[i],o.s[k]]).filter(Boolean),tags:o.kw.map(k=>'#'+(L.kf.kw[k]||k)),stamp:'KOR'}}}catch(e){data=null}
    if(!data){toast(L.toastCopyFail);return}
    try{if(document.fonts&&document.fonts.ready)await document.fonts.ready}catch(e){}
    const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),fam=getComputedStyle(document.documentElement).getPropertyValue('--font').trim()||'sans-serif';
    x.fillStyle='#f7f1e3';x.fillRect(0,0,W,H);x.strokeStyle='#5a1d1d';x.lineWidth=10;x.strokeRect(40,40,W-80,H-80);x.lineWidth=3;x.strokeRect(62,62,W-124,H-124);
    const st=STAMPS.find(s=>s.id===data.stamp),[sImg,logo]=await Promise.all([st&&st.img?loadImg(st.img):null,loadImg('logo-full.webp')]);
    if(sImg){x.save();x.globalAlpha=.9;x.translate(W-250,250);x.rotate(-.12);x.drawImage(sImg,-150,-150,300,300);x.restore()}
    let y=170;x.fillStyle='#9a7034';x.font=`800 40px ${fam}`;for(const l of wrapText(x,data.k,700)){x.fillText(l,120,y);y+=54}
    if(data.big){y+=40;x.fillStyle='#5a1d1d';x.font=`900 150px "Noto Serif KR",serif`;x.fillText(data.big,112,y+110);y+=170}
    if(data.sub){x.fillStyle='#1d1b22';x.font=`800 46px ${fam}`;for(const l of wrapText(x,data.sub,840)){x.fillText(l,120,y);y+=62}y+=10}
    y=Math.max(y,data.big?y:330);x.fillStyle='#1d2b4f';x.font=`900 58px ${fam}`;for(const l of wrapText(x,data.line,840)){x.fillText(l,120,y+20);y+=78}y+=40;
    if(data.axes){x.font=`700 38px ${fam}`;for(const [lab,v] of data.axes){x.fillStyle='#3d3844';x.fillText(lab,120,y);x.fillStyle='#eee7da';x.fillRect(330,y-28,520,22);x.fillStyle='#f0b429';x.fillRect(330,y-28,520*v/100,22);x.fillStyle='#1d2b4f';x.fillText(String(v),880,y);y+=66}y+=10}
    if(data.tags){x.fillStyle='#5a1d1d';x.font=`800 40px ${fam}`;x.fillText(data.tags.join('  '),120,y+10);y+=70}
    if(data.extra){x.fillStyle='#3d3844';x.font=`600 36px ${fam}`;for(const e of data.extra.slice(0,4)){const ls=wrapText(x,e,840);x.fillText(ls[0]+(ls.length>1?'…':''),120,y);y+=56}}
    if(logo){const lh=70,lw=logo.width*lh/logo.height;x.drawImage(logo,(W-lw)/2,H-170,lw,lh)}
    const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob){toast(L.toastCopyFail);return}
    const file=new File([blob],'fortunaut.png',{type:'image/png'});ev('share_image',{kind});
    try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Fortunaut'});return}}catch(e){if(e&&e.name==='AbortError')return}
    const url=URL.createObjectURL(blob),box=document.createElement('div');box.className='shimg';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
    box.innerHTML=`<div class="shimg-in"><img src="${url}" alt="${esc(data.k)}"><p>${esc(T(FX.hint))}</p><div class="shimg-b"><a class="sbtn main" href="${url}" download="fortunaut.png">${esc(T(FX.save))}</a><button type="button" class="sbtn" data-shclose>${esc(T(FX.close))}</button></div></div>`;
    const shut=()=>{box.remove();URL.revokeObjectURL(url)};box.addEventListener('click',e=>{if(e.target===box||e.target.closest('[data-shclose]'))shut()});document.body.appendChild(box)}
  document.addEventListener('click',e=>{const b=e.target.closest('[data-shimg]');if(b){e.preventDefault();e.stopPropagation();shareImage(b.dataset.shimg);return}
    const xo=e.target.closest('[data-xopen]');if(xo){const id=xo.dataset.xopen;ev('cross_open',{m:id});if(!flow.hidden)closeFlow();if(id==='saju'){openFlow();return}openMethod(id)}});
