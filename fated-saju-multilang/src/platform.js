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
