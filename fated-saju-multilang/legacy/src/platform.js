  /* ===== Platform layer: one codebase for the website, the installed web app (PWA) and the store apps (Capacitor) =====
     Everything that differs by platform goes through these helpers, so packaging the app later changes nothing else. */
  const CAP=window.Capacitor||null;
  const PLATFORM=CAP&&CAP.isNativePlatform&&CAP.isNativePlatform()?(CAP.getPlatform?CAP.getPlatform():'app'):'web';
  const IS_APP=PLATFORM!=='web';
  const IS_STANDALONE=IS_APP||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
  document.documentElement.classList.toggle('is-app',IS_APP);document.documentElement.classList.toggle('is-standalone',!!IS_STANDALONE);
  const capPlugin=n=>CAP&&CAP.Plugins&&CAP.Plugins[n]||null;
  /* share sheet in apps and installed web apps; returns false when the caller should fall back to copying */
  async function nativeShare(text,url){try{const sh=capPlugin('Share');if(IS_APP&&sh){await sh.share({title:'Fortunaut',text,url:url||undefined});return true}
      if(IS_STANDALONE&&navigator.share){await navigator.share({title:'Fortunaut',text,url:url||undefined});return true}}catch(e){if(e&&e.name==='AbortError')return true}return false}
  function openExternal(url){const br=capPlugin('Browser');if(IS_APP&&br){br.open({url});return}window.open(url,'_blank','noopener')}
  /* "add to home screen": Android/desktop Chrome give a prompt event; iOS needs Share → Add to Home Screen */
  let INSTALL_EVT=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();INSTALL_EVT=e});
  const IS_IOS=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.MSStream;
  /* in-page confirmation (native confirm() is blocked in embedded viewers and looks out of place in apps) */
  function askConfirm(msg,danger){return new Promise(res=>{const L2={ko:['확인','취소'],en:['OK','Cancel'],ja:['OK','キャンセル'],zh:['确定','取消'],my:['အိုကေ','မလုပ်တော့']}[typeof LANG!=='undefined'?LANG:'en']||['OK','Cancel'];
    const w=document.createElement('div');w.className='fn-cf';w.setAttribute('role','alertdialog');w.setAttribute('aria-modal','true');
    w.innerHTML=`<div class="fn-cf-box"><p></p><div class="fn-cf-b"><button type="button" data-cf="0">${L2[1]}</button><button type="button" data-cf="1" class="${danger?'dg':''}">${L2[0]}</button></div></div>`;
    w.querySelector('p').textContent=msg;document.body.appendChild(w);w.querySelector('[data-cf="1"]').focus();
    const done=v=>{w.remove();res(v)};w.addEventListener('click',e=>{const b=e.target.closest('[data-cf]');if(b)done(b.dataset.cf==='1');else if(e.target===w)done(false)});
    w.addEventListener('keydown',e=>{if(e.key==='Escape')done(false)})})}
