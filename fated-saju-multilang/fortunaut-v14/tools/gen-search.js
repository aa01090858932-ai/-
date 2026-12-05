// Build the search & menu patch set against the current files. node gen-search.js <app dir> <out.json>
const fs = require('fs'), path = require('path');
const [,, dir, out] = process.argv;
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const P = [];
const add = (id, find, replace, file) => P.push(Object.assign({ id, find, replace }, file ? { file } : {}));
const lineOf = (s, needle) => { const i = s.indexOf(needle); if (i < 0) throw new Error('missing: ' + needle.slice(0, 60)); const a = s.lastIndexOf('\n', i) + 1, b = s.indexOf('\n', i); return s.slice(a, b + 1); };

/* ---------- HTML ---------- */
// language menu: same order as Settings (한국어, English, 日本語, 中文, မြန်မာ)
const enLine = lineOf(html, 'data-lang="en" lang="en"'), koLine = lineOf(html, 'data-lang="ko" lang="ko"');
add('S-langorder-1', enLine, '');
add('S-langorder-2', koLine, koLine + enLine);
// main menu: one entry per destination, labels match the bottom nav, account items next to settings, no duplicate search
const mm = id => lineOf(html, `data-mm="${id}"`);
const homeL = mm('home'), loginL = mm('login'), logoutL = mm('logout'), fortL = mm('fortune'), mapL = mm('map'), passL = mm('pass'), setL = mm('set'), searchL = mm('search'), ctyL = mm('country'), glossL = mm('gloss');
const mmListL = lineOf(html, 'id="mm-countries"'), hrL = lineOf(html.slice(html.indexOf(mmListL)), '<hr>');
const oldMenu = homeL + loginL + logoutL + fortL + mapL + passL + setL + searchL + ctyL + mmListL + hrL + glossL;
if (!html.includes(oldMenu)) throw new Error('menu block not contiguous');
const pillars = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 4h16M4 20h16M7 7v10M10.3 7v10M13.7 7v10M17 7v10"/></svg>';
const fortNew = fortL.replace(/<svg[\s\S]*?<\/svg>/, pillars).replace('data-i="navFortune"', 'data-i="navSaju"');
const mapNew = mapL.replace('data-i="navMap"', 'data-i="tabMap"');
add('S-menu', oldMenu, homeL + fortNew + ctyL + mmListL + mapNew + passL + glossL + hrL + loginL + logoutL + setL);
// bottom nav: Home tab so the bar always shows where you are
const navOpen = '<nav class="nav" aria-label="Main">\n';
add('S-navhome', navOpen, navOpen + '    <button data-nav="home">\n      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/></svg>\n      <span data-i="navHome"></span>\n    </button>\n');
// search bar: the right-hand button clears the query (‹ already exits)
add('S-clearbtn', '<button type="button" class="icon-btn" id="close-search" data-ia="aria-label:close">', '<button type="button" class="icon-btn" id="close-search" data-ia="aria-label:srClear" hidden>');

/* ---------- CSS ---------- */
add('S-css-nav', 'border-radius:18px 18px 0 0;display:grid;grid-template-columns:repeat(3,1fr);', 'border-radius:18px 18px 0 0;display:grid;grid-template-columns:repeat(4,1fr);');
add('S-css-menu', '.main-menu{max-height:calc(100vh - 90px);overflow-y:auto}', '.main-menu{max-height:calc(100vh - 160px);max-height:calc(100dvh - 150px - env(safe-area-inset-bottom,0px));overflow-y:auto}');
const chipCss = lineOf(html, '.sr-chip{display:inline-block;');
add('S-css-search', chipCss, chipCss +
  '/* search additions: readable boxes in both themes, shortcuts, glossary cards, start panel, more */\n' +
  '.sr-did,.sr-try,.sr-go{color:#1d1b22}\n' +
  '.sr-go{margin:6px 0 12px;padding:12px;border-radius:12px;background:#fffaf0;box-shadow:inset 0 0 0 1px #efe4c9}.sr-go p{margin:0 0 6px}\n' +
  '.sr-gochip{color:#5a1d1d;border-color:#e3c98f;background:#fff6e0}\n' +
  '.sr-term .sr-t small{font-weight:500;color:#6b6575;margin-left:4px}\n' +
  '.sr-start{display:flex;flex-direction:column;gap:4px;padding-top:2px}\n' +
  '.sr-sh{margin:12px 0 0;font-size:13px;font-weight:800;color:var(--muted);display:flex;justify-content:space-between;align-items:center}\n' +
  '.sr-clr{border:0;background:none;color:var(--muted);font:600 12px var(--font);cursor:pointer;padding:6px;min-height:32px}\n' +
  '.sr-more{display:block;width:100%;min-height:44px;margin:12px 0 4px;border:1px solid #d9cfb8;border-radius:12px;background:#fff;color:#1a4fb8;font:700 14px var(--font);cursor:pointer}\n' +
  '#q::-webkit-search-cancel-button{-webkit-appearance:none;appearance:none;display:none}\n');

/* ---------- JS: search engine ---------- */
const suiEnd = "orgw:NM('유래','origin','由来','由来','မူလ')};";
add('S-sui', suiEnd, "orgw:NM('유래','origin','由来','由来','မူလ'),\n" +
  "    goT:NM('바로 가기','Go to','すぐ開く','直接前往','တန်းသွားမယ်'),termT:NM('용어 풀이','Glossary','用語解説','术语解释','ဝေါဟာရ'),\n" +
  "    noneQ:NM('‘{q}’에 맞는 결과가 없어요. 다른 말로 찾아보세요.','No results for “{q}”. Try other words.','「{q}」に合う結果はありません。別の言葉で探してみてください。','没有找到与“{q}”相关的结果，换个说法试试。','“{q}” နဲ့ ကိုက်တာ မတွေ့ပါ။ တခြား စကားလုံးနဲ့ ရှာကြည့်ပါ။'),\n" +
  "    more:NM('더 보기','Show more','もっと見る','查看更多','နောက်ထပ် ကြည့်မယ်'),recent:NM('최근 검색','Recent searches','最近の検索','最近搜索','မကြာသေးမီက ရှာခဲ့တာ'),clearRecent:NM('지우기','Clear','消去','清除','ဖျက်မယ်'),\n" +
  "    popular:NM('많이 찾는 운세','Popular','人気の占い','热门占卜','လူကြိုက်များတာ'),countriesT:NM('나라별 운세','By country','国別の占い','按国家看','နိုင်ငံအလိုက်'),\n" +
  "    hubNow:NM('지금 {n} · 준비 중 {s}','{n} open · {s} coming','いま{n}・準備中{s}','可用 {n} · 准备中 {s}','ယခု {n} · လာမည် {s}'),\n" +
  "    sajuGo:NM('사주 보기 · 주제 고르기','Saju reading · pick a topic','四柱を見る・テーマを選ぶ','看八字 · 选择主题','ဆာဂျူ ကြည့်မယ် · ခေါင်းစဉ် ရွေးမယ်'),\n" +
  "    catGo:NM('사주로 보는 {c}운','{c} luck in your saju','四柱で見る{c}運','用八字看{c}运','ဆာဂျူနဲ့ {c} ကံ'),birthGo:NM('이 생일로 사주 보기','Saju for this birthday','この生年月日で四柱を見る','用这个生日看八字','ဒီမွေးနေ့နဲ့ ဆာဂျူ ကြည့်မယ်')};\n" +
  "  let srLimit=12,lastRQ='',retQ='',retY=0;");
const howLine = "const SKEY_HOW=/계산|어떻게|방법|공식|how|calcul|method|formula|計算|しくみ|计算|原理|方法|တွက်/i,SKEY_ORG=";
add('S-helpers', howLine, "/* Korean initial-consonant search (ㅅㅈ → 사주) */\n" +
  "  const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',choOf=s=>[...String(s||'')].map(c=>{const k=c.charCodeAt(0)-0xAC00;return k>=0&&k<11172?CHO[Math.floor(k/588)]:c}).join(''),isChoQ=s=>/^[\\u3131-\\u314e]+$/.test(String(s).replace(/\\s+/g,''));\n" +
  "  /* words that only say \"show me / what it means\": left out of matching (they still choose the section). A trailing 운/보기 is dropped: 재물운 → 재물, 궁합보기 → 궁합 */\n" +
  "  const FILL=/^(보기|보는법|보는|하기|알아보기|알아|풀이|해석|뜻|의미|무엇|뭐야|뭐|란|이란|meaning|means|mean|reading|what|is|the|of|a|an|works?|card|cards|とは|意味|読み方|意思|是什么|怎么看)$/i;\n" +
  "  const cleanTok=t=>{let x=t.replace(/(알아보기|보기|하기|풀이|해석)$/,'');if(!x)x=t;if(/^[가-힣]{2,}운$/.test(x))x=x.slice(0,-1);return x};\n  " + howLine);
add('S-uni', "if(A.size<2||!B.size)return 0;let n=0;A.forEach(c=>{if(B.has(c))n++});return n/A.size};",
  "if(A.size<2||!B.size)return 0;let n=0;A.forEach(c=>{if(B.has(c))n++});if(A.size<=3&&n<A.size)return 0;return n/A.size};");
add('S-cho', "nNames:names.map(snorm),desc,", "nNames:names.map(snorm),cho:snorm(names.map(choOf).join(' ')),desc,");
add('S-bestsec', "if(SKEY_MEAN.test(q))return 'mean';\n", "if(SKEY_MEAN.test(q))return 'mean';if(e.nNames&&snorm(q)&&e.nNames.some(n=>n.includes(snorm(q))))return 'mean';\n");
add('S-snippet', "const s=Math.max(0,at-40),part=txt.slice(s,s+170);let h=esc(part);toks.filter(t=>t.length>1).forEach(t=>{h=h.replace(new RegExp(t.replace(/[.*+?^${}()|[\\]\\\\]/g,'\\\\$&'),'gi'),m=>`<mark>${m}</mark>`)});",
  "const s=Math.max(0,at-40),part=txt.slice(s,s+170),ts=toks.filter(t=>t.length>1).map(t=>t.replace(/[.*+?^${}()|[\\]\\\\]/g,'\\\\$&'));let h=esc(part);\n    if(ts.length){const re=new RegExp('('+ts.join('|')+')','gi');h=part.split(re).map((x,i)=>i%2?`<mark>${esc(x)}</mark>`:esc(x)).join('')}");
add('S-run1', "function runSearch(raw){const q=raw.trim(),nq=snorm(q),toks=q.split(/\\s+/).filter(Boolean),ntoks=toks.map(snorm).filter(t=>t.length>0);",
  "function runSearch(raw,lim){lim=lim||12;const q=raw.trim(),nq=snorm(q),toks=q.split(/\\s+/).filter(Boolean),ntoks=toks.map(snorm).filter(t=>t.length>0);\n" +
  "    if(!nq)return {q,toks:[],list:[],total:0,anyExact:false,idx:[],intentHow:false,intentOrg:false,empty:true};");
add('S-run2', "const idx=searchIndex(),intentHow=SKEY_HOW.test(q),intentOrg=SKEY_ORG.test(q);",
  "const idx=searchIndex(),intentHow=SKEY_HOW.test(q),intentOrg=SKEY_ORG.test(q);\n" +
  "    if(isChoQ(q)){const cq=snorm(q.replace(/\\s+/g,'')),hit=idx.filter(e=>e.cho.includes(cq)).sort((a,b)=>(a.soon?1:0)-(b.soon?1:0)).map(e=>({e,sc:100,exact:true}));return {q,toks:[],list:hit.slice(0,lim),total:hit.length,anyExact:hit.length>0,idx,intentHow:false,intentOrg:false}}");
add('S-run3', "const core=toks.filter(t=>!SKEY_HOW.test(t)&&!SKEY_ORG.test(t)).map(snorm).filter(Boolean);",
  "const core=toks.filter(t=>!SKEY_HOW.test(t)&&!SKEY_ORG.test(t)&&!FILL.test(t)).map(cleanTok).map(snorm).filter(Boolean);");
add('S-run4', "}).filter(x=>x.exact||x.all||x.fz>=0.42).sort((a,b)=>b.sc-a.sc);",
  "}).filter(x=>x.exact||x.all||x.fz>=0.42).sort((a,b)=>(b.exact-a.exact)||((a.e.soon?1:0)-(b.e.soon?1:0))||(b.sc-a.sc));");
add('S-run5', "return {q,toks:core.length?toks.filter(t=>!SKEY_HOW.test(t)&&!SKEY_ORG.test(t)):toks,list:scored.slice(0,12),",
  "return {q,toks:core.length?toks.filter(t=>!SKEY_HOW.test(t)&&!SKEY_ORG.test(t)&&!FILL.test(t)):toks,list:scored.slice(0,lim),total:scored.length,");
// suggestions: names in the reader's language; section chips only where that section exists
const sugStart = html.indexOf('  function suggestions(r){'), sugEnd = html.indexOf('\n', html.indexOf('return [...new Set(out)].slice(0,6)}', sugStart)) + 1;
add('S-sugg', html.slice(sugStart, sugEnd),
  "  function uiName(id){return WF[id]?T(WF[id].name):id==='saju'?(L.kf.sajuN||kTitle(id)):(((L.kf.m||{})[id]||{}).n||kTitle(id))}\n" +
  "  function suggestions(r){const out=[];const top=r.list[0];\n" +
  "    if(top){const nm=uiName(top.e.id);if(top.e.parts&&top.e.parts.calc)out.push(`${nm} ${T(SUI.how)}`);if(top.e.parts&&top.e.parts.org)out.push(`${nm} ${T(SUI.orgw)}`)}\n" +
  "    const pool=['saju','omikuji','ziwei','vedic','tarot','yut'].filter(id=>!top||id!==top.e.id);out.push(...pool.slice(0,4).map(uiName));return [...new Set(out)].slice(0,6)}\n");
// country detection: whole words only (타이밍 is not Thailand, 인도네시아 is not India), a particle or "fortune" word may follow
const dcStart = html.indexOf('  function detectCountry(q){'), dcEnd = html.indexOf('\n', html.indexOf('return {c:best,rest}}', dcStart)) + 1;
add('S-detect', html.slice(dcStart, dcEnd),
  "  const CPART=/^(의|에서|에|식|풍|어|인|운세|점|점술|占い|運勢|占卜|算命|运势|fortune|fortunes|ဗေဒင်)?$/i;\n" +
  "  function detectCountry(q){const raw=q.trim().split(/\\s+/).filter(Boolean),toks=raw.map(snorm).filter(Boolean);let best=null,len=0;\n" +
  "    const isC=(t,w)=>t===w||(t.startsWith(w)&&CPART.test(t.slice(w.length)));\n" +
  "    for(const c of Object.keys(CADJ))for(const w of cWords(c)){if(w.length>len&&toks.some(t=>isC(t,w))){best=c;len=w.length}}\n" +
  "    if(!best)return null;const ws=cWords(best),rest=raw.filter(t=>!ws.some(w=>isC(snorm(t),w))).join(' ');return {c:best,rest}}\n");
add('S-hubcount', "${T(SUI.hubList).replace('{c}',cn)} · ${list.filter(e=>!e.soon).length}</p>",
  "${T(SUI.hubList).replace('{c}',cn)} · ${(()=>{const n=list.filter(e=>!e.soon).length,s=list.length-n;return s?T(SUI.hubNow).replace('{n}',n).replace('{s}',s):n})()}</p>");
// renderSearch + click handling: rewritten
const rsStart = html.indexOf('  function renderSearch(raw){'), rsEnd = html.indexOf('\n', html.indexOf("openArticle(a.dataset.artopen,a.dataset.artsecq&&a.dataset.artsecq!=='mean'?a.dataset.artsecq:'')}});", rsStart)) + 1;
if (rsStart < 0 || rsEnd <= rsStart) throw new Error('renderSearch block');
add('S-render', html.slice(rsStart, rsEnd), fs.readFileSync(path.join(__dirname, 'search-render.js'), 'utf8'));

/* ---------- JS: search screen ---------- */
add('S-open', "function openSearch(){closeMenus();cv.hidden=true;barD.hidden=true;barS.hidden=false;q.value='';q.focus();nav('/search')}",
  "function openSearch(v){v=typeof v==='string'?v:'';closeMenus();cv.hidden=true;barD.hidden=true;barS.hidden=false;q.value=v;update();if(v)requestAnimationFrame(()=>scrollTo(0,retY));else q.focus();nav('/search')}\n" +
  "  /* coming back from something opened in search brings the search back, with its query and scroll position */\n" +
  "  function backToSearch(){if(!retQ)return false;const v=retQ;retQ='';openSearch(v);return true}");
add('S-clear', "$('#close-search').onclick=back;", "$('#close-search').onclick=()=>{q.value='';update();q.focus()};");
add('S-submit', "barS.addEventListener('submit',e=>{e.preventDefault();q.blur();update()});", "barS.addEventListener('submit',e=>{e.preventDefault();q.blur();recentAdd(q.value);update()});");
add('S-update', "function update(){if(typeof renderSearch==='function'){renderSearch(q.value);return}", "function update(){$('#close-search').hidden=!q.value;if(typeof renderSearch==='function'){renderSearch(q.value);return}");
add('S-uiback', "function uiBack(){if(!kv.hidden){kBack();return}if(flow.hidden&&(!pv.hidden||!sv.hidden)){closeTabs();return}if(!mapv.hidden){closeMap();return}if(flow.hidden&&!cv.hidden){closeCountry();return}if(!flow.hidden){if(step===5){closeFlow();return}step===0?closeFlow():show(step===3?0:step-1)}else if(!barS.hidden)closeSearch()}",
  "function uiBack(){if(!kv.hidden){kBack();if(kv.hidden)backToSearch();return}if(flow.hidden&&(!pv.hidden||!sv.hidden)){closeTabs();backToSearch();return}if(!mapv.hidden){closeMap();backToSearch();return}if(flow.hidden&&!cv.hidden){if(backToSearch())return;closeCountry();return}if(!flow.hidden){if(step===5||step===0){closeFlow();backToSearch();return}show(step===3?0:step-1)}else if(!barS.hidden)closeSearch()}");
add('S-artopen', "const o=e.target.closest('[data-sropen]');if(o){closeArticle();const id=o.dataset.sropen;ev('article_try',{m:id});openMethod(id)}});",
  "const o=e.target.closest('[data-sropen]');if(o){closeArticle();const id=o.dataset.sropen;ev('article_try',{m:id});if(!barS.hidden&&q.value){retQ=q.value;retY=scrollY}openMethod(id)}});");
add('S-esc', "document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!kv.hidden)closeK();else if(!flow.hidden)closeFlow()}});",
  "document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!kv.hidden)closeK();else if(!flow.hidden)closeFlow();else if(!artBox.hidden)closeArticle();else if(!gloss.hidden)gloss.hidden=true;else if(!barS.hidden)back()}});");
add('S-relang', 'renderShared();setHint();', 'renderShared();setHint();if(!barS.hidden)renderSearch(q.value);');

/* ---------- JS: menus & nav ---------- */
add('S-outside', "document.addEventListener('click',e=>{if(!langMenu.hidden&&!e.target.closest('#lang'))setMenu(false);if(!mainMenu.hidden&&!e.target.closest('#mm'))setMain(false)});",
  "/* a tap outside an open menu only closes it; it does not also press what is underneath */\n" +
  "  document.addEventListener('click',e=>{let shut=false;if(!langMenu.hidden&&!e.target.closest('#lang')){setMenu(false);shut=true}if(!mainMenu.hidden&&!e.target.closest('#mm')){setMain(false);shut=true}if(shut&&!e.target.closest('.icons')){e.preventDefault();e.stopPropagation()}},true);");
add('S-gohome', 'function goHome(){closeMenus();', "function goHome(){retQ='';closeMenus();");
add('S-navbtn', "navBtns.forEach(b=>b.onclick=()=>{\n    const k=b.dataset.nav;\n", "navBtns.forEach(b=>b.onclick=()=>{\n    const k=b.dataset.nav;\n    if(k==='home'){goHome();return}\n");
add('S-setnav', 'function setNav(k){navBtns.forEach(', "function setNav(k){k=k||'home';navBtns.forEach(");
add('S-init', "cv.classList.add('home');openCountry(firstCountry());", "cv.classList.add('home');openCountry(firstCountry());setNav('home');");
add('S-gloss', "glist.innerHTML=ks.map(k=>`<div class=\"gitem\"><h3>${G[k][0]}<small>${G[k][1]}</small></h3><p>${G[k][2]}</p></div>`).join('');",
  "/* Korean readers see the Hangul name first, the hanja small */\n    glist.innerHTML=ks.map(k=>`<div class=\"gitem\"><h3>${LANG==='ko'?G[k][1]+'<small>'+G[k][0]+'</small>':G[k][0]+'<small>'+G[k][1]+'</small>'}</h3><p>${G[k][2]}</p></div>`).join('');");

/* ---------- language packs: menu label and clear-button label ---------- */
for (const [lang, nf, ns, sc] of [
  ['ko', "navFortune:'오늘의 운세'", '사주 보기', '검색어 지우기'],
  ['en', "navFortune:'Today’s Fortune'", 'Saju reading', 'Clear search'],
  ['ja', "navFortune:'今日の運勢'", '四柱を見る', '検索語を消す'],
  ['zh', "navFortune:'今日运势'", '看八字', '清除搜索'],
  ['my', "navFortune:'ယနေ့ ကံကြမ္မာ'", 'ဆာဂျူ ကြည့်မယ်', 'ရှာတာ ဖျက်မယ်']])
  add('S-pack-' + lang, nf, `${nf},navSaju:'${ns}',srClear:'${sc}'`, `i18n/${lang}.js`);

fs.writeFileSync(out, JSON.stringify(P, null, 1));
console.log('wrote', P.length, 'patches to', out);
