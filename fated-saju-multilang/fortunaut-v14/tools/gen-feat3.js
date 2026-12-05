const fs = require('fs'), path = require('path');
const [,, dir, out] = process.argv;
const P = [];
// dates in the reader's language even where the browser has no locale data (Burmese)
P.push({ id: 'R3-fmt', find: '  const firstSent=s=>{', replace:
  "  const MYWD=['နွေ','လာ','ဂါ','ဟူး','တေး','ကြာ','နေ'];\n" +
  "  const hasLoc=l=>{try{return Intl.DateTimeFormat.supportedLocalesOf([l]).length>0}catch(e){return false}};\n" +
  "  function fmtDay(y,m,d,long){const dt=new Date(y,m-1,d);if(LANG==='my'||!hasLoc(L.htmlLang||'en'))return LANG==='my'?`${m}/${d}${long?` (${MMN[dt.getDay()]})`:''}`:`${m}/${d}`;\n" +
  "    try{return dt.toLocaleDateString(L.htmlLang,long?{month:'long',day:'numeric',weekday:'short'}:{month:'long',day:'numeric'})}catch(e){return `${m}/${d}`}}\n" +
  "  const firstSent=s=>{" });
P.push({ id: 'R3-wn', find: "let wn=d=>String(d.getDate());try{const f=new Intl.DateTimeFormat(L.htmlLang||'en',{weekday:'narrow'});wn=d=>f.format(d)}catch(e){}",
  replace: "let wn=d=>String(d.getDate());if(LANG==='my')wn=d=>MYWD[d.getDay()];else if(hasLoc(L.htmlLang||'en')){try{const f=new Intl.DateTimeFormat(L.htmlLang,{weekday:'narrow'});wn=d=>f.format(d)}catch(e){}}" });
P.push({ id: 'R3-day', find: "let day='';const lt=localToday();try{day=new Date(lt.y,lt.m-1,lt.d).toLocaleDateString(L.htmlLang||'en',{month:'long',day:'numeric',weekday:'short'})}catch(e){day=`${lt.m}/${lt.d}`}",
  replace: "const lt=localToday(),day=fmtDay(lt.y,lt.m,lt.d,true);" });
P.push({ id: 'R3-imgday', find: "${T(FX.title)} · ${new Date(t.y,t.m-1,t.d).toLocaleDateString(L.htmlLang||'en',{month:'long',day:'numeric'})}", replace: "${T(FX.title)} · ${fmtDay(t.y,t.m,t.d,false)}" });
P.push({ id: 'R3-en', find: "'You stopped by {n} days this month. Missing a day is fine.'", replace: "'Days you stopped by this month: {n}. Missing a day is fine.'" });
fs.writeFileSync(out, JSON.stringify(P, null, 1));
console.log('wrote', P.length);
