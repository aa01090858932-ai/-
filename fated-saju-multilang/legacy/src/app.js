(function(){
  const $=s=>document.querySelector(s);
  /* Analytics (hosted build only): each screen gets its own URL so Vercel Web Analytics counts it; UTM query is kept on every screen */
  const HOSTED=!!document.querySelector('meta[name="chill-hosted"]');
/*@@PLATFORM@@*/
  let depth=0,popping=false,ignorePop=false;
  function nav(path){if(!HOSTED||popping||location.pathname===path)return;history.pushState({d:++depth},'',path+location.search)}
  function ev(name,data){if(HOSTED&&window.va)try{window.va('event',data?{name,data}:{name})}catch(e){}}
  function back(){if(HOSTED&&depth>0)history.back();else uiBack()}
  function hardHome(){if(HOSTED&&depth>0){ignorePop=true;history.go(-depth);depth=0}}
  addEventListener('popstate',()=>{if(ignorePop){ignorePop=false;return}depth=Math.max(0,depth-1);popping=true;try{uiBack()}finally{popping=false}});
  const navBtns=[...document.querySelectorAll('.nav button')];
  const toastEl=$('#toast');let tt;
  function toast(msg){toastEl.textContent=msg;toastEl.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>toastEl.classList.remove('show'),2200)}
  function setNav(k){navBtns.forEach(b=>b.dataset.nav===k?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))}

  /* Helpers shared by the language packs */
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const kw=t=>`<span class="kw">${t}</span>`;
  const gj=(s,z)=>SAJU.GAN[s]+SAJU.ZHI[z],gjk=(s,z)=>SAJU.GAN_KO[s]+SAJU.ZHI_KO[z];
  const pad=n=>String(n).padStart(2,'0');
  const ELN='木火土金水',ELH='木火土金水';
  const LVH=['極弱','太弱','身弱','中和','身强','太强','極旺'],LVKO=['극약','태약','신약','중화','신강','태강','극왕'];
  const LVCOL=['#f6d3d3','#f0b5b5','#eb9a9a','#e57e7e','#cc5c5c','#b44744','#982923'];
  /* Korean particle picker: a after a final consonant (batchim), b after a vowel */
  const jo=(w,a,b)=>{const s=String(w),c=s.charCodeAt(s.length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28?a:b};
  const E=i=>L.el[i],EF=i=>L.elF(i);
  const ok=b=>b?`<b style="color:#2f7d4e">${L.yes}</b>`:`<b style="color:#b5413b">${L.no}</b>`;
  const PAGE_TERMS=[['ilgan','sipseong','yongsin','hapchung','dohwa'],['saju','ganji','ilgan','sipseong','unseong','sinsal','gwiin','mudang'],['ohaeng'],['wolryeong','ohaeng'],['yongsin','johu'],['singang','deuk','ilgan'],['daeun','koreanAge'],['seun','dohwa','spouse'],['spouse','honjap','lovesin','tti','hapchung','inman']];
  const I18N={};
/*@@I18N@@*/
  let L=I18N.en,LANG='en';

  /* Birthplace: time zone (IANA, so historical DST is handled by the browser) and longitude for local mean time.
     Old links and inputs without a place keep the original Yangon setting (tz 390, lmt -5). */
  const PLACES=[['rgn','Yangon','Asia/Yangon',96.16,16.87],['mdl','Mandalay','Asia/Yangon',96.08,21.97],['sel','Seoul','Asia/Seoul',126.98,37.57],['pus','Busan','Asia/Seoul',129.08,35.18],
    ['tyo','Tokyo','Asia/Tokyo',139.69,35.68],['osa','Osaka','Asia/Tokyo',135.5,34.69],['bjs','Beijing','Asia/Shanghai',116.4,39.9],['sha','Shanghai','Asia/Shanghai',121.47,31.23],
    ['hkg','Hong Kong','Asia/Hong_Kong',114.17,22.32],['tpe','Taipei','Asia/Taipei',121.56,25.03],['bkk','Bangkok','Asia/Bangkok',100.5,13.76],['han','Hanoi','Asia/Ho_Chi_Minh',105.85,21.03],
    ['sgn','Ho Chi Minh City','Asia/Ho_Chi_Minh',106.7,10.82],['mnl','Manila','Asia/Manila',120.98,14.6],['sin','Singapore','Asia/Singapore',103.82,1.35],['kul','Kuala Lumpur','Asia/Kuala_Lumpur',101.69,3.14],
    ['jkt','Jakarta','Asia/Jakarta',106.85,-6.21],['dac','Dhaka','Asia/Dhaka',90.41,23.81],['ccu','Kolkata','Asia/Kolkata',88.36,22.57],['del','Delhi','Asia/Kolkata',77.21,28.61],
    ['bom','Mumbai','Asia/Kolkata',72.88,19.08],['dxb','Dubai','Asia/Dubai',55.27,25.2],['ist','Istanbul','Europe/Istanbul',28.98,41.01],['mow','Moscow','Europe/Moscow',37.62,55.76],
    ['lon','London','Europe/London',-0.13,51.51],['par','Paris','Europe/Paris',2.35,48.86],['ber','Berlin','Europe/Berlin',13.4,52.52],['cai','Cairo','Africa/Cairo',31.24,30.04],
    ['los','Lagos','Africa/Lagos',3.38,6.52],['nyc','New York','America/New_York',-74.01,40.71],['chi','Chicago','America/Chicago',-87.63,41.88],['den','Denver','America/Denver',-104.99,39.74],
    ['lax','Los Angeles','America/Los_Angeles',-118.24,34.05],['yto','Toronto','America/Toronto',-79.38,43.65],['mex','Mexico City','America/Mexico_City',-99.13,19.43],
    ['sao','São Paulo','America/Sao_Paulo',-46.63,-23.55],['syd','Sydney','Australia/Sydney',151.21,-33.87],['akl','Auckland','Pacific/Auckland',174.76,-36.85]];
  const placeById=id=>PLACES.find(x=>x[0]===id);
  /* birthplace coordinates, reusable by any fortune: manual lat/lon wins, else the chosen city; null when unknown */
  const placeGeo=code=>{const c=code&&code.startsWith('c:')&&placeById(code.slice(2));return c?{lat:c[4],lon:c[3]}:null};
  const nv=x=>x!=null&&String(x).trim()!==''&&isFinite(x),geoOK=(la,lo)=>nv(la)&&nv(lo)&&Math.abs(+la)<=66&&Math.abs(+lo)<=180;
  function birthGeo(b){if(!b)return null;if(geoOK(b.lat,b.lon))return {lat:+b.lat,lon:+b.lon,src:b.geoSrc||'manual'};const g=placeGeo(b.place||'');return g?{...g,src:'city'}:null}
  /* UTC offset (minutes) of a wall-clock time in an IANA zone */
  function tzOff(iana,y,m,d,hh,mi){try{const f=new Intl.DateTimeFormat('en-US',{timeZone:iana,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
    const g=Date.UTC(y,m-1,d,hh,mi);let off=0;for(let i=0;i<3;i++){const ps={};f.formatToParts(new Date(g-off*6e4)).forEach(x=>ps[x.type]=x.value);
      off=Math.round((Date.UTC(+ps.year,+ps.month-1,+ps.day,+ps.hour%24,+ps.minute)-(g-off*6e4))/6e4)}return off}catch(e){return null}}
  /* place code: 'c:<id>' for a city, 'o:<minutes>' for a bare UTC offset. Returns {tz,lmt} for that birth (solar date) and clock time. */
  function placeTZ(code,y,m,d,time){
    const [hh,mi]=(time||'12:00').split(':').map(Number);
    if(code&&code.startsWith('c:')){const c=placeById(code.slice(2));if(c){const off=tzOff(c[2],y,m,d,hh,mi);if(off!=null)return {tz:off,lmt:Math.round(c[3]*4-off)}}}
    if(code&&code.startsWith('o:')){const o=+code.slice(2);if(isFinite(o))return {tz:o,lmt:0}}
    return {tz:390,lmt:-5};
  }
  function defaultPlace(){let z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
    if(z==='Asia/Rangoon')z='Asia/Yangon';if(z==='Asia/Calcutta')z='Asia/Kolkata';if(z==='Asia/Saigon')z='Asia/Ho_Chi_Minh';
    const c=PLACES.find(x=>x[2]===z);return c?'c:'+c[0]:'o:'+(-new Date().getTimezoneOffset())}
  const OFFS=[];for(let o=-720;o<=840;o+=30)OFFS.push(o);
  const offLabel=o=>`UTC${o<0?'−':'+'}${Math.floor(Math.abs(o)/60)}${Math.abs(o)%60?':'+String(Math.abs(o)%60).padStart(2,'0'):''}`;
  function placeOptions(sel){return PLACES.map(c=>`<option value="c:${c[0]}"${sel==='c:'+c[0]?' selected':''}>${c[1]}</option>`).join('')+
    `<optgroup label="${esc(L.placeOther)}">${OFFS.map(o=>`<option value="o:${o}"${sel==='o:'+o?' selected':''}>${offLabel(o)}</option>`).join('')}</optgroup>`}
  /* the device's own date and offset, for "today" */
  const localToday=()=>{const t=new Date();return {y:t.getFullYear(),m:t.getMonth()+1,d:t.getDate(),tz:-t.getTimezoneOffset()}};

  /* Search: any query shows "no results" */
  const barD=$('#bar-default'),barS=$('#bar-search'),q=$('#q'),results=$('#results'),home=$('#home');
  function openSearch(){closeMenus();cv.hidden=true;barD.hidden=true;barS.hidden=false;q.value='';q.focus();nav('/search')}
  function closeSearch(){barS.hidden=true;barD.hidden=false;results.hidden=true;home.hidden=false;if(typeof CV!=='undefined'&&CV)cv.hidden=false}
  $('#open-search').onclick=openSearch;
  $('#close-search').onclick=back;
  $('#search-back').onclick=back;
  $('#home-back').onclick=closeSearch;
  barS.addEventListener('submit',e=>{e.preventDefault();q.blur();update()});
  q.addEventListener('input',update);
  function update(){if(typeof renderSearch==='function'){renderSearch(q.value);return}const has=q.value.trim().length>0;results.hidden=!has;home.hidden=has}

  /* Flow */
  const flow=$('#flow'),steps=[...flow.querySelectorAll('.step')];
  let step=0;
  function show(i){
    nav(i<2?'/s'+(i+1):i===3?'/form':location.pathname);
    step=i;flow.dataset.step=i;
    flow.classList.toggle('blur',i>=3);flow.classList.toggle('res',i===5);
    steps.forEach(s=>{const k=+s.dataset.s;s.hidden=k!==i;if(k===i){s.scrollTop=0}});
  }
  function openFlow(){closeMenus();closeSearch();shared=null;CAT='love';forms.forEach(f=>{f.reset();f.fill(BIRTH)});flow.hidden=false;show(0)}
  function closeFlow(){flow.hidden=true;setNav('home')}
  $('#card').onclick=()=>openJeomjip();
  $('#land-start').onclick=()=>{ev('start');setNav('map');openMap()};
  flow.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>show(step+1));
  flow.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>show(+b.dataset.go));
  let shared=null;
  function uiBack(){if(!kv.hidden){kBack();return}if(flow.hidden&&(!pv.hidden||!sv.hidden)){closeTabs();return}if(!mapv.hidden){closeMap();return}if(flow.hidden&&!cv.hidden){closeCountry();return}if(!flow.hidden){if(step===5){closeFlow();return}step===0?closeFlow():show(step===3?0:step-1)}else if(!barS.hidden)closeSearch()}
  $('#back').onclick=back;

  /* Birth info forms (me, partner) */
  const tpl=$('#form-tpl');
  const forms=['me'].map((who,idx)=>{
    const root=flow.querySelector(`[data-who="${who}"]`);
    root.appendChild(tpl.content.cloneNode(true));
    const q=k=>root.querySelector(`[data-k="${k}"]`);
    const placeSel=root.querySelector('[data-k="place"]');placeSel.id=who+'-place';placeSel.innerHTML=placeOptions(defaultPlace());
    const latI=root.querySelector('[data-k="lat"]'),lonI=root.querySelector('[data-k="lon"]'),geoFill=()=>{const g=placeGeo(placeSel.value);latI.value=g?g.lat:'';lonI.value=g?g.lon:'';latI.dataset.auto=lonI.dataset.auto='1'};geoFill();placeSel.addEventListener('change',geoFill);[latI,lonI].forEach(x=>x.addEventListener('input',()=>{x.dataset.auto='';root.querySelector('[data-err="geo"]').hidden=geoOK(latI.value,lonI.value)||(!latI.value&&!lonI.value)}));
    root.querySelectorAll('input').forEach(el=>{el.id=who+'-'+el.dataset.k+(el.value&&el.type==='radio'?'-'+el.value:'');if(el.type==='radio')el.name=who+'-cal'});
    root.querySelectorAll('[data-for]').forEach(l=>l.htmlFor=who+'-'+l.dataset.for);
    root.querySelector('.f-who').dataset.i=who==='me'?'whoMe':'whoYou';
    const submit=root.querySelector('[data-submit]');
    let gender='';
    const name=q('name'),date=q('date'),time=q('time'),notime=q('notime'),leap=q('leap'),leapWrap=root.querySelector('[data-leap]');
    const errD=root.querySelector('[data-err="date"]'),errT=root.querySelector('[data-err="time"]');
    const fmt=(v,parts)=>{const dgt=v.replace(/\D/g,'');let o='',i=0;parts.forEach((n,k)=>{const seg=dgt.slice(i,i+n);if(!seg)return;o+=(k?parts.sep:'')+seg;i+=n});return o};
    const dParts=[4,2,2];dParts.sep='.';const tParts=[2,2];tParts.sep=':';
    function cal(){return root.querySelector('input[data-k="cal"]:checked').value}
    function parseDate(){
      const m=date.value.match(/^(\d{4})\.(\d{2})\.(\d{2})$/);if(!m)return null;
      const y=+m[1],mo=+m[2],d=+m[3];if(y<1901||y>2099||mo<1||mo>12||d<1||d>31)return null;
      try{
        if(cal()==='lunar'){Lunar.fromYmd(y,leap.checked?-mo:mo,d).getSolar();if(d>30)return null}
        else{const t=new Date(Date.UTC(y,mo-1,d));if(t.getUTCMonth()!==mo-1)return null}
      }catch(e){return null}
      return {y,m:mo,d};
    }
    function parseTime(){if(notime.checked)return '';const m=time.value.match(/^(\d{2}):(\d{2})$/);if(!m||+m[1]>23||+m[2]>59)return null;return time.value}
    function validate(){
      const pd=parseDate(),pt=parseTime();
      errD.hidden=!(date.value.length===10&&!pd);
      errT.hidden=!(time.value.length===5&&pt===null);
      submit.disabled=!(pd&&pt!==null&&gender);
    }
    date.addEventListener('input',()=>{date.value=fmt(date.value,dParts);validate()});
    time.addEventListener('input',()=>{time.value=fmt(time.value,tParts);validate()});
    name.addEventListener('input',validate);
    root.querySelectorAll('input[data-k="cal"]').forEach(r=>r.addEventListener('change',()=>{leapWrap.hidden=cal()!=='lunar';root.querySelector('[data-lhint]').hidden=leapWrap.hidden;if(leapWrap.hidden)leap.checked=false;validate()}));
    leap.addEventListener('change',validate);
    notime.addEventListener('change',()=>{time.disabled=notime.checked;if(notime.checked)time.value='';validate()});
    root.querySelectorAll('.gbtn').forEach(b=>b.onclick=()=>{gender=b.dataset.g;root.querySelectorAll('.gbtn').forEach(x=>x.setAttribute('aria-pressed',x===b));validate()});
    const go=()=>{if(typeof Solar==='undefined'||typeof Lunar==='undefined'){toast(L.toastNet);return}
      try{renderResult()}catch(e){toast(L.toastCalc);return}
      {const d=R[0].p;saveBirth({name:d.name,y:d.y,m:d.m,d:d.d,lunar:d.lunar,leap:d.leap,time:d.time,gender:d.gender,place:d.place,lat:d.lat,lon:d.lon,geoSrc:d.geoSrc});saveRes('KOR','saju',sajuOut(d,R[0].r,R[0].a))}
      ev('saju_done',{cal:cal(),time:notime.checked?'unknown':'known',gender,lang:LANG,cat:CAT});show(5);markK('saju')};
    submit.onclick=go;
    return {
      reset(){name.value='';date.value='';time.value='';time.disabled=false;notime.checked=false;leap.checked=false;leapWrap.hidden=true;root.querySelector('[data-lhint]').hidden=true;
        root.querySelector('input[value="solar"]').checked=true;gender='';placeSel.value=defaultPlace();geoFill();root.querySelectorAll('.gbtn').forEach(x=>x.setAttribute('aria-pressed','false'));errD.hidden=errT.hidden=true;submit.disabled=true},
      data(){const pd=parseDate(),t=parseTime()||null,pl=placeSel.value;let sy=pd.y,sm=pd.m,sd=pd.d;
        if(cal()==='lunar'){const so=Lunar.fromYmd(pd.y,leap.checked?-pd.m:pd.m,pd.d).getSolar();sy=so.getYear();sm=so.getMonth();sd=so.getDay()}
        const gk=geoOK(latI.value,lonI.value);return {name:name.value.trim(),...pd,lunar:cal()==='lunar',leap:leap.checked,time:t,gender,place:pl,lat:gk?+latI.value:null,lon:gk?+lonI.value:null,geoSrc:gk?(latI.dataset.auto&&lonI.dataset.auto?'city':'manual'):null,...placeTZ(pl,sy,sm,sd,t)}},
      relabel(){const v=placeSel.value;placeSel.innerHTML=placeOptions(v)},
      go,
      fill(b){if(!b)return;name.value=b.name||'';date.value=`${b.y}.${pad(b.m)}.${pad(b.d)}`;root.querySelector(`input[value="${b.lunar?'lunar':'solar'}"]`).checked=true;
        leapWrap.hidden=!b.lunar;root.querySelector('[data-lhint]').hidden=!b.lunar;leap.checked=!!b.leap;
        notime.checked=!b.time;time.disabled=!b.time;time.value=b.time||'';if(b.place)placeSel.value=b.place;{const g=birthGeo(b);latI.value=g?g.lat:'';lonI.value=g?g.lon:'';latI.dataset.auto=lonI.dataset.auto=g&&g.src==='city'?'1':''}
        gender=b.gender||'';root.querySelectorAll('.gbtn').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.g===gender)));validate()}
    };
  });

  /* Result sheets */
  function chip(ch,ko,el,yang){return `<div class="chip el${el}"><i>${ko}</i><b>${ch}</b><span>${yang?'陽':'陰'}${ELN[el]}</span></div>`}
  function word(h){return h?`<b>${h}</b><small>(${SAJU.KO[h]})</small>`:''}
  /* Result pager: guide character explains each page */
  let rp=0,R=[];
  function pageTable(p,r){
    const C=['hour','day','month','year'].map(k=>r.cols[k]),g=L.rowG;
    const row=(label,gloss,fn)=>`<tr><th>${label}<small>${gloss}</small></th>${C.map(c=>`<td>${c?fn(c):''}</td>`).join('')}</tr>`;
    return `<section class="sheet">
      <h3>${L.sajuOf(esc(p.name))}</h3>
      <p class="r-date">${r.solar.y} . ${pad(r.solar.m)} . ${pad(r.solar.d)}${p.time?` &nbsp;${p.time}`:''}</p>
      ${p.lunar?`<p class="r-lunar">${L.lunarLine(`${p.y}.${pad(p.m)}.${pad(p.d)}`,p.leap)}</p>`:''}
      <div class="tbl-wrap"><table class="saju">
        <thead><tr><th></th><th>時</th><th>日</th><th>月</th><th>年</th></tr></thead>
        <tbody>
          ${row('十星',g.ten,c=>word(c.godS))}
          ${row('天干',g.gan,c=>chip(SAJU.GAN[c.s],SAJU.GAN_KO[c.s],SAJU.GAN_EL[c.s],c.s%2===0))}
          ${row('地支',g.zhi,c=>chip(SAJU.ZHI[c.z],SAJU.ZHI_KO[c.z],SAJU.ZHI_EL[c.z],c.z%2===0))}
          ${row('十星',g.ten,c=>word(c.godZ))}
          ${row('十二運星',g.stage,c=>word(c.stage))}
          ${row('神殺',g.sinsal,c=>word(c.sinsal))}
          ${row('貴人',g.gwiin,c=>c.gwiin?'<b>天乙</b><small>(천을귀인)</small>':`<span class="none">${L.none}</span>`)}
        </tbody>
      </table></div>
    </section>`;
  }
  function wheel(count){
    const cx=170,cy=178,R0=124,ang=[-90,-18,54,126,198].map(a=>a*Math.PI/180);
    const pt=i=>[cx+R0*Math.cos(ang[i]),cy+R0*Math.sin(ang[i])];
    const FILL=['#e3eeee','#f6e3e1','#f5edd4','#ffffff','#e4e2de'],STROKE=['#5f9596','#bb4a44','#c9a43c','#3a3a3a','#4a4a4a'],TXT=['#4f8a8b','#b5413b','#b8932f','#6f6a62','#2a2a2a'];
    const shorten=(a,b,r1,r2)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);return [a[0]+dx/L*r1,a[1]+dy/L*r1,b[0]-dx/L*r2,b[1]-dy/L*r2]};
    let gen='',kek='';
    for(let i=0;i<5;i++){
      const a=pt(i),b=pt((i+1)%5),[x1,y1,x2,y2]=shorten(a,b,44,46);
      const mx=(x1+x2)/2,my=(y1+y2)/2,ox=mx-cx,oy=my-cy,ol=Math.hypot(ox,oy);
      gen+=`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} Q${(mx+ox/ol*26).toFixed(1)} ${(my+oy/ol*26).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="#9dbdf2" stroke-width="3" stroke-linecap="round" marker-end="url(#ag)"/>`;
      const c=pt((i+2)%5),[k1,k2,k3,k4]=shorten(a,c,40,42);
      kek+=`<line x1="${k1.toFixed(1)}" y1="${k2.toFixed(1)}" x2="${k3.toFixed(1)}" y2="${k4.toFixed(1)}" stroke="#d65a6e" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#ak)"/>`;
    }
    const nodes=[0,1,2,3,4].map(i=>{const [x,y]=pt(i);return `<circle cx="${x}" cy="${y}" r="34" fill="${FILL[i]}" stroke="${STROKE[i]}" stroke-width="1.6"/>
      <text x="${x}" y="${y+11}" text-anchor="middle" font-family="Noto Serif KR,serif" font-weight="800" font-size="30" fill="${TXT[i]}">${ELH[i]}</text>
      <text x="${x}" y="${y+56}" text-anchor="middle" font-size="14" font-weight="700" fill="${TXT[i]}">${count[i]}</text>`}).join('');
    return `<svg class="wheel" viewBox="0 0 340 350" role="img" aria-label="${L.wheelAria}">
      <defs><marker id="ag" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1L8 5L1 9" fill="none" stroke="#9dbdf2" stroke-width="2"/></marker>
      <marker id="ak" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1L9 5L0 9z" fill="#d65a6e"/></marker></defs>
      ${kek}${gen}${nodes}</svg>`;
  }
  function pageDist(p,r,a){
    return `<section class="sheet"><h3>${L.elOf(esc(p.name))}</h3>
      <p class="sec-t" style="margin-top:14px">${L.distT}</p>
      <div class="legend"><span><svg width="18" height="10"><path d="M1 5h14M11 1l4 4-4 4" stroke="#9dbdf2" stroke-width="2" fill="none"/></svg>${L.gen}</span>
        <span><svg width="18" height="10"><path d="M1 5h14M11 1l4 4-4 4" stroke="#d65a6e" stroke-width="2" fill="none"/></svg>${L.kek}</span></div>
      ${wheel(a.count)}</section>`;
  }
  function pageRatio(p,r,a){
    const mx=Math.max(...a.pct)||1,lab=v=>L.pctLab[v<5?0:v<12?1:v<28?2:v<38?3:4],row=i=>L.elRow?L.elRow(i):EF(i);
    const bars=a.pct.map((v,i)=>`<div class="bar el${i}" style="height:${(v/mx*100).toFixed(1)}%;${i===3?'background:#bdb6a8':''}">${i===a.me?`<span class="tip">${L.myEl}</span>`:''}</div>`).join('');
    const rows=a.pct.map((v,i)=>`<div class="prow${i===a.me?' me':''}"><span class="c${i}" style="font-weight:700">${row(i)}</span><span><b>${v.toFixed(1)}%</b> : ${lab(v)}</span></div>`).join('');
    return `<section class="sheet"><h3>${L.elOf(esc(p.name))}</h3>
      <p class="sec-t" style="margin-top:14px">${L.ratioT}</p>
      <div class="bars">${bars}</div><div class="bar-l">${[0,1,2,3,4].map(i=>`<span class="c${i}">${ELH[i]}</span>`).join('')}</div>
      <div class="plist">${rows}</div></section>`;
  }
  function pageYong(p,r,a){
    const cell=(lab,gloss,e)=>`<div><span class="lab">${lab}<small>${gloss}</small></span><span class="orb o${e}">${ELH[e]}</span><span class="nm c${e}">${EF(e)}</span></div>`;
    const els=[a.yong,a.hee,a.gi];
    return `<section class="sheet"><h3>${L.yongOf(esc(p.name))}</h3>
      <div class="ys" style="margin-top:16px">${L.yongCells.map((c,i)=>cell(c[0],c[1],els[i])).join('')}</div>
      <p class="r-note" style="margin-top:10px">${L.yongNote}</p></section>`;
  }
  function pageStrength(p,r,a){
    const lvh=L.lvh||LVH;
    const dots=lvh.map((h,i)=>`<div class="lv${i===a.level?' on':''}"><i style="background:${LVCOL[i]}"></i>${h}</div>`).join('');
    const ds=SAJU.GAN[r.dS],dk=SAJU.GAN_KO[r.dS];
    return `<section class="sheet"><h3>${L.strOf(esc(p.name))}</h3>
      <div class="scale">${dots}</div>
      <div class="verdict">${L.verdict(ds,dk,lvh[a.level],LVKO[a.level],L.lvDesc[a.level])}</div></section>`;
  }
  function pageDae(p,r,a){
    const n=esc(p.name);
    return `<section class="sheet"><h3>${L.daeOf(n)}</h3>
      <p class="dsub">${L.daeSub(n,a.num)}</p>
      <div class="tbl-wrap"><table class="dtbl">
        <tr>${a.dae.map(d=>`<th>${d.year}</th>`).join('')}</tr>
        <tr>${a.dae.map(d=>`<td class="gj"><span class="c${SAJU.GAN_EL[d.s]}">${SAJU.GAN[d.s]}</span><span class="c${SAJU.ZHI_EL[d.z]}">${SAJU.ZHI[d.z]}</span></td>`).join('')}</tr>
        <tr>${a.dae.map(d=>`<td>${L.age(d.age)}</td>`).join('')}</tr>
      </table></div>
      ${p.time?'':`<p class="r-note" style="margin-top:10px">${L.noonNote}</p>`}</section>`;
  }
  /* Match type */
  const liuhe=z=>(13-z)%12, samhap=z=>[0,1,2,3,4,5,6,7,8,9,10,11].filter(x=>x!==z&&x%4===z%4), clash=z=>(z+6)%12;
  const stemTag=i=>`<span class="tag c${SAJU.GAN_EL[i]}">${SAJU.GAN[i]}<small>${SAJU.GAN_KO[i]}</small></span>`;
  const zhiTag=(i,animal)=>`<span class="tag c${SAJU.ZHI_EL[i]}">${SAJU.ZHI[i]}<small>${animal?L.animal[i]:SAJU.ZHI_KO[i]}</small></span>`;
  function pageMatch(p,r,a){
    const ds=r.dS,dz=r.P.day.z,yz=r.P.year.z;
    const elStems=e=>[0,1,2,3,4,5,6,7,8,9].filter(i=>SAJU.GAN_EL[i]===e).map(stemTag).join('');
    const goodZ=[liuhe(yz),...samhap(yz)];
    return `<section class="sheet"><h3>${L.matchOf(esc(p.name))}</h3>
      <div class="mlist">
        <div class="mrow"><p class="mq">${L.m1q(`<b class="c${a.yong}">${EF(a.yong)}</b>`,`<b class="c${a.hee}">${EF(a.hee)}</b>`)}</p>
          <div class="tags">${elStems(a.yong)}${elStems(a.hee)}</div><p class="mwhy">${L.m1why}</p></div>
        <div class="mrow"><p class="mq">${L.m2q}</p>
          <div class="tags">${stemTag((ds+5)%10)}</div><p class="mwhy">${L.m2why(SAJU.GAN[ds])}</p></div>
        <div class="mrow"><p class="mq">${L.m3q}</p>
          <div class="tags">${zhiTag(liuhe(dz))}${samhap(dz).map(z=>zhiTag(z)).join('')}</div><p class="mwhy">${L.m3why(SAJU.ZHI[dz])}</p></div>
        <div class="mrow"><p class="mq">${L.m4q}</p>
          <div class="tags">${goodZ.map(z=>zhiTag(z,1)).join('')}</div>
          <p class="mq" style="margin-top:10px">${L.m4bad}</p><div class="tags">${zhiTag(clash(yz),1)}</div>
          <p class="mwhy">${L.m4why(L.animal[yz],SAJU.ZHI[yz])}</p></div>
      </div>
      <p class="r-note" style="margin-top:12px">${L.matchNote}</p></section>`;
  }
  /* Narrative under each figure: the app computes the facts, the language pack writes the sentences */
  function tenGodOf(ds,s){const rel=(SAJU.GAN_EL[s]-SAJU.GAN_EL[ds]+5)%5,same=ds%2===s%2;return [['比肩','劫財'],['食神','傷官'],['偏財','正財'],['偏官','正官'],['偏印','正印']][rel][same?0:1]}
  function stTable(p,r,a){
    const P=r.P,ds=r.dS,dz=P.day.z;
    const many=a.count.indexOf(Math.max(...a.count)),lack=a.count.map((c,i)=>c===0?i:-1).filter(i=>i>=0);
    const sins=[...new Set(['day','month','year','hour'].filter(k=>r.cols[k]).map(k=>r.cols[k].sinsal))];
    const pil=k=>P[k]?`${kw(L.pillar[k])} ${gj(P[k].s,P[k].z)} (${gjk(P[k].s,P[k].z)})`:`${kw(L.pillar.hour)} ${L.unknown}`;
    return L.stTable({name:esc(p.name),ilju:gj(ds,dz),iljuK:gjk(ds,dz),ds:SAJU.GAN[ds],dsi:ds,me:SAJU.GAN_EL[ds],many,lack,sins,pil});
  }
  function stDist(p,r,a){
    const order=[0,1,2,3,4].sort((x,y)=>a.count[y]-a.count[x]);
    return L.stDist({order,count:a.count,o0:order[0],o1:(order[0]+1)%5});
  }
  function stRatio(p,r,a){
    const hi=a.pct.indexOf(Math.max(...a.pct)),lo=a.pct.indexOf(Math.min(...a.pct));
    return L.stRatio({hi,lo,pHi:a.pct[hi].toFixed(1),pLo:a.pct[lo].toFixed(1)});
  }
  function stYong(p,r,a){return L.stYong({y:a.yong,hee:a.hee,gi:a.gi,method:a.method,reason:a.reason})}
  function stStrength(p,r,a){return L.stStrength({ds:SAJU.GAN[r.dS],lv:a.level,help:a.help.toFixed(0),dr:a.deukryeong,dj:a.deukji,dse:a.deukse})}
  function stDae(p,r,a){
    const nowY=new Date().getFullYear(),age=nowY-r.solar.y+1;
    const cur=[...a.dae].reverse().find(d=>d.age<=age),nxt=a.dae.find(d=>d.age>age);
    return L.stDae({nowY,first:a.dae[0].year,
      cur:cur&&{gj:gj(cur.s,cur.z),gjk:gjk(cur.s,cur.z),g:tenGodOf(r.dS,cur.s)},
      nxt:nxt&&{year:nxt.year,gj:gj(nxt.s,nxt.z),g:tenGodOf(r.dS,nxt.s)}});
  }
  const STAR='<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z" fill="#e8b23a"/></svg>';
  function loveMonths(r,a,g){
    const dz=r.P.day.z,yz=r.P.year.z,star=a.love.starEl,peach=[SAJU.PEACH[dz%4],SAJU.PEACH[yz%4]],hong=SAJU.HONG[r.dS];
    const now=new Date();let y=now.getFullYear(),m=now.getMonth()+2;const out=[];
    for(let i=0;i<24;i++){if(m>12){m=1;y++}
      const P=SAJU.compute({y,m,d:15,lunar:false,time:'12:00',tz:localToday().tz,lmt:0}).P,c=P.month,Y=P.year;
      let charm=3,meet=2.5;const why=[];
      if(peach.includes(c.z)){charm+=1.2;meet+=.3;why.push('peach')}
      if(c.z===hong){charm+=.8;why.push('hong')}
      const st=SAJU.GAN_EL[c.s]===star?SAJU.tenGod(r.dS,c.s):(SAJU.ZHI_EL[c.z]===star?'z':null);
      if(st){meet+=1.3;why.push('star')}
      if(SAJU.GAN_EL[Y.s]===star||SAJU.ZHI_EL[Y.z]===star){meet+=.4;if(!why.length)why.push('ystar')}
      if(SAJU.isLiuhe(dz,c.z)){meet+=1;charm+=.4;why.push('hap')}
      else if(SAJU.isSamhap(dz,c.z)){meet+=.5;why.push('samhap')}
      if(SAJU.isClash(dz,c.z)){meet-=1;charm-=.4}
      if(SAJU.GAN_EL[c.s]===a.yong||SAJU.ZHI_EL[c.z]===a.yong){charm+=.4;why.push('yong')}
      out.push({y,m,s:c.s,z:c.z,charm:Math.max(1,Math.min(5,charm)),meet:Math.max(1,Math.min(5,meet)),why,score:charm+meet});m++}
    const byY={};out.forEach(o=>(byY[o.y]=byY[o.y]||[]).push(o));
    return Object.keys(byY).map(Y=>({y:+Y,list:byY[Y].filter(o=>o.why.length).sort((p,q)=>q.score-p.score).slice(0,2).sort((p,q)=>p.m-q.m)})).filter(x=>x.list.length).slice(0,3);
  }
  const f1=v=>v.toFixed(1).replace('.0','');
  function stWhen(p,r,a){
    const yrs=loveMonths(r,a,p.gender);
    const body=yrs.map(Y=>`<p class="yr">${L.yr(Y.y)}</p>`+Y.list.map(o=>{const w=L.whyTxt[o.why[0]];return `<p class="mo">${STAR}${L.mo(o.m,gj(o.s,o.z)+' '+gjk(o.s,o.z))}</p>
      <ul><li>${L.charm}<b>${f1(o.charm)}/5</b></li><li>${L.meet}<b>${f1(o.meet)}/5</b></li>
      <li>${L.point}${w[0]}</li><li>${L.tip}${w[1]}</li></ul>`}).join('')).join('');
    return `<section class="story"><h4>${L.whenH}</h4><p class="sub">${L.whenSub}</p>${body||`<p>${L.whenEmpty}</p>`}</section>`;
  }
  function pageWhen(p,r,a){
    const yrs=loveMonths(r,a,p.gender),all=yrs.flatMap(Y=>Y.list);
    return `<section class="sheet"><h3>${L.whenOf(esc(p.name))}</h3>
      <div class="bars" style="height:150px;margin-top:30px;grid-template-columns:repeat(${Math.max(all.length,1)},1fr)">${all.map(o=>`<div class="bar" style="height:${(o.meet/5*100).toFixed(0)}%;background:linear-gradient(180deg,#e58fc0,#b5413b)"><span class="tip" style="background:#5a1d1d">${f1(o.meet)}</span></div>`).join('')}</div>
      <div class="bar-l" style="grid-template-columns:repeat(${Math.max(all.length,1)},1fr);font:600 11px var(--font)">${all.map(o=>`<span>${String(o.y).slice(2)}.${o.m}</span>`).join('')}</div>
      <p class="r-note" style="margin-top:10px">${L.whenNote}</p></section>`;
  }
  function stLove(p,r,a){
    const lv=a.love,dz=r.P.day.z;
    return L.stLove({g:p.gender,n:lv.starGods.length,starEl:lv.starEl,starGods:lv.starGods,honjap:lv.honjap,palaceGod:lv.palaceGod,palaceStage:lv.palaceStage,
      dz:SAJU.ZHI[dz],dzK:SAJU.ZHI_KO[dz],rel:lv.rel.map(x=>({k:x.k,t:x.t,z:SAJU.ZHI[x.z],zK:SAJU.ZHI_KO[x.z]})),sin:lv.sin});
  }
  function stPartner(p,r,a){
    const ds=r.dS,dz=r.P.day.z,yz=r.P.year.z;
    const goodZ=[(13-dz)%12,...[0,1,2,3,4,5,6,7,8,9,10,11].filter(x=>x!==dz&&x%4===dz%4)];
    return L.stPartner({ds:SAJU.GAN[ds],dsi:ds,me:SAJU.GAN_EL[ds],yong:a.yong,gh:SAJU.GAN[(ds+5)%10],ghK:SAJU.GAN_KO[(ds+5)%10],goodZ:goodZ.map(z=>SAJU.ZHI[z]),
      hapZ:(13-yz)%12,samZ:[0,1,2,3,4,5,6,7,8,9,10,11].filter(x=>x!==yz&&x%4===yz%4),clashZ:(yz+6)%12});
  }
  /* Today's fortune: today's day pillar (Myanmar date) read against the natal chart */
  const HOURS=['23:00-01:00','01:00-03:00','03:00-05:00','05:00-07:00','07:00-09:00','09:00-11:00','11:00-13:00','13:00-15:00','15:00-17:00','17:00-19:00','19:00-21:00','21:00-23:00'];
  function todayInfo(r,a){
    const lt=localToday(),y=lt.y,m=lt.m,d=lt.d;
    const T=SAJU.compute({y,m,d,lunar:false,time:'12:00',tz:lt.tz,lmt:0}).P.day;
    const dz=r.P.day.z,god=SAJU.tenGod(r.dS,T.s),el=SAJU.GAN_EL[T.s],zel=SAJU.ZHI_EL[T.z];
    let sc=62;const notes=[];
    if(a.love.starEl===el){sc+=10;notes.push('star')}
    if(SAJU.isLiuhe(dz,T.z)){sc+=10;notes.push('hap')}
    else if(SAJU.isSamhap(dz,T.z)){sc+=5;notes.push('samhap')}
    if(SAJU.isClash(dz,T.z)){sc-=12;notes.push('clash')}
    else if(SAJU.isWonjin(dz,T.z)){sc-=6;notes.push('wonjin')}
    if(T.z===SAJU.PEACH[dz%4]||T.z===SAJU.PEACH[r.P.year.z%4]){sc+=8;notes.push('peach')}
    if(T.z===SAJU.HONG[r.dS]){sc+=6;notes.push('hong')}
    if(el===a.yong||zel===a.yong){sc+=6;notes.push('yong')}
    else if(el===a.gi){sc-=5;notes.push('gi')}
    sc=Math.max(20,Math.min(98,sc));
    const luckyH=[0,1,2,3,4,5,6,7,8,9,10,11].filter(z=>SAJU.ZHI_EL[z]===a.yong).map(z=>HOURS[z]);
    return {y,m,d,T,dz,god,el,sc,notes,luckyH};
  }
  function pageToday(p,r,a){
    const t=todayInfo(r,a),stars=Math.round(t.sc/20);
    return `<section class="sheet"><h3>${L.todayOf(esc(p.name))}</h3>
      <p class="r-date">${t.y} . ${pad(t.m)} . ${pad(t.d)}</p>
      <div class="today-row"><div>${chip(SAJU.GAN[t.T.s],SAJU.GAN_KO[t.T.s],SAJU.GAN_EL[t.T.s],t.T.s%2===0)}<small>${L.todayPillar}</small></div>
        <div>${chip(SAJU.ZHI[t.T.z],SAJU.ZHI_KO[t.T.z],SAJU.ZHI_EL[t.T.z],t.T.z%2===0)}<small>&nbsp;</small></div>
        <div class="today-score"><b>${t.sc}</b><span>/100</span><i aria-label="${stars} / 5">${'★'.repeat(stars)}${'☆'.repeat(5-stars)}</i><small>${L.loveScore}</small></div></div>
      <div class="gauge"><span style="width:${t.sc}%"></span></div></section>`;
  }
  function stToday(p,r,a){
    const t=todayInfo(r,a),nc={tz:SAJU.ZHI[t.T.z],tzK:SAJU.ZHI_KO[t.T.z],dz:SAJU.ZHI[t.dz],dzK:SAJU.ZHI_KO[t.dz]};
    return L.stToday({god:t.god,gj:gj(t.T.s,t.T.z),gjk:gjk(t.T.s,t.T.z),G:L.tgToday[t.god],notes:t.notes.map(k=>L.todayNote[k](nc)),
      y:a.yong,gi:a.gi,elIsGi:t.el===a.gi,luckyH:t.luckyH,clash:t.notes.includes('clash'),high:t.sc>=80});
  }
  const STORY=[stToday,stTable,stDist,stRatio,stYong,stStrength,stDae,stWhen,(p,r,a)=>stLove(p,r,a)+stPartner(p,r,a)];
  /* Glossary of Korean-only terms and culture */
  const gloss=$('#gloss'),glist=$('#gloss-list'),gall=$('#gloss-all');let glossKeys=null;
  function openGloss(keys){
    glossKeys=keys;const G=L.gloss,ks=keys||Object.keys(G);
    glist.innerHTML=ks.map(k=>`<div class="gitem"><h3>${G[k][0]}<small>${G[k][1]}</small></h3><p>${G[k][2]}</p></div>`).join('');
    gall.hidden=!keys;gloss.hidden=false;gloss.querySelector('.gloss-panel').scrollTop=0;
  }
  gloss.querySelectorAll('[data-gclose]').forEach(b=>b.onclick=()=>{gloss.hidden=true});
  gall.onclick=()=>openGloss(null);
  function termsBox(t){if(!t)return '';return `<div class="terms"><p>${L.termsT}</p><div>${t.map(k=>`<button type="button" class="tchip" data-term="${k}">${L.gloss[k][0]}</button>`).join('')}</div></div>`}
  $('#rpage').addEventListener('click',e=>{const b=e.target.closest('[data-term]');if(b)openGloss([b.dataset.term])});

  /* Sharing: one link-copy button. The link carries the birth input (and name on the hosted site), so friends open the same result */
  function encodeInput(p){const pad2=n=>String(n).padStart(2,'0');
    return `${p.y}${pad2(p.m)}${pad2(p.d)}-${p.time?p.time.replace(':',''):'x'}-${p.lunar?(p.leap?'l2':'l1'):'s'}-${p.gender}`+(CAT!=='love'?'-'+CAT:'')+(p.place?(p.place.startsWith('c:')?'-p'+p.place.slice(2):'-o'+(+p.place.slice(2)+720)):'')}
  function decodeInput(v){const m=String(v||'').match(/^(\d{4})(\d{2})(\d{2})-(\d{4}|x)-(s|l1|l2)-(m|f)(?:-(money|job|happy|family|future))?(?:-(p[a-z]{3}|o\d{1,4}))?$/);if(!m)return null;
    const pc=m[8]?(m[8][0]==='p'?'c:'+m[8].slice(1):'o:'+(+m[8].slice(1)-720)):null,tm=m[4]==='x'?null:m[4].slice(0,2)+':'+m[4].slice(2);
    let so={y:+m[1],m:+m[2],d:+m[3]};if(pc&&m[5]!=='s'){try{const x=Lunar.fromYmd(so.y,m[5]==='l2'?-so.m:so.m,so.d).getSolar();so={y:x.getYear(),m:x.getMonth(),d:x.getDay()}}catch(e){}}
    return {y:+m[1],m:+m[2],d:+m[3],time:m[4]==='x'?null:m[4].slice(0,2)+':'+m[4].slice(2),lunar:m[5]!=='s',leap:m[5]==='l2',gender:m[6],cat:m[7]||'love',place:pc,...(pc?placeTZ(pc,so.y,so.m,so.d,tm):{tz:390,lmt:-5})}}
  function shareBlock(p){
    const code=encodeInput(p);
    const url=HOSTED?`${location.origin}/?r=${code}&n=${encodeURIComponent(p.name)}&utm_source=share`:'';
    return `<section class="share" id="share-box" data-url="${esc(url)}">
      <h4>${L.shareT}</h4>
      <p>${L.shareP}</p>
      <div class="sbtns"><button type="button" class="sbtn main" data-share="copy">${L.copyLink}</button></div></section>`;
  }
  function shareText(box){const it=R[0];return L.shareText(it.p.name)+(box.dataset.url?'\n'+box.dataset.url:'')}
  async function copyText(t){const um=String(t).match(/https?:\/\/\S+/);if(await nativeShare(t,um?um[0]:''))return true;try{await navigator.clipboard.writeText(t);return true}catch(e){
    try{const ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();const ok=document.execCommand('copy');ta.remove();return ok}catch(e2){return false}}}
  $('#rpage').addEventListener('click',async e=>{
    const b=e.target.closest('[data-share]');if(!b)return;const box=$('#share-box');ev('share',{method:'copy',country:'KOR',fortune:'saju'});
    toast(await copyText(box.dataset.url||shareText(box))?(box.dataset.url?L.toastLinkCopied:L.toastCopiedNoLink):L.toastCopyFail);
  });
  const PAGES=[pageToday,pageTable,pageDist,pageRatio,pageYong,pageStrength,pageDae,pageWhen,pageMatch];
  const rdots=$('#rdots'),rnext=$('#r-next'),bubble=$('#bubble'),rpage=$('#rpage');
  function renderPage(){
    nav('/r');
    const it=R[0],p=it.p.name?it.p:{...it.p,name:L.invFriend},S=curSet(),o=sajuOut(it.p,it.r,it.a);
    const extra=(shared?'':shareBlock(it.p))+(shared?'':`<button type="button" class="kghost sum-edit" data-editbirth>${L.kf.editInfo}</button>`);
    rpage.innerHTML=(shared?`<p class="shared-banner">${L.sharedBanner(esc(p.name))}</p>`:'')+summaryCard(o,p.name,extra)+
      S.map((pg,i)=>{const h=pg.pg(p,it.r,it.a)+(pg.st?pg.st(p,it.r,it.a):'')+termsBox(pg.t),t=((h.match(/<h3>([\s\S]*?)<\/h3>/)||h.match(/<h4>([\s\S]*?)<\/h4>/)||[])[1]||'').replace(/<[^>]+>/g,'');
        return `<details class="rsec"><summary>${t}</summary>${h}</details>`}).join('');
    bubble.textContent=L.quote(L.kf.sumGuide);rdots.innerHTML='';
    rnext.textContent=shared?L.tryMine:L.homeBtn;
    flow.querySelector('[data-s="5"]').scrollTop=0;
  }
  rpage.addEventListener('click',e=>{if(e.target.closest('[data-editbirth]')){ev('birth_edit');show(3)}});
  rnext.onclick=()=>{if(shared){shared=null;hardHome();forms.forEach(f=>{f.reset();f.fill(BIRTH)});show(3)}else{hardHome();closeFlow()}};
  function renderFrom(p){const r=SAJU.compute(p);R=[{p,r,a:SAJU.analyze(r,p.gender)}];rdots.innerHTML='';rp=0;renderPage()}
  /* A shared link opens the sharer's result directly */
  let sharedInp=null,sharedName='';
  function goShared(){if(typeof Solar==='undefined'){toast(L.toastNet2);return}
    try{shared={...sharedInp,name:sharedName};CAT=sharedInp.cat||'love';flow.hidden=false;renderFrom(shared);show(5);ev('shared_view')}catch(e){toast(L.badLink)}}
  function renderShared(){if(sharedInp)$('#shared-t').textContent=L.sharedT(sharedName||L.invFriend)}
  (function readShared(){
    try{if(HOSTED){const q=new URLSearchParams(location.search);sharedInp=decodeInput(q.get('r'));sharedName=(q.get('n')||'').slice(0,20)}
      else{const m=location.hash.match(/^#r-(.+)$/);if(m)sharedInp=decodeInput(m[1])}}catch(e){}
    /* compatibility invite: #g-<code> (or ?g= on the hosted site) opens the compatibility page with the inviter as partner */
    try{let gi=null,gn='';if(HOSTED){const q=new URLSearchParams(location.search);gi=decodeInput(q.get('g'));gn=(q.get('n')||'').slice(0,20)}else{const m=location.hash.match(/^#g-(.+)$/);if(m)gi=decodeInput(m[1])}
      if(gi){const run=()=>openInvite({inp:gi,name:gn});if(typeof Solar!=='undefined')setTimeout(run,0);else addEventListener('load',run,{once:true})}}catch(e){}
    if(!sharedInp)return;
    $('#shared-note').hidden=false;$('#shared-again').onclick=goShared;
    if(typeof Solar!=='undefined')goShared();else addEventListener('load',goShared,{once:true});
  })();
  function renderResult(){
    R=forms.map(f=>{const p=f.data(),r=SAJU.compute(p);return {p,r,a:SAJU.analyze(r,p.gender)}});
    rdots.innerHTML='';
    rp=0;renderPage();
  }
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!kv.hidden)closeK();else if(!flow.hidden)closeFlow()}});

  /* Fortune map: light Asia map (Natural Earth, Web Mercator). Stamps are images placed over it as buttons; each opens that country's page.
     at = stamp centre and anchor = country point, both in the 400x430 map space. */
  const STAMPS=[
    {id:'KOR',img:'stamp-kor.webp',at:[290,96],anchor:[307.6,156],state:'open'},
    {id:'CHN',img:'stamp-chn.webp',at:[205,165],anchor:[197.6,170],state:'open'},
    {id:'JPN',img:'stamp-jpn.webp',at:[363,124],anchor:[359,155.2],state:'open'},
    {id:'MMR',img:'stamp-mmr.webp',at:[133,307],anchor:[156.6,240.2],state:'open'},
    {id:'THA',img:'stamp-tha.webp',at:[183,358],anchor:[178.3,268.8],state:'open'},
    {id:'VNM',img:'stamp-vnm.webp',at:[258,312],anchor:[210.1,268.2],state:'open'},
    {id:'TWN',img:'stamp-twn.webp',at:[332,246],anchor:[274.5,226.5],state:'open'},
    {id:'BGD',img:'stamp-bgd.webp',at:[100,168],anchor:[126.5,225.9],state:'open'},
    {id:'IND',img:'stamp-ind.webp',at:[52,222],anchor:[67.5,235.6],state:'open'},
    {id:'PHL',img:'stamp-phl.webp',at:[330,330],anchor:[277.1,278.7],state:'open'}];
  const ROT={KOR:-7,CHN:5,JPN:-4,MMR:6,THA:-5,VNM:4,TWN:-6,BGD:5,IND:-4,PHL:6};
  const stampFace=(st,big)=>st.img?`<img src="${st.img}" alt="" draggable="false">`:`<span class="stamp-ph${big?' big':''}"><b>${esc((L.kf.cty[st.id]||{}).n||st.id)}</b>${Object.keys(WF).some(k=>WF[k].c===st.id&&!WF[k].soon)||st.id==='KOR'?'':`<small>${L.soon}</small>`}</span>`;
  /* Stamp progress: distinct fortune methods this viewer has completed, out of all stamps. Kept per device in localStorage. */
  const VKEY='fated-stamps';let VISITED=[];
  try{const v=JSON.parse(localStorage.getItem(VKEY)||'[]');if(Array.isArray(v))VISITED=v.filter(id=>STAMPS.some(s=>s.id===id))}catch(e){}
  /* A country's stamp needs STAMP_N different fortunes of that country (fewer if it has fewer open fortunes yet). */
  const STAMP_N=3,WDKEY='fn-wdone';let WDONE={};
  try{const v=JSON.parse(localStorage.getItem(WDKEY)||'{}');if(v&&typeof v==='object')WDONE=v}catch(e){}
  function cOpen(c){return countryMethodsAll(c).filter(k=>WF[k]?!WF[k].soon:(k==='saju'||!!KOPEN[k]))}
  function cDone(c){const o=cOpen(c),s=new Set(c==='KOR'?KDONE:(WDONE[c]||[]));if(RES[c])Object.keys(RES[c]).forEach(k=>s.add(k));return o.filter(k=>s.has(k))}
  function cNeed(c){return Math.max(1,Math.min(STAMP_N,cOpen(c).length))}
  function markWDone(c,id){const a=WDONE[c]=WDONE[c]||[];if(a.includes(id))return false;a.push(id);try{localStorage.setItem(WDKEY,JSON.stringify(WDONE))}catch(e){}return true}
  function revalStamps(){const v=VISITED.filter(c=>cDone(c).length>=cNeed(c));if(v.length!==VISITED.length){VISITED=v;try{localStorage.setItem(VKEY,JSON.stringify(VISITED))}catch(e){}}}
  function markVisited(id){if(VISITED.includes(id))return;if(cDone(id).length<cNeed(id)){renderCProg();return}VISITED.push(id);
    try{localStorage.setItem(VKEY,JSON.stringify(VISITED))}catch(e){}
    ev('stamp_new',{country:id,count:VISITED.length});toast(L.progToast(VISITED.length,STAMPS.length));renderProg();renderCProg()}
  function renderProg(){const n=VISITED.length,t=STAMPS.length;
    $('#prog-t').innerHTML=L.progLabel(n,t);$('#prog-fill').style.width=(n/t*100).toFixed(1)+'%'}
  function renderMap(){
    renderProg();renderKProg();renderCProg();
    $('#mlead').innerHTML=STAMPS.map(st=>{const [ax,ay]=st.anchor,[sx,sy]=st.at,dx=sx-ax,dy=sy-ay,Ln=Math.hypot(dx,dy),r=st.img?30:24;
      return (Ln>r+2?`<line x1="${ax}" y1="${ay}" x2="${(sx-dx/Ln*r).toFixed(1)}" y2="${(sy-dy/Ln*r).toFixed(1)}"/>`:'')+`<circle cx="${ax}" cy="${ay}" r="3.2"/>`}).join('');
    $('#mstamps').innerHTML=STAMPS.map(st=>{const done=VISITED.includes(st.id),sz=st.img?64:50,nm=(L.kf.cty[st.id]||{}).n||st.id;
      return `<button type="button" class="mstamp${done?' done':''}${st.img?'':' ph'}" data-st="${st.id}" aria-label="${esc(nm)}" style="left:${(st.at[0]/4).toFixed(2)}%;top:${(st.at[1]/4.3).toFixed(2)}%;width:${(sz/4).toFixed(2)}%;transform:translate(-50%,-50%) rotate(${ROT[st.id]||0}deg)">${stampFace(st)}</button>`}).join('');
  }
  function onStamp(id){const st=STAMPS.find(x=>x.id===id);if(!st)return;ev('map_stamp',{country:id});if(!mapv.hidden)closeMap();openCountry(id)}

  /* Country page: hero (stamp + tradition) and fortune cards. Korea has live fortunes; the others list candidate methods as Coming soon. */
  const cv=$('#cv'),cvT=$('#cv-t'),cvHero=$('#cv-hero'),cvKor=$('#cv-kor'),cvOther=$('#cv-other'),cvJJ=$('#cv-jj');let CV=null,CVS=null;
  function renderCountry(){if(!CV)return;const st=STAMPS.find(x=>x.id===CV),c=L.kf.cty[CV],done=VISITED.includes(CV);
    cvJJ.hidden=CVS!=='jj';
    if(!CVS){/* country card (home carousel) */
      cvT.textContent=c.n;cvKor.hidden=cvOther.hidden=cvJJ.hidden=true;const i=CORDER.indexOf(CV),kor=CV==='KOR';
      cvHero.innerHTML=`<div class="ccar${cvDir?' slide'+cvDir:''}"><button type="button" class="ccard${kor?' kor':''}${done?' done':''}" data-copen aria-label="${esc(kor?L.cardTitle:c.n)}">
          ${kor?`<img class="ccard-bg" src="mudang-kr.webp" alt="" onerror="this.hidden=true"><span class="ccard-badge">${stampFace(st)}</span>`:`<span class="ccard-st">${stampFace(st,1)}</span>`}
          <span class="ccard-copy"><span class="ccard-k">${esc(kor?c.n:Object.keys(WF).filter(k=>WF[k].c===CV&&!WF[k].soon).map(k=>NAT[k]?NAT[k][0]:T(WF[k].name)).join(' · '))}</span><span class="ccard-t">${esc(kor?L.cardTitle:c.n)}</span><span class="ccard-s">${esc(kor?L.cardSub:c.t)}</span></span></button>
        <button type="button" class="carr l" data-cstep="-1" aria-label="${esc(L.kf.prevC)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>
        <button type="button" class="carr r" data-cstep="1" aria-label="${esc(L.kf.nextC)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button></div>
        <div class="cdots" aria-hidden="true">${CORDER.map((x,j)=>`<i${j===i?' class="on"':''}></i>`).join('')}</div><p class="chint">${L.kf.cardHint}</p>`;
      cvDir='';cvNavState();return}
    if(CVS==='report'){cvT.textContent=cf(L.kf.rpCardT,CV);cvKor.hidden=cvOther.hidden=true;cvJJ.hidden=true;
      cvHero.innerHTML=`<div class="cv-stamp done">${stampFace(st,1)}</div>`+reportHTML(CV);cvNavState();return}
    if(CVS==='jj'){/* inside 조선 점집: saju + Korean fortunes */
      cvT.textContent=c.n+' · '+L.cardTitle;cvKor.hidden=cvOther.hidden=true;
      cvHero.innerHTML=`<img class="jj-face" src="mudang-face.webp" alt="" onerror="this.hidden=true"><h3>${esc(L.cardTitle)}</h3><p>${esc(L.kf.jjS)}</p>
        ${rpProgHTML('KOR')}${rpCardHTML('KOR','data-rpcard')}`;
      renderHomeK();cvNavState();return}
    cvT.textContent=c.n;cvNavState();/* CVS==='page': a country's own page */
    cvHero.innerHTML=`<div class="cv-stamp${done?' done':''}">${stampFace(st,1)}</div><h3>${esc(c.n)}</h3><p>${esc(c.t)}</p>`+rpProgHTML(CV)+rpCardHTML(CV,'data-rpcard');
    cvKor.hidden=CV!=='KOR';cvOther.hidden=CV==='KOR';
    if(CV!=='KOR'){const ms=Object.keys(WF).filter(k=>WF[k].c===CV);cvOther.innerHTML=`<p class="cv-sec">${L.cvOpenT}</p><div class="klist">${ms.map(k=>{const w=WF[k];return `<button type="button" class="kcard${w.soon?' off':''}" ${w.soon?`data-soon="${k}"`:`data-wm="${k}"`}><span class="kcard-img kph">${esc(L.kf.imgPh)}</span><span class="kcard-t"><b>${esc(kTitle(k))}</b><small>${esc(T(w.sub))}</small><em>${w.soon?L.soon:T(w.tag)}${RES[CV]&&RES[CV][k]?' · ✓':''}</em></span></button>`}).join('')}</div>`}
  }
  const CORDER=STAMPS.map(x=>x.id);
  const cvRoot=()=>!CVS;let cvDir='';
  function cvNavState(){const root=cvRoot(),i=CORDER.indexOf(CV);cv.querySelector('.kv-head').hidden=root;$('#cv-back').hidden=root;$('#cv-prev').hidden=$('#cv-next').hidden=$('#cv-idx').hidden=true;
    $('#cv-idx').textContent=`${i+1} / ${CORDER.length}`;$('#cv-prev').setAttribute('aria-label',L.kf.prevC);$('#cv-next').setAttribute('aria-label',L.kf.nextC)}
  function stepCountry(d){const i=CORDER.indexOf(CV),j=(i+d+CORDER.length)%CORDER.length;ev('country_step',{from:CV,to:CORDER[j]});cvDir=d>0?'R':'L';openCountry(CORDER[j])}
  $('#cv-prev').onclick=()=>stepCountry(-1);$('#cv-next').onclick=()=>stepCountry(1);
  {let sx=0,sy=0;cv.addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY},{passive:true});
   cv.addEventListener('touchend',e=>{if(!cvRoot())return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>70&&Math.abs(dy)<45)stepCountry(dx<0?1:-1)},{passive:true})}
  function openCountry(id){closeMenus();closeSearch();CV=id;CVS=null;renderCountry();cv.hidden=false;cv.scrollTop=0;nav('/c/'+id.toLowerCase());ev('country_open',{country:id})}
  function closeCountry(){if(cvRoot())return;CVS=CVS==='report'?'jj':null;renderCountry();cv.scrollTop=0}
  cv.addEventListener('click',e=>{const st=e.target.closest('[data-cstep]');if(st){stepCountry(+st.dataset.cstep);return}
    if(e.target.closest('[data-copen]')){ev('country_enter',{country:CV});if(CV==='KOR')openJeomjip();else{CVS='page';renderCountry();cv.scrollTop=0;nav('/c/'+CV.toLowerCase()+'/page')}}});
  function openJeomjip(){if(CV!=='KOR'){CV='KOR';cv.hidden=false}CVS='jj';renderCountry();cv.scrollTop=0;nav('/c/kor/jeomjip');ev('jeomjip_open')}
  $('#cv-back').onclick=back;
  cvOther.addEventListener('click',e=>{const w=e.target.closest('[data-wm]');if(w){ev('kmethod',{country:CV,m:w.dataset.wm});openK(w.dataset.wm);return}const b=e.target.closest('[data-soon]');if(!b)return;const k=b.dataset.soon;ev('soon_click',{country:CV,method:k});toast(L.cvSoonToast(T(WF[k].name)));return;const i=+b.dataset.soon,c=L.kf.cty[CV];
    ev('soon_click',{country:CV,method:i});toast(L.cvSoonToast(c.m[i][0]))});
  const mapv=$('#mapv'),mapcard=$('#mapcard'),mapHint=$('#mapv-hint'),mapZoom=$('#mapzoom');
  function setHint(){const z=mapcard.classList.contains('zoom');mapHint.textContent='';mapZoom.textContent=(z?'－ ':'＋ ')+(z?L.mapZoomOut:L.mapZoomAria)}
  function toggleZoom(){const z=!mapcard.classList.contains('zoom');mapcard.classList.toggle('zoom',z);setHint();
    if(z){mapcard.scrollLeft=(mapcard.scrollWidth-mapcard.clientWidth)*0.55;mapcard.scrollTop=(mapcard.scrollHeight-mapcard.clientHeight)*0.3}}
  mapZoom.onclick=toggleZoom;
  function openMap(){closeMenus();renderMap();mapcard.classList.remove('zoom');setHint();mapv.hidden=false;mapv.scrollTop=0;nav('/map')}
  function closeMap(){mapv.hidden=true;setNav('')}
  $('#mapv-back').onclick=()=>{if(HOSTED&&depth>0)history.back();else closeMap()};
  mapv.addEventListener('click',e=>{const g=e.target.closest('[data-st]');if(g)onStamp(g.dataset.st)});

/*@@KFORT@@*/
/*@@CORE@@*/
/*@@WORLD@@*/

  /* Language switch: KO / JA / ZH / MY. Choice is kept per viewer in localStorage. */
  const LANG_CODE={ko:'KO',ja:'JA',zh:'ZH',en:'EN',my:'MY'};Object.entries(XLANG).forEach(([c,m])=>LANG_CODE[c]=m.code);
  const FONT_CSS={ko:'https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&display=swap',
    ja:'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700;900&family=Noto+Serif+JP:wght@600;800&display=swap',
    zh:'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700;900&family=Noto+Serif+SC:wght@600;800&display=swap',
    th:'https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;700;900&family=Noto+Serif+Thai:wght@600;800&display=swap'},fontOn={};
  const langBtn=$('#lang-btn'),langMenu=$('#lang-menu'),langCur=$('#lang-cur'),appEl=$('.app');
  /* extra languages get menu entries cloned from the existing ones */
  {const tpl=langMenu.querySelector('[data-lang="my"]');if(tpl)Object.entries(XLANG).forEach(([c,m])=>{const b=tpl.cloneNode(true);b.dataset.lang=c;b.lang=c;b.querySelector('span').textContent=m.name;langMenu.appendChild(b)})}
  function loadFont(c){const u=FONT_CSS[c];if(!u||fontOn[c])return;fontOn[c]=1;const l=document.createElement('link');l.rel='stylesheet';l.href=u;document.head.appendChild(l)}
  function setMenu(open){langMenu.hidden=!open;langBtn.setAttribute('aria-expanded',String(open));if(open)(langMenu.querySelector('[aria-checked="true"]')||langMenu.querySelector('button')).focus()}
  function applyLang(c){
    if(!I18N[c])c='en';
    LANG=c;L=I18N[c];
    const root=document.documentElement;root.lang=L.htmlLang;root.dataset.lang=c;appEl.lang=L.htmlLang;
    loadFont(c);
    document.querySelectorAll('[data-i]').forEach(el=>{el.textContent=L[el.dataset.i]});
    document.querySelectorAll('[data-ih]').forEach(el=>{el.innerHTML=L[el.dataset.ih]});
    document.querySelectorAll('[data-ia]').forEach(el=>el.dataset.ia.split(',').forEach(pr=>{const [at,k]=pr.split(':');el.setAttribute(at,L[k])}));
    langCur.textContent=LANG_CODE[c];
    langMenu.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.lang===c)));
    renderShared();setHint();
    if(!mapv.hidden)renderMap();
    renderProg();if(!mmList.hidden)renderCountries();kfApply();forms.forEach(f=>f.relabel());if(!cv.hidden)renderCountry();
    if(!flow.hidden&&step===5&&R.length)renderPage();
    if(!gloss.hidden)openGloss(glossKeys);
    try{localStorage.setItem('fated-lang',c)}catch(e){}
  }
  function pickLang(){
    let c=null;
    try{c=new URLSearchParams(location.search).get('lang')}catch(e){}
    if(!I18N[c]){try{c=localStorage.getItem('fated-lang')}catch(e){c=null}}
    if(!I18N[c]){c=null;const ls=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||''];
      /* first supported browser language; anything else falls back to English */
      for(const l of ls){const lo=String(l).toLowerCase(),k=lo.startsWith('fil')?'tl':lo.slice(0,2);if(I18N[k]){c=k;break}}}
    return I18N[c]?c:'en';
  }
  langBtn.onclick=e=>{e.stopPropagation();setMenu(langMenu.hidden)};
  langMenu.addEventListener('click',e=>{const b=e.target.closest('[data-lang]');if(!b)return;e.stopPropagation();applyLang(b.dataset.lang);setMenu(false);langBtn.focus();ev('lang',{lang:b.dataset.lang})});
  langMenu.addEventListener('keydown',e=>{const bs=[...langMenu.querySelectorAll('button')],i=bs.indexOf(document.activeElement);
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();bs[(i+(e.key==='ArrowDown'?1:bs.length-1))%bs.length].focus()}
    else if(e.key==='Escape'){setMenu(false);langBtn.focus()}});
  document.addEventListener('click',e=>{if(!langMenu.hidden&&!e.target.closest('#lang'))setMenu(false);if(!mainMenu.hidden&&!e.target.closest('#mm'))setMain(false)});

  /* Main menu (hamburger): Home, Today's fortune, Map, Search, Choose a country (expands a list), Glossary */
  const menuBtn=$('#menu-btn'),mainMenu=$('#main-menu'),mmList=$('#mm-countries'),mmCountry=mainMenu.querySelector('[data-mm="country"]');
  function setMain(open){mainMenu.hidden=!open;menuBtn.setAttribute('aria-expanded',String(open));
    if(!open){mmList.hidden=true;mmCountry.setAttribute('aria-expanded','false')}else mainMenu.querySelector('button').focus()}
  function closeMenus(){setMenu(false);setMain(false)}
  function renderCountries(){
    mmList.innerHTML=STAMPS.map(st=>{const done=VISITED.includes(st.id),ms=countryMethods(st.id);
      return `<div class="mmc"><button type="button" role="menuitem" data-cty="${st.id}"><span>${esc((L.kf.cty[st.id]||{}).n||st.id)}</span><span class="tag-s ${done?'done':''}">${done?'✓':''}</span></button>
        <div class="mmm">${ms.map(id=>`<button type="button" role="menuitem" data-mmeth="${id}">${esc(kTitle(id))}</button>`).join('')}</div></div>`}).join('')}
  /* first home card: the visitor's own country when we have it, otherwise Korea (most complete) */
  const FIRSTC={ja:'JPN',zh:'CHN',my:'MMR'},firstCountry=()=>FIRSTC[LANG]||'KOR';
  function goHome(){closeMenus();pv.hidden=sv.hidden=true;if(!kv.hidden)closeK();if(!mapv.hidden)closeMap();if(!flow.hidden)closeFlow();gloss.hidden=true;closeSearch();hardHome();setNav('');openCountry(firstCountry())}
  menuBtn.onclick=e=>{e.stopPropagation();setMenu(false);setMain(mainMenu.hidden)};
  mainMenu.addEventListener('click',e=>{e.stopPropagation();
    const mt=e.target.closest('[data-mmeth]');if(mt){ev('menu_method',{m:mt.dataset.mmeth});openMethod(mt.dataset.mmeth);return}
    const c=e.target.closest('[data-cty]');if(c){const id=c.dataset.cty;closeMenus();if(id==='KOR')setNav('fortune');onStamp(id);return}
    const b=e.target.closest('[data-mm]');if(!b)return;const k=b.dataset.mm;
    if(k==='country'){const open=mmList.hidden;if(open)renderCountries();mmList.hidden=!open;b.setAttribute('aria-expanded',String(open));return}
    closeMenus();
    if(k==='home')goHome();
    else if(k==='fortune'){setNav('fortune');openFlow()}
    else if(k==='map'){ev('map_click');setNav('map');openMap()}
    else if(k==='pass'||k==='set')openTab(k);
    else if(k==='search')openSearch();
    else if(k==='gloss')openGloss(null);
  });
  mainMenu.addEventListener('keydown',e=>{const bs=[...mainMenu.querySelectorAll('button')].filter(b=>b.offsetParent),i=bs.indexOf(document.activeElement);
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();bs[(i+(e.key==='ArrowDown'?1:bs.length-1))%bs.length].focus()}
    else if(e.key==='Escape'){setMain(false);menuBtn.focus()}});

  /* Bottom nav */
  navBtns.forEach(b=>b.onclick=()=>{
    const k=b.dataset.nav;
    if(k==='map'){ev('map_click');pv.hidden=sv.hidden=true;setNav('map');openMap()}
    else openTab(k);
  });
  $('.logo').onclick=goHome;

/*@@AUTH@@*/
  revalStamps();
  applyLang(pickLang());
  cv.classList.add('home');openCountry(firstCountry());
})();
