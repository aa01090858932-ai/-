  async function shareImage(kind){let data=null;
    try{if(kind==='today'&&BIRTH){const t=todayOf(),G=L.tgToday[t.god]||[];
        data={k:`${T(FX.title)} · ${new Date(t.y,t.m-1,t.d).toLocaleDateString(L.htmlLang||'en',{month:'long',day:'numeric'})}`,big:gj(t.T.s,t.T.z),sub:`${T(FX.dayOf).replace('{g}',LANG==='ko'?SAJU.KO[t.god]:t.god)} · ${L.kf.luck[t.tier]}`,line:G[0]||'',
          doL:G[2]?`${T(FX.doT)} · ${G[2]}`:'',lucky:`${T(FX.lucky)} · ${L.elColor[t.a.yong]} · ${L.elDir[t.a.yong]}`,extraT:T(FX.asia),extra:asiaRows().map(r=>`${r.c} · ${r.t}`),stamp:'KOR'}}
      else if(kind==='saju'&&R[0]){const it=R[0],o=sajuOut(it.p,it.r,it.a),f=catFocus(it,o);
        data={k:T(FX.sajuOf).replace('{c}',f.cat).replace('運運','運').replace('运运','运'),line:f.head,axes:AX.map((k,i)=>o.s[k]==null?null:[L.kf.ax[i],o.s[k]]).filter(Boolean),tags:o.kw.map(k=>'#'+(L.kf.kw[k]||k)),stamp:'KOR'}}}catch(e){data=null}
    if(!data){toast(L.toastCopyFail);return}
    try{if(document.fonts&&document.fonts.ready)await document.fonts.ready}catch(e){}
    const W=1080,c=document.createElement('canvas');c.width=W;c.height=1350;const x=c.getContext('2d'),fam=getComputedStyle(document.documentElement).getPropertyValue('--font').trim()||'sans-serif';
    const st=STAMPS.find(s=>s.id===data.stamp),[sImg,logo]=await Promise.all([st&&st.img?loadImg(st.img):null,loadImg('logo-full.webp')]);
    /* one layout, run twice: first to measure the height, then to draw on a canvas of that height (at least square) */
    const paint=(H,draw)=>{let y=170;
      const text=(s,font,color,maxW,lh)=>{if(!s)return;x.font=font;const ls=wrapText(x,s,maxW);if(draw){x.fillStyle=color;ls.forEach((l,i)=>x.fillText(l,120,y+i*lh))}y+=ls.length*lh};
      if(draw){x.fillStyle='#f7f1e3';x.fillRect(0,0,W,H);x.strokeStyle='#5a1d1d';x.lineWidth=10;x.strokeRect(40,40,W-80,H-80);x.lineWidth=3;x.strokeRect(62,62,W-124,H-124);
        if(sImg){x.save();x.globalAlpha=.92;x.translate(W-240,240);x.rotate(-.12);x.drawImage(sImg,-140,-140,280,280);x.restore()}}
      text(data.k,`800 40px ${fam}`,'#9a7034',600,54);                       /* beside the stamp */
      if(data.big){y+=140;if(draw){x.fillStyle='#5a1d1d';x.font=`900 160px "Noto Serif KR",serif`;x.fillText(data.big,112,y)}y+=86}
      text(data.sub,`800 46px ${fam}`,'#1d1b22',600,60);
      y=Math.max(y+36,430);                                                    /* below the stamp */
      text(data.line,`900 60px ${fam}`,'#1d2b4f',840,80);y+=26;
      text(data.doL,`600 40px ${fam}`,'#3d3844',840,56);if(data.doL)y+=12;
      text(data.lucky,`600 38px ${fam}`,'#6b6575',840,52);if(data.lucky)y+=24;
      if(data.axes){y+=20;x.font=`700 40px ${fam}`;for(const [lab,v] of data.axes){if(draw){x.fillStyle='#3d3844';x.fillText(lab,120,y);x.fillStyle='#eee7da';x.fillRect(330,y-30,520,24);x.fillStyle='#f0b429';x.fillRect(330,y-30,520*v/100,24);x.fillStyle='#1d2b4f';x.fillText(String(v),880,y)}y+=76}y+=10}
      text(data.tags&&data.tags.join('  '),`800 42px ${fam}`,'#5a1d1d',840,58);
      if(data.extra&&data.extra.length){y+=24;text(data.extraT,`800 36px ${fam}`,'#9a7034',840,52);for(const e of data.extra.slice(0,4)){x.font=`600 38px ${fam}`;const ls=wrapText(x,e,840);text(ls[0]+(ls.length>1?'…':''),`600 38px ${fam}`,'#3d3844',860,56)}}
      if(draw&&logo){const lh=70,lw=logo.width*lh/logo.height;x.drawImage(logo,(W-lw)/2,H-170,lw,lh)}
      return y};
    const H=Math.max(1080,Math.ceil(paint(1350,false)+230));c.height=H;paint(H,true);
    const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob){toast(L.toastCopyFail);return}
    const file=new File([blob],'fortunaut.png',{type:'image/png'});ev('share_image',{kind});
    try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Fortunaut'});return}}catch(e){if(e&&e.name==='AbortError')return}
    const url=URL.createObjectURL(blob),box=document.createElement('div');box.className='shimg';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
    box.innerHTML=`<div class="shimg-in"><img src="${url}" alt="${esc(data.k)}"><p>${esc(T(FX.hint))}</p><div class="shimg-b"><a class="sbtn main" href="${url}" download="fortunaut.png">${esc(T(FX.save))}</a><button type="button" class="sbtn" data-shclose>${esc(T(FX.close))}</button></div></div>`;
    const shut=()=>{box.remove();URL.revokeObjectURL(url)};box.addEventListener('click',e=>{if(e.target===box||e.target.closest('[data-shclose]'))shut()});document.body.appendChild(box)}
