// MY tab, login (demo), sign-up finish, account management, delete, saved people, backup, device wipe, menu, passport share.
// node my-test.js <app dir> <out dir> [lang] [WxH]
const { serve, launch } = require('./cdp.js');
const path = require('path'), fs = require('fs');
(async () => {
  const [,, dir, out, lang = 'ko', sz = '375x812'] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const [w, h] = sz.split('x').map(Number);
  const srv = await serve(dir, 8794), b = await launch({ port: 9363 });
  const E = s => b.eval(s), shot = n => b.shot(path.join(out, `my-${lang}-${w}-${n}.png`));
  const C = sel => E(`(()=>{const x=document.querySelector(${JSON.stringify(sel)});if(!x)return false;x.click();return true})()`);
  let fails = 0; const ok = (n, c, x = '') => { console.log((c ? 'ok   ' : 'FAIL ') + n + (x ? ' ' + x : '')); if (!c) fails++; };
  const birth = y => JSON.stringify({ name: 'Minji', y, m: 5, d: 15, lunar: false, leap: false, time: '14:30', gender: 'f', place: 'c:sel' });
  const url = `http://127.0.0.1:8794/index.html?lang=${lang}`;
  const fresh = async (y = 1995) => { await b.goto(url, 500); await E(`localStorage.clear();localStorage.setItem('fn-intro','1');localStorage.setItem('fn-legal-seen','2026-12-04');${y ? `localStorage.setItem('fn-birth',${JSON.stringify(birth(y))});` : ''}1`); await b.goto(url, 2200); };
  const authStep = () => E(`(()=>{const a=document.getElementById('auth');return a.hidden?'':document.getElementById('auth-t').textContent})()`);
  try {
    await b.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 768 });
    await fresh();
    // 1. MY tab as guest
    await C('.nav [data-nav="set"]'); await b.wait(600);
    const my = await E(`(()=>{const s=document.getElementById('sv-body');return {tab:document.querySelector('.nav [data-nav="set"] span').textContent,guest:!!s.querySelector('.my-prof [data-sau="login"]'),birth:(s.querySelector('.my-birth p')||{}).textContent||'',secs:[...s.querySelectorAll('.cv-sec')].map(x=>x.textContent.trim()),exp:!!s.querySelector('[data-sexp]'),imp:!!s.querySelector('[data-simp]'),wipe:!!s.querySelector('[data-swipe]'),share:s.querySelectorAll('[data-sshare],[data-shopen]').length,faq:!!s.querySelector('[data-sfaq]'),lang:!!s.querySelector('[data-slangsel]')}})()`);
    ok('MY tab label renamed', lang !== 'ko' || my.tab === '마이', my.tab);
    ok('profile card: guest with login button', my.guest);
    ok('birth details shown in the card', /1995/.test(my.birth), my.birth);
    ok('5 sections: display, share, people, data, help', my.secs.length === 5, JSON.stringify(my.secs));
    ok('backup + restore + wipe on every build', my.exp && my.imp && my.wipe);
    ok('one share row in MY', my.share === 1, String(my.share));
    ok('FAQ and language present', my.faq && my.lang);
    await shot('1-my-guest');
    // 2. login screen
    await C('#sv-body [data-sau="login"]'); await b.wait(400);
    const ls = await E(`(()=>{const a=document.getElementById('auth-body');return {prov:[...a.querySelectorAll('[data-prov]')].map(x=>x.dataset.prov),email:!!a.querySelector('[data-email]'),guest:!!a.querySelector('.au-guest[data-close]'),cons:a.querySelectorAll('[data-cons]').length,demo:!!a.querySelector('.au-demo'),ben:a.querySelectorAll('.au-ben li').length,h:[...a.querySelectorAll('[data-prov]')].map(x=>Math.round(x.getBoundingClientRect().height)),kakao:(a.querySelector('[data-prov="kakao"] span')||{}).textContent||''}})()`);
    if (lang === 'ko') ok('ko providers: kakao, naver, apple, google', JSON.stringify(ls.prov) === '["kakao","naver","apple","google"]', JSON.stringify(ls.prov));
    if (lang === 'ja') ok('ja providers: line, apple, google', JSON.stringify(ls.prov) === '["line","apple","google"]', JSON.stringify(ls.prov));
    if (lang === 'en') ok('en providers: google, apple', JSON.stringify(ls.prov) === '["google","apple"]', JSON.stringify(ls.prov));
    if (lang === 'ko') ok('Kakao label per brand rule', ls.kakao === '카카오 로그인', ls.kakao);
    ok('all provider buttons the same height', new Set(ls.h).size === 1, JSON.stringify(ls.h));
    ok('no consent boxes before sign-in; email, guest, demo note, 3 benefits', ls.cons === 0 && ls.email && ls.guest && ls.demo && ls.ben === 3);
    await shot('2-login');
    // 3. provider → sign-up finish
    await C(`#auth-body [data-prov="${ls.prov[0]}"]`); await b.wait(400);
    const fin = await E(`(()=>{const a=document.getElementById('auth-body');return {boxes:[...a.querySelectorAll('[data-cons]')].map(x=>x.dataset.cons),dis:a.querySelector('#au-start').disabled,priv:!!a.querySelector('.au-note [data-doc="policy"]')}})()`);
    ok('finish screen: all/age/terms/fortune/mkt, start disabled, privacy as notice', JSON.stringify(fin.boxes) === '["all","age","terms","fortune","mkt"]' && fin.dis && fin.priv, JSON.stringify(fin));
    await shot('3-finish');
    await E(`(()=>{const c=document.querySelector('#auth-body [data-cons="age"]');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))})();1`); await b.wait(100);
    await E(`(()=>{const c=document.querySelector('#auth-body [data-cons="terms"]');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))})();1`); await b.wait(100);
    ok('required items enable start', await E(`!document.querySelector('#au-start').disabled`));
    await C('#au-start'); await b.wait(500);
    const acc = await E(`JSON.parse(localStorage.getItem('fn-account')||'null')`);
    ok('account saved with consents (fortune/mkt off)', acc && acc.cons.age && acc.cons.terms && !acc.cons.fortune && !acc.cons.mkt && acc.mode === 'demo', JSON.stringify(acc && acc.cons));
    ok('last provider remembered', await E(`localStorage.getItem('fn-lastprov')`) === ls.prov[0]);
    ok('MY now shows member', await E(`!!document.querySelector('#sv-body [data-sau="acct"]')`));
    await shot('4-my-member');
    // 4. account management
    await C('#sv-body [data-sau="acct"]'); await b.wait(400);
    const am = await E(`(()=>{const a=document.getElementById('auth-body');return {nick:!!a.querySelector('#au-nick'),sw:a.querySelectorAll('[data-acons]').length,out:!!a.querySelector('#au-logout'),del:!!a.querySelector('#au-delgo')}})()`);
    ok('account screen: nickname, 2 optional switches, logout, delete', am.nick && am.sw === 2 && am.out && am.del, JSON.stringify(am));
    await shot('5-account');
    await E(`(()=>{const c=document.querySelector('#auth-body [data-acons="mkt"]');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))})();1`); await b.wait(200);
    ok('marketing switch records time', await E(`(()=>{const a=JSON.parse(localStorage.getItem('fn-account'));return a.cons.mkt&&!!a.mktAt})()`));
    await E(`document.getElementById('au-nick').value='별빛';1`); await C('#au-nicksave'); await b.wait(200);
    ok('nickname saved', await E(`JSON.parse(localStorage.getItem('fn-account')).nick`) === '별빛');
    await C('#au-delgo'); await b.wait(300);
    ok('delete screen explains 3 points + device option', await E(`document.querySelectorAll('#auth-body .au-list li').length===3&&!!document.getElementById('au-delwipe')`));
    await shot('6-delete');
    await C('#au-delok'); await b.wait(500);
    ok('account deleted, device data kept', await E(`!localStorage.getItem('fn-account')&&!!localStorage.getItem('fn-birth')`));
    // 5. email code flow
    await b.goto(url, 1800); await C('.nav [data-nav="set"]'); await b.wait(400); await C('#sv-body [data-sau="login"]'); await b.wait(300);
    ok('last-used tag on the provider', await E(`!!document.querySelector('#auth-body [data-prov="${ls.prov[0]}"] .au-last')`));
    await C('#auth-body [data-email]'); await b.wait(300);
    await E(`document.getElementById('au-email').value='bad';1`); await C('#au-send'); await b.wait(200);
    ok('bad email shows error', await E(`!document.getElementById('au-eerr').hidden`));
    await E(`document.getElementById('au-email').value='minji@example.com';1`); await C('#au-send'); await b.wait(400);
    const code = await E(`((document.querySelector('#auth-body .au-demo')||{}).textContent||'').replace(/\\D/g,'')`);
    ok('code screen with demo code and resend timer', code.length === 6 && await E(`document.getElementById('au-resend').disabled`), code);
    await shot('7-code');
    await E(`(()=>{const c=document.getElementById('au-code');c.value='000000';c.dispatchEvent(new Event('input',{bubbles:true}))})();1`); await b.wait(300);
    if (code !== '000000') ok('wrong code shows error', await E(`!document.getElementById('au-cerr').hidden`));
    await E(`(()=>{const c=document.getElementById('au-code');c.value='${code}';c.dispatchEvent(new Event('input',{bubbles:true}))})();1`); await b.wait(400);
    ok('right code (auto on 6 digits) → finish screen', await E(`!!document.getElementById('au-start')`));
    await C('#au-cancel'); await b.wait(300);
    ok('cancel sign-up leaves no account', await E(`!localStorage.getItem('fn-account')&&document.getElementById('auth').hidden`));
    // 6. under 14
    await fresh(2016); await C('.nav [data-nav="set"]'); await b.wait(400); await C('#sv-body [data-sau="login"]'); await b.wait(300); await C(`#auth-body [data-prov]`); await b.wait(300);
    ok('under-14 birth date blocks sign-up', await E(`document.getElementById('au-start').disabled&&document.querySelector('#auth-body [data-cons="age"]').disabled&&!!document.querySelector('#auth-body .au-err')`));
    await C('#au-cancel'); await b.wait(200);
    // 7. saved people + compatibility pick
    await fresh(); await C('.nav [data-nav="set"]'); await b.wait(400);
    await C('#sv-body [data-padd]'); await b.wait(300);
    await C('#au-psave'); await b.wait(100);
    ok('person form validates name/date', await E(`!document.getElementById('au-nerr').hidden&&!document.getElementById('au-derr').hidden`));
    await E(`document.getElementById('au-pn').value='엄마';const d=document.getElementById('au-date');d.value='19680302';d.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('au-notime').click();document.querySelector('#auth-body [data-ag="f"]').click();1`); await b.wait(100);
    ok('date auto-formats', await E(`document.getElementById('au-date').value`) === '1968.03.02');
    await C('#au-psave'); await b.wait(400);
    const pl = await E(`[...document.querySelectorAll('#sv-body [data-pedit]')].map(x=>x.textContent)`);
    ok('person listed in MY', pl.length === 1 && /1968\.03\.02/.test(pl[0]), JSON.stringify(pl));
    await shot('8-people');
    await E(`document.querySelector('#sv [data-tclose]').click();1`); await b.wait(300);
    await E(`(window.__om=1, document.querySelector('[data-mm="fortune"]'))&&1`);
    const gung = await E(`(async()=>{const t=[...document.querySelectorAll('button,a')].find(x=>x.dataset&&x.dataset.mmeth==='gung');return !!t})()`);
    // open the compatibility method through the menu's country list
    await C('#menu-btn'); await b.wait(200); await C('[data-mm="country"]'); await b.wait(200); await C('[data-mmeth="gung"]'); await b.wait(900); await E(`(()=>{const c=[...document.querySelectorAll('#kv .cta')].find(x=>x.offsetParent);if(c)c.click()})();1`); await b.wait(700);
    const chips = await E(`[...document.querySelectorAll('[data-gpick]')].map(x=>x.textContent)`);
    ok('compatibility form offers saved people', chips.length === 1 && chips[0] === '엄마', JSON.stringify(chips));
    if (chips.length) { await C('[data-gpick]'); await b.wait(200);
      ok('picking fills the form', await E(`document.getElementById('k-pdate').value==='1968.03.02'&&document.getElementById('k-pnotime').checked&&document.getElementById('k-pkeep').disabled`)); }
    await shot('9-gung-pick');
    // 8. backup (copy view here: no download in this preview) and restore
    await b.goto(url, 1800); await C('.nav [data-nav="set"]'); await b.wait(400); await C('#sv-body [data-sexp]'); await b.wait(300);
    const bk = await E(`(()=>{const t=document.getElementById('au-bk');return t?t.value:''})()`);
    ok('backup text shown, no session or account keys', /"service":"Fortunaut"/.test(bk) && /fn-people/.test(bk) && !/fn-session|fn-account/.test(bk));
    await shot('10-backup');
    await E(`localStorage.removeItem('fn-people');1`);
    await E(`document.getElementById('auth').hidden=true;1`); await C('#sv-body [data-simp]'); await b.wait(300);
    await E(`document.getElementById('au-paste').value=${JSON.stringify(bk)};1`); await C('#au-pastego'); await b.wait(1800);
    ok('restore from pasted text brings people back', await E(`JSON.parse(localStorage.getItem('fn-people')||'[]').length`) === 1);
    // 9. device wipe
    await C('.nav [data-nav="set"]'); await b.wait(400); await C('#sv-body [data-swipe]'); await b.wait(200); await C('.fn-cf [data-cf="1"]'); await b.wait(1800);
    const left = await E(`Object.keys(localStorage).filter(k=>/^(fn-|fated-)/.test(k)).sort()`);
    ok('wipe removes records (today\'s visit may be re-added on load)', !left.includes('fn-birth') && !left.includes('fn-people') && !left.includes('fn-results') && left.every(k => ['fn-prefs', 'fated-lang', 'fn-intro', 'fn-legal-seen', 'fn-visits', 'fn-stamped', 'fn-nolimit' /* set again by tools/cdp.js on every load */].includes(k)) && await E(`(localStorage.getItem('fn-stamped')||'{}')==='{}'&&JSON.parse(localStorage.getItem('fn-visits')||'[]').length<=1`), JSON.stringify(left));
    // 10. menu
    await fresh(); await C('#menu-btn'); await b.wait(300);
    const mm = await E(`(()=>{const m=document.getElementById('main-menu');return {items:[...m.querySelectorAll('[data-mm]')].filter(x=>x.offsetParent).map(x=>x.dataset.mm),acct:m.querySelector('.mm-acct-t b').textContent}})()`);
    ok('menu: account, saju, countries, help, terms, policy (glossary lives in search)', JSON.stringify(mm.items) === '["acct","fortune","country","help","terms","policy"]', JSON.stringify(mm.items));
    await shot('11-menu');
    await C('[data-mm="help"]'); await b.wait(300);
    ok('help opens FAQ (6 questions)', await E(`document.querySelectorAll('#auth-body .au-faq details').length`) === 6);
    await E(`document.getElementById('auth-back').click();1`); await b.wait(200);
    await C('#menu-btn'); await b.wait(200); await C('[data-mm="acct"]'); await b.wait(300);
    ok('menu account line (guest) opens login', !!(await E(`document.querySelector('#auth-body [data-prov]')`)));
    await E(`document.getElementById('auth-back').click();1`); await b.wait(200);
    // 11. passport: login nudge (sharing lives in the MY tab)
    await E(`localStorage.setItem('fn-results',JSON.stringify({KOR:{saju:{at:Date.now(),s:{love:70},kw:['l0'],ln:null}}}));1`); await b.goto(url, 1800);
    await C('.nav [data-nav="pass"]'); await b.wait(500);
    ok('passport has a login suggestion and no share buttons', await E(`!!document.querySelector('#pv-body [data-plogin]')&&!document.querySelector('#pv-body [data-shopen],#pv-body [data-sshare]')`));
    await shot('12-passport');
    const errs = b.logs.filter(l => /EXCEPTION|Error/.test(l));
    ok('no page errors', errs.length === 0, JSON.stringify(errs.slice(0, 3)));
  } catch (e) { console.log('ERR ' + (e && e.stack || e)); fails++; }
  finally { await b.close(); srv.close(); }
  console.log(fails ? `--- ${fails} failed` : '--- all ok'); process.exit(fails ? 1 : 0);
})();
