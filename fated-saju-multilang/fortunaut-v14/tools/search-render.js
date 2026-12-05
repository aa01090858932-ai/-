  /* ===== Search results =====
     Order: shortcuts to the app's own screens (사주 보기, topics, map, passport…) → country hub → glossary terms → fortunes.
     An empty box shows recent searches, popular fortunes and countries. Coming-soon items always sort after open ones. */
  const RECENT_KEY='fn-recent';
  const recentGet=()=>{try{const v=JSON.parse(localStorage.getItem(RECENT_KEY)||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string').slice(0,5):[]}catch(e){return []}};
  const recentAdd=s=>{s=clean(String(s||'').replace(/\s+/g,' ')).slice(0,20);if(!s)return;const v=[s,...recentGet().filter(x=>x!==s)].slice(0,5);try{localStorage.setItem(RECENT_KEY,JSON.stringify(v))}catch(e){}};
  const GOKW={saju:'사주 사주보기 오늘의운세 오늘운세 오늘 조선점집 점집 운세보기 saju fourpillars todaysfortune today dailyfortune 四柱 四柱推命 今日の運勢 今日 八字 今日运势 今天 ဆာဂျူ',
    love:'연애 사랑 애정 love romance 恋愛 恋 爱情 恋爱 အချစ်',money:'재물 돈 금전 재산 money wealth finance お金 金運 财运 钱 財運 ငွေ ငွေကြေး',
    job:'취업 직장 직업 일 커리어 합격 job career work 仕事 就職 事业 工作 အလုပ်',happy:'행복 마음 happiness happy 幸せ 幸福 ပျော်ရွှင်မှု',
    family:'가정 가족 부모 배우자 family 家庭 家族 မိသားစု',future:'미래 앞날 future 未来 အနာဂတ်',
    map:'지도 세계지도 map worldmap 地図 世界地図 地图 世界地图 မြေပုံ',pass:'여권 내여권 도장 스탬프 종합리포트 리포트 passport stamp stamps report パスポート スタンプ 护照 印章 报告 ပတ်စပို့',
    set:'설정 언어 글자크기 settings setting language 設定 言語 设置 语言 ဆက်တင်',login:'로그인 계정 회원가입 login account signin ログイン アカウント 登录 账号 အကောင့်',
    gloss:'용어 용어풀이 사전 glossary terms 用語 用語解説 术语 ဝေါဟာရ'};
  const GOW={};Object.entries(GOKW).forEach(([k,v])=>GOW[k]=new Set(v.split(' ').map(snorm)));
  function shortcuts(raw){const ws=raw.trim().split(/\s+/).filter(t=>t&&!FILL.test(t)).map(cleanTok),toks=ws.map(snorm).filter(Boolean),all=snorm(ws.join(''));const out=[];
    const hit=k=>GOW[k].has(all)||toks.some(t=>GOW[k].has(t));
    if(hit('saju'))out.push({go:'saju',label:T(SUI.sajuGo)});
    CATS.forEach((c,i)=>{if(hit(c))out.push({go:'cat:'+c,label:T(SUI.catGo).replace('{c}',L.kf.cats[i]).replace('運運','運').replace('运运','运')})});
    const login=(mainMenu.querySelector('[data-mm="login"] span')||{}).textContent||'Login';
    [['map',L.tabMap],['pass',L.tabPass],['set',L.tabSet],['login',login],['gloss',L.glossTitle]].forEach(([k,l])=>{if(hit(k))out.push({go:k,label:l})});
    const bd=raw.replace(/\s+/g,'').match(/^((?:19|20)\d\d)[.\-/年]?(\d{1,2})[.\-/月]?(\d{1,2})日?$/);
    if(bd){const y=+bd[1],m=+bd[2],d=+bd[3];if(y>=1901&&y<=2099&&m>=1&&m<=12&&d>=1&&d<=31){const ds=`${y}.${pad(m)}.${pad(d)}`;out.push({go:'birth:'+ds,label:`${T(SUI.birthGo)} (${ds})`})}}
    return out.slice(0,4)}
  /* glossary terms: names (any language, hanja, Hangul) first; the explanation text only for words of 3+ characters such as 도화살 */
  function termHits(raw){const G=L.gloss;if(!G)return [];const qs=snorm(raw.trim().split(/\s+/).filter(t=>t&&!FILL.test(t)).map(cleanTok).join(''));if(qs.length<2)return [];
    const names=[],bodies=[];
    for(const k of Object.keys(G)){const nm=snorm([L,I18N.ko,I18N.en].map(p=>p&&p.gloss&&p.gloss[k]?p.gloss[k][0]+' '+p.gloss[k][1]:'').join(' '));
      if(nm.includes(qs)){names.push(k);continue}
      if(qs.length>=3){const bd=snorm(strip(G[k][2])+' '+(I18N.ko.gloss&&I18N.ko.gloss[k]?strip(I18N.ko.gloss[k][2]):''));if(bd.includes(qs))bodies.push(k)}}
    return (names.length?names:bodies).slice(0,3)}
  function startPanel(){const rec=recentGet(),pop=['saju','gung','tti','ny','tarot','omikuji'].map(uiName),cs=STAMPS.map(st=>(L.kf.cty[st.id]||{}).n||st.id);
    const chips=a=>`<div>${a.map(s=>`<button type="button" class="sr-chip" data-sq="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;
    return `<div class="sr-start">${rec.length?`<p class="sr-sh">${T(SUI.recent)}<button type="button" class="sr-clr" data-recentclear>${T(SUI.clearRecent)}</button></p>${chips(rec)}`:''}
      <p class="sr-sh">${T(SUI.popular)}</p>${chips(pop)}<p class="sr-sh">${T(SUI.countriesT)}</p>${chips(cs)}</div>`}
  function renderSearch(raw){raw=String(raw||'');const has=raw.trim().length>0;
    if(!has){if(barS.hidden){results.hidden=true;home.hidden=false;return}results.hidden=false;home.hidden=true;lastRQ='';results.innerHTML=startPanel();return}
    results.hidden=false;home.hidden=true;
    const fresh=raw!==lastRQ;if(fresh){srLimit=12;lastRQ=raw}
    const r=runSearch(raw,srLimit);let h='';
    const go=r.empty?[]:shortcuts(raw);
    if(go.length)h+=`<div class="sr-go"><p><b>${T(SUI.goT)}</b></p>${go.map(x=>`<button type="button" class="sr-chip sr-gochip" data-go="${esc(x.go)}">${esc(x.label)}</button>`).join('')}</div>`;
    const cd=r.empty?null:detectCountry(raw);if(cd){h+=hubHTML(cd.c,cd.rest);r.list=r.list.filter(x=>x.e.c!==cd.c);r.anyExact=true}
    const terms=r.empty?[]:termHits(raw);
    h+=terms.map(k=>{const G=L.gloss[k],a=strip(LANG==='ko'?G[1]:G[0]),b=strip(LANG==='ko'?G[0]:G[1]),d=strip(G[2]);
      return `<article class="sr sr-term" data-gterm="${k}"><p class="sr-u">Fortunaut › ${T(SUI.termT)}</p><button type="button" class="sr-t" data-gterm="${k}">${esc(a)} <small>${esc(b)}</small></button><p class="sr-s">${esc(d.slice(0,120))}${d.length>120?' …':''}</p></article>`}).join('');
    if(r.list.length&&!r.anyExact&&!terms.length&&!go.length){const best=r.list.slice(0,3).map(x=>uiName(x.e.id));
      h+=`<div class="sr-did"><p>${T(SUI.near)}</p><p><b>${T(SUI.did)}</b> ${best.map(b=>`<button type="button" class="sr-chip" data-sq="${esc(b)}">${esc(b)}</button>`).join('')}</p></div>`}
    if(r.list.length){h+=`<p class="sr-n">${T(SUI.res)} · ${r.total>r.list.length?r.list.length+'+':r.list.length}</p>`+r.list.map(({e},i)=>{const sec=bestSec(e,r.q,r.toks),cn=esc((L.kf.cty[e.c]||{}).n||e.c),links=i===0&&e.parts?Object.keys(e.parts).filter(k=>e.parts[k]):[];
        return `<article class="sr" data-artopen="${e.id}" data-artsecq="${sec}">
        <p class="sr-u">Fortunaut › ${cn} › ${esc(e.title)}</p>
        <button type="button" class="sr-t" data-artopen="${e.id}" data-artsecq="${sec}">${esc(e.title)}${sec!=='mean'?` – ${T(AUI[sec])}`:''}</button>
        ${e.place?`<p class="sr-c">📍 ${esc(e.place)}${e.soon?' · '+L.soon:''}</p>`:e.soon?`<p class="sr-c">${L.soon}</p>`:''}
        <p class="sr-s">${snippet(e,r.q,r.toks)}</p>
        ${links.length>1?`<div class="sr-links">${links.map(k=>`<button type="button" data-artopen="${e.id}" data-artsecq="${k}">${T(AUI[k])}</button>`).join('')}</div>`:''}
        ${e.soon?'':`<div class="sr-b"><button type="button" class="sr-btn" data-sropen="${e.id}">${T(SUI.open)}</button></div>`}</article>`}).join('');
      if(r.total>r.list.length)h+=`<button type="button" class="sr-more" data-srmore>${T(SUI.more)}</button>`}
    else if(!cd&&!terms.length&&!go.length)h+=`<p class="sr-n">${esc(T(SUI.noneQ).replace('{q}',raw.trim().slice(0,30)))}</p>`;
    h+=`<div class="sr-try"><p><b>${T(SUI.tryT)}</b></p>${suggestions(r).map(sq=>`<button type="button" class="sr-chip" data-sq="${esc(sq)}">${esc(sq)}</button>`).join('')}</div>`;
    results.innerHTML=h;if(fresh)scrollTo(0,0);ev('search',{q:raw.slice(0,40),n:r.list.length,exact:r.anyExact})}
  /* shortcut targets; opening one remembers the search so the back button returns to it */
  function goTo(act){retQ=q.value;retY=scrollY;
    if(act==='saju'){openFlow();return}
    if(act.startsWith('cat:')){openFlow();const b=catFlow.querySelector(`[data-cat="${act.slice(4)}"]`);if(b)b.click();return}
    if(act.startsWith('birth:')){openFlow();const d=flow.querySelector('[data-k="date"]');if(d){d.value=act.slice(6);d.dispatchEvent(new Event('input',{bubbles:true}))}return}
    if(act==='map'){closeSearch();setNav('map');openMap();return}
    if(act==='pass'||act==='set'){openTab(act);return}
    retQ='';
    if(act==='login'){closeSearch();const b=mainMenu.querySelector('[data-mm="login"]');if(b)b.click();return}
    if(act==='gloss')openGloss(null)}
  results.addEventListener('click',e=>{const c=e.target.closest('[data-sq]');if(c){q.value=c.dataset.sq;update();q.focus();return}
    if(e.target.closest('[data-recentclear]')){try{localStorage.removeItem(RECENT_KEY)}catch(_){}renderSearch('');return}
    if(e.target.closest('[data-srmore]')){srLimit+=12;renderSearch(q.value);return}
    const g=e.target.closest('[data-go]');if(g){recentAdd(q.value);goTo(g.dataset.go);return}
    const tm=e.target.closest('[data-gterm]');if(tm){recentAdd(q.value);openGloss([tm.dataset.gterm]);return}
    const o=e.target.closest('[data-sropen]');if(o){const id=o.dataset.sropen;const w=WF[id];if(w&&w.soon){toast(L.cvSoonToast(kTitle(id)));return}recentAdd(q.value);retQ=q.value;retY=scrollY;ev('search_open',{m:id});openMethod(id);return}
    const a=e.target.closest('[data-artopen]');if(a){recentAdd(q.value);ev('search_article',{m:a.dataset.artopen,sec:a.dataset.artsecq||''});openArticle(a.dataset.artopen,a.dataset.artsecq&&a.dataset.artsecq!=='mean'?a.dataset.artsecq:'')}});
