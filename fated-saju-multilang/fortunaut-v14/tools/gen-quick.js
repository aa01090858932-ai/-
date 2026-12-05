// Quick-fix batch (feedback round 3). node gen-quick.js <app dir> <out.json>
const fs = require('fs'), path = require('path');
const [,, dir, out] = process.argv;
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const P = [];
const add = (id, find, replace, file, count) => P.push(Object.assign({ id, find, replace }, file ? { file } : {}, count !== undefined ? { count } : {}));
const lineOf = (s, needle) => { const i = s.indexOf(needle); if (i < 0) throw new Error('missing: ' + needle.slice(0, 60)); const a = s.lastIndexOf('\n', i) + 1, b = s.indexOf('\n', i); return s.slice(a, b + 1); };

/* #2 names: the reader's language first, the original script small beside it */
add('Q-natName', "if(n[1]===LANG||plain===n[0])return n[0];return `${n[0]} (${plain})`}",
  "if(n[1]===LANG||plain===n[0])return n[0];return plain}\n" +
  "  /* the original-script name, shown small under or beside a title when it differs from the reader's language */\n" +
  "  function natTag(id,tag){const n=NAT[id];if(!n||n[1]===LANG)return '';return `<${tag||'i'} class=\"knat\" lang=\"${n[1]}\">${esc(n[0])}</${tag||'i'}>`}");
add('Q-nat', "const nat=(w,l,tr)=>LANG===l||!tr?w:`${w} <small class=\"nat-tr\">(${esc(tr)})</small>`;",
  "const nat=(w,l,tr)=>LANG===l||!tr?w:`${esc(tr)} <small class=\"nat-tr\" lang=\"${l}\">${w}</small>`;");
add('Q-card-w', "<span class=\"kcard-t\"><b>${esc(kTitle(k))}</b>", "<span class=\"kcard-t\"><b>${esc(kTitle(k))}${natTag(k)}</b>");
add('Q-card-k', "<span class=\"kcard-t\"><b>${esc(kTitle(id))}</b>", "<span class=\"kcard-t\"><b>${esc(kTitle(id))}${natTag(id)}</b>");
add('Q-card-s', "<span class=\"kcard-t\"><b>${esc(natName('saju',L.kf.sajuN))}</b>", "<span class=\"kcard-t\"><b>${esc(natName('saju',L.kf.sajuN))}${natTag('saju')}</b>");
/* #10 intro: the "about" box says something new (first lines of the article + what you need), not the subtitle again */
add('Q-intro', "<h3>${esc(kTitle(id))}</h3><p>${esc(kSub(id))}</p></div>\n      ${orgChip(id)}<div class=\"kabout\"><p class=\"sec-t\">${L.kf.aboutT}</p><p>${WF[id]?T(WF[id].sub):L.kf.m[id].a}</p></div>",
  "<h3>${esc(kTitle(id))}</h3>${natTag(id,'p')}<p>${esc(kSub(id))}</p></div>\n      ${orgChip(id)}<div class=\"kabout\"><p class=\"sec-t\">${L.kf.aboutT}</p><p>${WF[id]?esc(aboutOf(id)):L.kf.m[id].a}</p>${WF[id]&&WF[id].tag?`<p class=\"kneed\">${esc(T(WF[id].tag))}</p>`:''}</div>");
add('Q-aboutOf', "function renderK(){", "function aboutOf(id){const sub=T(WF[id].sub);let m='';try{m=strip((artOf(id)||{}).mean||'')}catch(e){}\n    const s=m.split(/(?<=[.。!?！？])\\s*/).filter(Boolean).slice(0,2).join(' ');return s&&s!==sub?s:sub}\n  function renderK(){");
/* #1 empty image slots: hide placeholders; use the existing Joseon illustration for the saju picker and the guide's face */
const kc = html.match(/saju:\s*\{img:'',bg:'',face:''/);
if (!kc) throw new Error('KCOPY.saju');
add('Q-kcopy', kc[0], kc[0].replace("bg:'',face:''", "bg:'mudang-kr.webp',face:'mudang-face.webp'"));
/* #9 scores are relative within one reading */
add('Q-axnote', "<div class=\"kws\">${o.kw.map(k=>`<span>#${esc(L.kf.kw[k]||k)}</span>`).join('')}</div>`}",
  "<div class=\"kws\">${o.kw.map(k=>`<span>#${esc(L.kf.kw[k]||k)}</span>`).join('')}</div>\n    <p class=\"ax-note\">${T(NM('점수는 이 운세 안에서 항목끼리 견준 값이에요. 다른 운세의 점수와는 비교하지 마세요.','Scores compare the areas within this reading only, not with other readings.','点数はこの占いの中で項目同士を比べた値です。ほかの占いの点数とは比べられません。','分数只是本次占卜中各项目之间的相对比较，不能与其他占卜比较。','အမှတ်တွေက ဒီဗေဒင်ထဲက အကြောင်းအရာချင်း နှိုင်းယှဉ်ထားတာပါ။ တခြား ဗေဒင်နဲ့ မနှိုင်းယှဉ်ပါနဲ့။'))}</p>`}");
/* #3 share links: no name in the link; warn that birth data is inside */
const warn = "T(NM('링크에는 생년월일과 태어난 시각이 들어가요. 믿을 수 있는 사람에게만 보내 주세요.','The link contains your birth date and time. Share it only with people you trust.','リンクには生年月日と生まれた時刻が含まれます。信頼できる人にだけ送ってください。','链接中包含你的出生日期和时间，请只发给信任的人。','လင့်ခ်ထဲမှာ မွေးနေ့နဲ့ မွေးချိန် ပါပါတယ်။ ယုံကြည်ရသူကိုပဲ ပို့ပါ။'))";
add('Q-share-url', "?r=${code}&n=${encodeURIComponent(p.name)}&utm_source=share", "?r=${code}&utm_source=share");
const sbH4 = html.slice(html.indexOf('function shareBlock(p){'), html.indexOf('function shareBlock(p){') + 600).match(/<h4>\$\{L\.shareT\}<\/h4>/);
if (!sbH4) throw new Error('shareBlock h4');
add('Q-share-warn', "data-url=\"${esc(url)}\">\n      <h4>${L.shareT}</h4>", "data-url=\"${esc(url)}\">\n      <h4>${L.shareT}</h4>${url?`<p class=\"share-warn\">${" + warn + "}</p>`:''}");
add('Q-inv-url', "?g=${code}&n=${encodeURIComponent(me.name||'')}&utm_source=invite", "?g=${code}&utm_source=invite");
add('Q-inv-warn', "<p>${L.kf.ghInviteP}</p>", "<p>${L.kf.ghInviteP}</p><p class=\"share-warn\">${" + warn + "}</p>");
/* #4 analytics: never send digits typed into search (birth dates) */
add('Q-ev', "ev('search',{q:raw.slice(0,40),", "ev('search',{q:raw.replace(/\\d/g,'#').slice(0,40),");
/* #5 login is a preview until an account server exists */
add('Q-at', "sub:NM('로그인하면 운세 기록과 여권 도장을 계정에 모아 둘 수 있어요.'",
  "subDemo:NM('로그인은 아직 체험판이에요. 지금은 운세 기록과 도장이 이 기기에만 저장돼요.','Login is a preview for now. Your readings and stamps are saved on this device only.','ログインはまだ体験版です。今は占いの記録とスタンプがこの端末にだけ保存されます。','登录目前是体验版，占卜记录和印章只保存在本设备上。','လော့ဂ်အင်က စမ်းသပ်ဆဲပါ။ အခုတော့ မှတ်တမ်းနဲ့ တံဆိပ်တွေကို ဒီစက်ထဲမှာပဲ သိမ်းပါတယ်။'),\n" +
  "    soonTag:NM('체험판','preview','体験版','体验版','စမ်းသပ်'),\n" +
  "    localNote:NM('기록은 이 기기(브라우저)에만 저장돼요. 브라우저 데이터를 지우거나 기기를 바꾸면 사라지니, 필요하면 파일로 내려받아 두세요.','Your records are saved only in this browser. They disappear if you clear browser data or change devices, so download a copy if you need it.','記録はこの端末（ブラウザ）にだけ保存されます。データを消したり機種変更すると消えるので、必要ならファイルに保存してください。','记录只保存在本设备（浏览器）中。清除浏览器数据或更换设备后会消失，需要时请下载保存。','မှတ်တမ်းတွေကို ဒီဘရောက်ဇာထဲမှာပဲ သိမ်းပါတယ်။ ဒေတာ ဖျက်ရင် ပျောက်သွားမှာမို့ လိုရင် ဖိုင်အဖြစ် ဒေါင်းထားပါ။'),\n" +
  "    imp:NM('내 기록 불러오기(JSON)','Restore my data (JSON)','データを読み込む（JSON）','导入我的数据（JSON）','ဒေတာ ပြန်ထည့်မယ် (JSON)'),impDone:NM('기록을 불러왔어요. 화면을 다시 열게요.','Your data was restored. Reloading…','データを読み込みました。再読み込みします。','已导入数据，正在重新加载。','ပြန်ထည့်ပြီးပါပြီ။ ပြန်ဖွင့်ပါမယ်။'),impBad:NM('Fortunaut에서 내려받은 기록 파일이 아니에요.','That file is not a Fortunaut data file.','Fortunautのデータファイルではありません。','这不是 Fortunaut 的数据文件。','Fortunaut ဒေတာဖိုင် မဟုတ်ပါ။'),\n" +
  "    sub:NM('로그인하면 운세 기록과 여권 도장을 계정에 모아 둘 수 있어요.'");
add('Q-at-sub', "${t(AT.sub)}", "${t(AUTH_CFG.mode==='demo'?AT.subDemo:AT.sub)}", null, 'all');
add('Q-authmenu', "li.textContent=t(ACC?AT.myinfo:AT.login);", "li.textContent=t(ACC?AT.myinfo:AT.login)+(!ACC&&AUTH_CFG.mode==='demo'?' · '+t(AT.soonTag):'');");
/* #11 data stays on this device: say so, and allow restoring an exported file */
add('Q-data-note', "<p class=\"cv-sec\">${t(AT.setMyData)}</p><div class=\"kcatline\">", "<p class=\"cv-sec\">${t(AT.setMyData)}</p><div class=\"kcatline\"><p class=\"sdata-note\">${t(AT.localNote)}</p>");
add('Q-data-imp', "<button type=\"button\" class=\"kghost\" data-sexp>${t(AT.exp)}</button>", "<button type=\"button\" class=\"kghost\" data-sexp>${t(AT.exp)}</button><button type=\"button\" class=\"kghost\" data-simp>${t(AT.imp)}</button>");
add('Q-data-imp-js', "svBody.addEventListener('click',e=>{const x=e.target;",
  "svBody.addEventListener('click',e=>{const x=e.target;\n" +
  "    if(x.closest('[data-simp]')){const fi=document.createElement('input');fi.type='file';fi.accept='application/json,.json';\n" +
  "      fi.onchange=()=>{const f=fi.files&&fi.files[0];if(!f||f.size>2e6){toast(t(AT.impBad));return}const rd=new FileReader();\n" +
  "        rd.onload=()=>{try{const o=JSON.parse(rd.result);if(!o||typeof o!=='object'||o.service!==LEGAL.org)throw 0;let n=0;\n" +
  "          Object.keys(o).forEach(k=>{if(/^(fn-|fated-)[\\w-]{1,40}$/.test(k)){localStorage.setItem(k,typeof o[k]==='string'?o[k]:JSON.stringify(o[k]));n++}});\n" +
  "          if(!n)throw 0;ev('data_import',{n});toast(t(AT.impDone));setTimeout(()=>location.reload(),900)}catch(_){toast(t(AT.impBad))}};rd.readAsText(f)};fi.click();return}");
/* #6 first visit: what the app is, in three lines */
add('Q-intro-html', '<div class="toast" id="toast"',
  '<section class="intro" id="intro" hidden aria-labelledby="intro-t">\n    <h2 id="intro-t" data-i="introT"></h2><p data-i="introS"></p>\n    <ol class="intro-steps"><li data-i="intro1"></li><li data-i="intro2"></li><li data-i="intro3"></li></ol>\n    <button type="button" class="cta" id="intro-go" data-i="introGo"></button>\n  </section>\n  <div class="toast" id="toast"');
add('Q-intro-js', "cv.classList.add('home');openCountry(firstCountry());setNav('home');",
  "cv.classList.add('home');openCountry(firstCountry());setNav('home');\n" +
  "/* first visit only (not when someone opens a shared result or an invite) */\n" +
  "{const box=$('#intro');try{if(!localStorage.getItem('fn-intro')&&!sharedInp&&!/#g-|[?&]g=/.test(location.href))box.hidden=false}catch(e){}\n" +
  " $('#intro-go').onclick=()=>{box.hidden=true;try{localStorage.setItem('fn-intro','1')}catch(e){}}}");
/* #7 partial languages: labelled in the globe menu and in Settings */
add('Q-lang-clone', "b.querySelector('span').textContent=m.name;", "b.querySelector('span').innerHTML=esc(m.name)+'<small class=\"lpart\" data-i=\"partialT\"></small>';");
add('Q-lang-set', "({ko:'한국어',en:'English',ja:'日本語',zh:'中文',my:'မြန်မာ'})[c]||XLANG[c].name}</button>",
  "({ko:'한국어',en:'English',ja:'日本語',zh:'中文',my:'မြန်မာ'})[c]||XLANG[c].name}${XLANG[c]?`<small class=\"lpart\">${esc(L.partialT||'partial')}</small>`:''}</button>");
/* #15 stamp images describe the country and its landmark */
add('Q-stamp-alt', "const stampFace=(st,big)=>st.img?`<img src=\"${st.img}\" alt=\"\" draggable=\"false\">`",
  "const stampAlt=id=>{const LM={KOR:NM('숭례문','Sungnyemun Gate','崇礼門','崇礼门','Sungnyemun'),JPN:NM('이쓰쿠시마 신사 도리이','Itsukushima Shrine torii','厳島神社の大鳥居','严岛神社大鸟居','Itsukushima torii'),CHN:NM('천단 기년전','Temple of Heaven','天壇 祈年殿','天坛祈年殿','Temple of Heaven'),\n" +
  "    MMR:NM('쉐다곤 파고다','Shwedagon Pagoda','シュエダゴン・パゴダ','仰光大金塔','ရွှေတိဂုံ ဘုရား'),THA:NM('왓 아룬','Wat Arun','ワット・アルン','郑王庙','Wat Arun'),VNM:NM('일주사','One Pillar Pagoda','一柱寺','独柱寺','One Pillar Pagoda'),TWN:NM('타이베이 101','Taipei 101','台北101','台北101','Taipei 101'),\n" +
  "    BGD:NM('샤히드 미나르','Shaheed Minar','ショヒド・ミナール','达卡烈士纪念碑','Shaheed Minar'),IND:NM('타지마할','Taj Mahal','タージ・マハル','泰姬陵','Taj Mahal'),PHL:NM('산 아구스틴 성당','San Agustin Church','サン・アグスティン教会','圣奥古斯丁教堂','San Agustin Church')};\n" +
  "    return `${(L.kf.cty[id]||{}).n||id} ${T(NM('도장','stamp','スタンプ','印章','တံဆိပ်'))} · ${T(LM[id])}`};\n" +
  "  const stampFace=(st,big)=>st.img?`<img src=\"${st.img}\" alt=\"${esc(stampAlt(st.id))}\" draggable=\"false\">`");
/* #14 small table text: never below 9px; with a larger text size the table scrolls sideways instead of shrinking */
add('Q-tbl-1', "  table.saju tbody th small{font-size:8px}\n", "  table.saju tbody th small{font-size:9px}\n");
add('Q-tbl-2', ".chip i,.chip span{font-size:8px}", ".chip i,.chip span{font-size:9px}");
add('Q-fs', "const applyPrefs=()=>{document.body.style.zoom=['',1.1,1.22][PREF.fs]||'';", "const applyPrefs=()=>{document.body.style.zoom=['',1.1,1.22][PREF.fs]||'';document.documentElement.dataset.fs=PREF.fs||0;");
/* #8 the fourth score is "energy", not a health verdict */
for (const [file, from, to] of [['i18n/ko.js', '"건강", "매력"]', '"기운", "매력"]'], ['i18n/ja.js', '"健康", "魅力"]', '"気力", "魅力"]'], ['i18n/zh.js', '"健康", "魅力"]', '"元气", "魅力"]'],
  ['i18n/en.js', '"Health", "Charm"]', '"Energy", "Charm"]'], ['i18n/my.js', '"ကျန်းမာရေး", "ဆွဲဆောင်မှု"]', '"စွမ်းအင်", "ဆွဲဆောင်မှု"]']]) add('Q-ax-' + file, from, to, file);
for (const [from, to] of [["'Здоровье','Обаяние']", "'Энергия','Обаяние']"], ["'Santé','Charme']", "'Énergie','Charme']"], ["'Gesundheit','Ausstrahlung']", "'Energie','Ausstrahlung']"],
  ["'Salud','Encanto']", "'Energía','Encanto']"], ["'Salute','Fascino']", "'Energia','Fascino']"], ["'Saúde','Charme']", "'Energia','Charme']"], ["'สุขภาพ','เสน่ห์']", "'พลังชีวิต','เสน่ห์']"],
  ["'Sức khỏe','Sức hút']", "'Năng lượng','Sức hút']"], ["'Kesehatan','Pesona']", "'Energi','Pesona']"], ["'Kesihatan','Daya tarikan']", "'Tenaga','Daya tarikan']"], ["'Kalusugan','Karisma']", "'Sigla','Karisma']"]]) add('Q-ax-x', from, to);
/* pack strings: first-visit intro and the partial-translation tag */
const S = {
  ko: ["navSaju:'사주 보기'", '아시아 운세 여행, Fortunaut', '10개 나라의 전통 운세를 보고 여권에 도장을 모아요.', '나라 카드를 넘겨 가고 싶은 나라를 골라요.', '그 나라의 운세를 3가지 보면 도장을 받아요.', '도장을 모으면 나라별 종합 리포트가 열려요.', '여행 시작하기', '일부 번역'],
  en: ["navSaju:'Saju reading'", 'An Asian fortune journey', 'Try traditional fortunes from 10 countries and collect stamps in your passport.', 'Swipe the country cards and pick where to go.', 'Try 3 fortunes in a country to earn its stamp.', 'Collect stamps to unlock each country’s full report.', 'Start the journey', 'partial'],
  ja: ["navSaju:'四柱を見る'", 'アジア占いの旅', '10か国の伝統占いを体験して、パスポートにスタンプを集めよう。', '国のカードをめくって、行きたい国を選びます。', 'その国の占いを3つ見るとスタンプがもらえます。', 'スタンプを集めると国ごとの総合レポートが開きます。', '旅をはじめる', '一部翻訳'],
  zh: ["navSaju:'看八字'", '亚洲占卜之旅', '体验10个国家的传统占卜，在护照上收集印章。', '滑动国家卡片，选择想去的国家。', '体验该国的3种占卜即可获得印章。', '集齐印章后可解锁各国的综合报告。', '开始旅程', '部分翻译'],
  my: ["navSaju:'ဆာဂျူ ကြည့်မယ်'", 'အာရှ ဗေဒင် ခရီး', 'နိုင်ငံ ၁၀ ခုရဲ့ ရိုးရာ ဗေဒင်တွေ ကြည့်ပြီး ပတ်စပို့ထဲမှာ တံဆိပ်တွေ စုပါ။', 'နိုင်ငံ ကတ်တွေကို လှန်ပြီး သွားချင်တဲ့ နိုင်ငံကို ရွေးပါ။', 'အဲဒီနိုင်ငံရဲ့ ဗေဒင် ၃ မျိုး ကြည့်ရင် တံဆိပ် ရပါမယ်။', 'တံဆိပ်တွေ စုရင် နိုင်ငံအလိုက် အစီရင်ခံစာ ပွင့်ပါမယ်။', 'ခရီး စမယ်', 'တစ်စိတ်တစ်ပိုင်း']
};
const q = s => "'" + s.replace(/'/g, "\\'") + "'";
for (const [l, a] of Object.entries(S)) add('Q-pack-' + l, a[0], `${a[0]},introT:${q(a[1])},introS:${q(a[2])},intro1:${q(a[3])},intro2:${q(a[4])},intro3:${q(a[5])},introGo:${q(a[6])},partialT:${q(a[7])}`, `i18n/${l}.js`);
/* CSS */
const avatarCss = lineOf(html, '.avatar{flex:none;width:58px;');
add('Q-css', avatarCss, avatarCss +
  '/* round 3: no empty image boxes, original-script names small, notes */\n' +
  '.kcard-img.kph,.khero-img.kph,.kph-av{display:none!important}\n' +
  '.knat{display:block;margin:2px 0 4px;font-size:13px;font-style:normal;font-weight:600;color:#8a7a5a}i.knat{display:inline;margin:0 0 0 6px;font-size:12px}\n' +
  '.nat-tr{color:#8a7a5a;font-weight:500}\n' +
  '.kneed{margin:8px 0 0;font-size:13px;font-weight:700;color:#7a2a26}\n' +
  '.ax-note{margin:8px 0 0;font-size:12px;line-height:1.5;color:#7b7584}\n' +
  '.share-warn{margin:6px 0 10px;font-size:12.5px;line-height:1.5;color:#7a2a26}\n' +
  '.sdata-note{flex-basis:100%;margin:0 0 6px;font-size:13px;line-height:1.55;color:var(--muted)}\n' +
  '.lpart{display:inline-block;margin-left:6px;padding:0 6px;border-radius:999px;background:#efe8d8;color:#6f6656;font:700 10.5px/1.6 var(--font);vertical-align:middle}\n' +
  ':root[data-fs="1"] table.saju,:root[data-fs="2"] table.saju{min-width:330px}\n' +
  '.intro{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(86px + env(safe-area-inset-bottom,0px));width:min(400px,calc(100% - 24px));box-sizing:border-box;z-index:30;background:#fffdf7;color:#1d1b22;border-radius:18px;padding:18px 18px 16px;box-shadow:0 12px 40px rgba(29,27,34,.35);border:1px solid #eadfc6}\n' +
  '.intro h2{margin:0 0 6px;font-size:18px;font-weight:900;color:#5a1d1d;text-wrap:balance}.intro p{margin:0 0 8px;font-size:14px;line-height:1.6}\n' +
  '.intro-steps{margin:0 0 14px;padding-left:20px;font-size:13.5px;line-height:1.7}.intro .cta{min-height:48px}\n');

fs.writeFileSync(out, JSON.stringify(P, null, 1));
console.log('wrote', P.length, 'patches');
