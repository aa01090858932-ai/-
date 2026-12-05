// Live login against a fake Supabase (tools/fake-supabase.js): the app is served with url/anonKey filled in and the
// hosting marker, so AUTH_CFG.mode is 'live'. Covers email code, Kakao OAuth with PKCE, returning members, sync push/pull,
// birth conflict, consent switches, token refresh, logout, delete, error paths and the under-14 block.
// node live-test.js <app dir> <out dir>
const { launch } = require('./cdp.js'), { start } = require('./fake-supabase.js');
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };
(async () => {
  const [,, dir, out] = process.argv; fs.mkdirSync(out, { recursive: true });
  const APP = 8798, ORIGIN = `http://127.0.0.1:${APP}`;
  const api = await start(8799, { redirects: [ORIGIN + '/index.html', ORIGIN + '/'] }), S = api.S;
  const src = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), CFG = "const AUTH_CFG={url:'',anonKey:'',";
  if (!src.includes(CFG) || !src.includes('<head>')) { console.log('FAIL cannot find AUTH_CFG or <head> to switch the app to live mode'); process.exit(1); }
  const html = src.replace(CFG, `const AUTH_CFG={url:'${api.url}',anonKey:'${api.anonKey}',`).replace('<head>', '<head><meta name="chill-hosted" content="test">');
  // like the hosting: index.html for / and for app paths without an extension
  const srv = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p === '/' || p === '/index.html' || !path.extname(p)) { res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-store' }); return res.end(html); }
    const f = path.join(path.resolve(dir), p);
    if (!f.startsWith(path.resolve(dir)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('nf'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => srv.listen(APP, '127.0.0.1', r));
  const b = await launch({ port: 9368 });
  const E = s => b.eval(s), shot = n => b.shot(path.join(out, `live-${n}.png`));
  const C = sel => E(`(()=>{const x=document.querySelector(${JSON.stringify(sel)});if(!x)return false;x.click();return true})()`);
  const chk = (sel, on = true) => E(`(()=>{const c=document.querySelector(${JSON.stringify(sel)});if(!c)return false;c.checked=${on};c.dispatchEvent(new Event('change',{bubbles:true}));return true})()`);
  const waitFor = async (expr, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const v = await E(expr); if (v) return v } catch (e) {} await b.wait(150) } return false };
  let fails = 0; const ok = (n, c, x = '') => { console.log((c ? 'ok   ' : 'FAIL ') + n + (x ? ' ' + x : '')); if (!c) fails++; };
  const KO = en => { const m = src.match(new RegExp("NM\\('((?:[^'\\\\]|\\\\.)*)','" + en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + "'")); if (!m) throw new Error('no Korean for ' + en); return m[1] };
  const T_LOGINFAIL = KO('Login didn’t complete. Please try again.'), T_SENDFAIL = KO('Couldn’t send. Please try again shortly.'),
    T_DELFAIL = KO('Couldn’t delete. Please try again shortly.'), T_CANCELLED = KO('Sign-up cancelled. You can keep using Fortunaut without logging in.');
  const URL0 = `${ORIGIN}/index.html?lang=ko`;
  const birth = y => ({ name: 'Minji', y, m: 5, d: 15, lunar: false, leap: false, time: '14:30', gender: 'f', place: 'c:sel' });
  const res = (c, id, at) => ({ [c]: { [id]: { at, s: { love: 70 }, kw: ['l0'], ln: null } } });
  const LS = k => E(`(()=>{const v=localStorage.getItem(${JSON.stringify(k)});try{return JSON.parse(v)}catch(e){return v}})()`);
  const toast = () => E(`document.getElementById('toast').textContent`), clearToast = () => E(`document.getElementById('toast').textContent='';1`);
  const authOpen = () => E(`!document.getElementById('auth').hidden`);
  const rowOf = email => { const id = S.ident.get(email); return id ? S.rows.get(id) : null };
  const logSince = n => S.log.slice(n);
  // a "new device": empty storage, optional birth details and readings
  const device = async (y, results) => {
    await b.goto(URL0, 600);
    await E(`localStorage.clear();sessionStorage.clear();localStorage.setItem('fn-intro','1');localStorage.setItem('fn-legal-seen','2026-12-04');
      ${y ? `localStorage.setItem('fn-birth',${JSON.stringify(JSON.stringify(birth(y)))});` : ''}${results ? `localStorage.setItem('fn-results',${JSON.stringify(JSON.stringify(results))});` : ''}1`);
    await b.goto(URL0, 2200);
  };
  const openLoginFromMy = async () => { await C('.nav [data-nav="set"]'); await b.wait(500); await C('#sv-body [data-sau="login"]'); await b.wait(300) };
  const emailLogin = async (email, code = '123456') => {
    await openLoginFromMy(); await C('#auth-body [data-email]'); await b.wait(200);
    await b.type('#au-email', email); await C('#au-send'); await waitFor(`!!document.getElementById('au-code')`, 5000);
    if (code) await b.type('#au-code', code);   // six digits verify by themselves
  };
  const openAccount = async () => { await C('.nav [data-nav="set"]'); await b.wait(400); await C('#sv-body [data-sau="acct"]'); await b.wait(300) };
  const logout = async () => { await openAccount(); await C('#au-logout'); await b.wait(200); await C('#au-out'); return waitFor(`!localStorage.getItem('fn-account')`, 5000) };
  try {
    await b.send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: true });

    // 1. live mode is on and only switched-on providers show
    await device(1995, res('KOR', 'saju', 1000));
    await openLoginFromMy();
    const ls = await E(`(()=>{const a=document.getElementById('auth-body');return {prov:[...a.querySelectorAll('[data-prov]')].map(x=>x.dataset.prov),demo:!!a.querySelector('.au-demo'),email:!!a.querySelector('[data-email]')}})()`);
    ok('live: providers are the switched-on ones (no naver)', JSON.stringify(ls.prov) === '["kakao","apple","google"]', JSON.stringify(ls.prov));
    ok('live: no preview note on the login screen', !ls.demo && ls.email);
    await shot('1-login');

    // 2. email code sign-up
    await C('#auth-body [data-email]'); await b.wait(200);
    let n = S.log.length;
    await b.type('#au-email', 'mina@example.com'); await C('#au-send');
    ok('code screen after sending', await waitFor(`!!document.getElementById('au-code')`, 5000));
    const otpReq = logSince(n).find(r => r.path === '/auth/v1/otp');
    ok('OTP request: email, create_user, apikey', otpReq && otpReq.body.email === 'mina@example.com' && otpReq.body.create_user === true && otpReq.apikey === api.anonKey, JSON.stringify(otpReq && otpReq.body));
    ok('live: no demo code shown', !(await E(`!!document.querySelector('#auth-body .au-demo')`)));
    await E(`document.getElementById('au-code').value='000000';1`); await C('#au-verify');
    ok('wrong code rejected by the server and shown', await waitFor(`!document.getElementById('au-cerr').hidden`, 4000));
    n = S.log.length;
    await b.type('#au-code', '123456');
    ok('right code → sign-up finish screen', await waitFor(`!!document.getElementById('au-start')`, 6000));
    const rowGet = logSince(n).find(r => r.path === '/rest/v1/user_data' && r.m === 'GET');
    ok('member row looked up with the new token', rowGet && /^Bearer at-/.test(rowGet.auth));
    ok('start disabled until required items', await E(`document.getElementById('au-start').disabled`));
    await chk('#auth-body [data-cons="age"]'); await b.wait(100); await chk('#auth-body [data-cons="terms"]'); await b.wait(100);
    await C('#au-start');
    ok('sign-up closes the screen', await waitFor(`document.getElementById('auth').hidden&&!!localStorage.getItem('fn-account')`, 5000));
    let row = rowOf('email:mina@example.com'), acc = await LS('fn-account');
    ok('server row: required consents only, version, readings', row && row.consents.cons.age && row.consents.cons.terms && !row.consents.cons.fortune && !row.consents.cons.mkt && !!row.consents.consVer && row.data['fn-results'] && row.data['fn-results'].KOR.saju, JSON.stringify(row && row.consents.cons));
    ok('no birth details sent without the optional consent', row && !('fn-birth' in row.data) && !('fn-people' in row.data), Object.keys(row ? row.data : {}).join(','));
    ok('account on device: live, email, session stored', acc && acc.mode === 'live' && acc.email === 'mina@example.com' && !!(await LS('fn-session')), JSON.stringify(acc && { mode: acc.mode, email: acc.email }));
    ok('last used = email', (await LS('fn-lastprov')) === 'email');
    await openAccount();
    ok('account screen: no preview note in live mode', !(await E(`!!document.querySelector('#auth-body .au-demo')`)));
    await shot('2-account');

    // 3. a new reading is pushed after the 2.5 s pause
    n = S.log.length;
    await E(`localStorage.setItem('fn-results',JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('fn-results')),{JPN:{omikuji:{at:2000,s:{love:60},kw:['l0'],ln:null}}})));1`);
    await b.wait(800);
    ok('no push before the pause', !logSince(n).some(r => r.m === 'POST' && r.path === '/rest/v1/user_data'));
    await b.wait(2600);
    const put = logSince(n).find(r => r.m === 'POST' && r.path === '/rest/v1/user_data');
    row = rowOf('email:mina@example.com');
    ok('pushed: upsert with merge-duplicates and the member token', put && /merge-duplicates/.test(put.prefer) && /^Bearer at-/.test(put.auth));
    ok('server has the new reading', row && row.data['fn-results'].JPN && row.data['fn-results'].JPN.omikuji);

    // 4. optional consents and nickname reach the server
    await chk('#auth-body [data-acons="fortune"]');
    ok('birth sync on → consent and birth details on the server', await waitFor(`1`) && await (async () => { for (let i = 0; i < 30; i++) { const r = rowOf('email:mina@example.com'); if (r && r.consents.cons.fortune && r.data['fn-birth'] && r.data['fn-birth'].y === 1995) return true; await b.wait(150) } return false })());
    await chk('#auth-body [data-acons="mkt"]');
    ok('marketing on → consent with its date', await (async () => { for (let i = 0; i < 30; i++) { const r = rowOf('email:mina@example.com'); if (r && r.consents.cons.mkt && r.consents.mktAt) return true; await b.wait(150) } return false })());
    await E(`document.getElementById('au-nick').value='별빛';1`); await C('#au-nicksave');
    ok('nickname saved on the server', await (async () => { for (let i = 0; i < 30; i++) { const r = rowOf('email:mina@example.com'); if (r && r.consents.nick === '별빛') return true; await b.wait(150) } return false })());

    // 5. an expired access token is refreshed (and the old refresh token stops working)
    const s0 = await LS('fn-session');
    await E(`(()=>{const s=JSON.parse(localStorage.getItem('fn-session'));s.expires_at=Math.floor(Date.now()/1000)-5;localStorage.setItem('fn-session',JSON.stringify(s))})();1`);
    n = S.log.length; await b.goto(URL0, 2500);
    const ref = logSince(n).find(r => r.path === '/auth/v1/token' && r.q.grant_type === 'refresh_token');
    const s1 = await LS('fn-session');
    ok('token refreshed on load', ref && ref.body.refresh_token === s0.refresh_token && s1 && s1.access_token !== s0.access_token);
    ok('refresh token rotated on the server', !S.refresh.has(s0.refresh_token));
    ok('sync on load used the new token', logSince(n).some(r => r.path === '/rest/v1/user_data' && r.auth === 'Bearer ' + s1.access_token));
    ok('no reload loop when nothing changed', !(await E(`sessionStorage.getItem('fn-sync-reload')`)));

    // 6. logout ends the server session and keeps this device's records
    const tok = (await LS('fn-session')).access_token; n = S.log.length;
    ok('logged out', await logout());
    ok('server logout called with the token', logSince(n).some(r => r.path === '/auth/v1/logout' && r.auth === 'Bearer ' + tok) && !S.access.has(tok));
    ok('session gone, readings kept', !(await LS('fn-session')) && !!(await LS('fn-results')));

    // 7. second device: returning member, different birth date → choose; readings are joined
    await device(1990, res('VNM', 'tuvi', 3000));
    n = S.log.length;
    await emailLogin('mina@example.com');
    ok('returning member with a different birth date sees the chooser', await waitFor(`!!document.querySelector('#auth-body [data-bpick="cloud"]')`, 6000));
    ok('no upload while the member is choosing', !logSince(n).some(r => r.m === 'POST' && r.path === '/rest/v1/user_data'));
    ok('no sign-up screen for a returning member', !(await E(`!!document.getElementById('au-start')`)));
    await shot('3-conflict');
    await C('#auth-body [data-bpick="cloud"]');
    await b.wait(3000);
    const b7 = await LS('fn-birth'), r7 = await LS('fn-results'), a7 = await LS('fn-account');
    ok('account birth date chosen on this device', b7 && b7.y === 1995, JSON.stringify(b7 && b7.y));
    ok('readings joined from both devices', r7 && r7.KOR && r7.KOR.saju && r7.JPN && r7.JPN.omikuji && r7.VNM && r7.VNM.tuvi, Object.keys(r7 || {}).join(','));
    row = rowOf('email:mina@example.com');
    ok('server copy joined too, birth kept', row && row.data['fn-results'].VNM && row.data['fn-birth'].y === 1995);
    ok('nickname and consents restored from the account', a7 && a7.nick === '별빛' && a7.cons.fortune && a7.cons.mkt, JSON.stringify(a7 && a7.cons));
    ok('logged out again', await logout());

    // 8. Kakao: OAuth with PKCE → new member signs up
    await device(1995);
    await openLoginFromMy(); n = S.log.length;
    await C('#auth-body [data-prov="kakao"]');
    ok('back from Kakao → sign-up finish', await waitFor(`!!document.getElementById('au-start')`, 8000));
    const az = logSince(n).find(r => r.path === '/auth/v1/authorize'), tk = logSince(n).find(r => r.path === '/auth/v1/token' && r.q.grant_type === 'pkce');
    // the hosted site uses app paths (/settings, /c/kor), so the return address is the site root; a file URL keeps its name
    ok('authorize: kakao, s256 challenge, back to this site', az && az.q.provider === 'kakao' && az.q.code_challenge_method === 's256' && [ORIGIN + '/', ORIGIN + '/index.html'].includes(az.q.redirect_to), JSON.stringify(az && az.q));
    ok('back on the MY tab where the login started', await E(`!document.getElementById('sv').hidden`));
    ok('code swapped with the verifier (server checked it)', tk && !!tk.body.code_verifier && S.codes.size === 0 && !!(await LS('fn-session')));
    ok('code removed from the address bar', !(await E(`location.search.includes('code=')`)) , await E(`location.href`));
    ok('verifier record removed', !(await LS('fn-pkce')));
    await chk('#auth-body [data-cons="all"]'); await b.wait(150); await C('#au-start');
    ok('Kakao member signed up', await waitFor(`!!localStorage.getItem('fn-account')`, 5000));
    acc = await LS('fn-account'); row = rowOf('kakao:k-1001');
    ok('nickname from Kakao, provider kakao, all consents', acc && acc.nick === '카카오민지' && acc.prov === 'kakao' && acc.cons.fortune && acc.cons.mkt, JSON.stringify(acc && { nick: acc.nick, prov: acc.prov }));
    ok('with the optional consent, birth details are on the server', row && row.data['fn-birth'] && row.data['fn-birth'].y === 1995);

    // 9. returning Kakao member goes straight in; "last used" badge
    ok('logged out', await logout());
    await openLoginFromMy();
    ok('Kakao button shows "last used"', await E(`!!document.querySelector('#auth-body [data-prov="kakao"] .au-last')`));
    n = S.log.length; await C('#auth-body [data-prov="kakao"]');
    ok('returning Kakao member is logged in without the sign-up screen', await waitFor(`!!localStorage.getItem('fn-account')&&document.getElementById('auth').hidden`, 8000) && !(await E(`!!document.getElementById('au-start')`)));
    ok('MY tab shows the member after coming back', await waitFor(`!document.getElementById('sv').hidden&&!!document.querySelector('#sv-body [data-sau="acct"]')`, 3000));

    // 10. delete account: a failure is reported, then it works
    await openAccount(); await C('#au-delgo'); await b.wait(200);
    S.fail.del = 500; await clearToast(); await C('#au-delok');
    ok('delete failure is reported and the account stays', await waitFor(`document.getElementById('toast').textContent===${JSON.stringify(T_DELFAIL)}`, 4000) && !!(await LS('fn-account')));
    const kid = S.ident.get('kakao:k-1001'); n = S.log.length;
    await C('#au-delok');
    ok('account deleted on the server (login and row)', await waitFor(`!localStorage.getItem('fn-account')`, 5000) && !S.users.has(kid) && !S.rows.has(kid));
    const dl = logSince(n).find(r => r.path === '/functions/v1/delete-account');
    ok('delete function called with the member token', dl && /^Bearer at-/.test(dl.auth));
    ok('session removed after delete', !(await LS('fn-session')));

    // 11. provider error and a tampered verifier both end in a clear message
    await device(1995);
    await E(`localStorage.setItem('fn-pkce',JSON.stringify({v:'x',prov:'kakao',at:Date.now()}));1`);
    await b.goto(`${ORIGIN}/index.html?error=access_denied&error_description=denied`, 2200);
    ok('provider error → "login didn’t complete"', (await toast()) === T_LOGINFAIL, await toast());
    ok('error removed from the address bar', !(await E(`location.search.includes('error')`)));
    const ver = 'right-verifier-' + crypto.randomBytes(8).toString('hex'), ch = crypto.createHash('sha256').update(ver).digest('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const loc = await new Promise(r => http.get(`${api.url}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(ORIGIN + '/index.html')}&code_challenge=${ch}&code_challenge_method=s256`, x => { r(x.headers.location); x.resume() }));
    await E(`localStorage.setItem('fn-pkce',JSON.stringify({v:'wrong-verifier',prov:'google',at:Date.now()}));1`);
    await b.goto(loc, 2500);
    ok('wrong verifier refused by the server → message, no session', (await toast()) === T_LOGINFAIL && !(await LS('fn-session')) && !(await LS('fn-account')), await toast());
    await b.goto(`${ORIGIN}/index.html?code=stray`, 2000);
    ok('a stray ?code= without a login in progress is ignored', (await toast()) === '' && !(await LS('fn-session')), await toast());

    // 12. sending the code fails / looking up the member fails
    await b.goto(URL0, 2000);
    S.fail.otp = 429; await clearToast();
    await emailLogin('fail@example.com', '');
    ok('send failure → message, still on the address step', (await toast()) === T_SENDFAIL && (await E(`!!document.getElementById('au-email')`)), await toast());
    await C('#au-send'); await waitFor(`!!document.getElementById('au-code')`, 4000);
    S.fail.row = 500; await clearToast(); await b.type('#au-code', '123456');
    ok('member lookup failure → message, not logged in', await waitFor(`document.getElementById('toast').textContent===${JSON.stringify(T_LOGINFAIL)}`, 5000) && !(await LS('fn-account')));
    await C('#auth-body [data-close]'); await E(`document.getElementById('auth').hidden=true;1`);

    // 13. under 14: sign-up is blocked and cancelling ends the server session
    await device(2016);
    await emailLogin('kid@example.com');
    ok('under-14: finish screen with start and boxes disabled', await waitFor(`!!document.getElementById('au-start')`, 6000) && await E(`document.getElementById('au-start').disabled&&[...document.querySelectorAll('#auth-body [data-cons]')].every(c=>c.disabled)&&!!document.querySelector('#auth-body .au-err')`));
    await shot('4-under14');
    n = S.log.length; await clearToast(); await C('#au-cancel');
    ok('cancel → server logout, no row, message', await waitFor(`document.getElementById('toast').textContent===${JSON.stringify(T_CANCELLED)}`, 4000) && logSince(n).some(r => r.path === '/auth/v1/logout') && !rowOf('email:kid@example.com') && !(await LS('fn-session')));

    // 14. nothing broke in the page; every API call carried the key; nobody read someone else's row
    const ex = b.logs.filter(l => /^EXCEPTION|CORS|blocked by/i.test(l));
    ok('no page errors or CORS blocks', ex.length === 0, JSON.stringify(ex.slice(0, 4)));
    ok('every API call (except the browser redirect) sent the apikey', S.log.filter(r => r.path !== '/auth/v1/authorize').every(r => r.apikey === api.anonKey));
    ok('no unknown API paths', !S.log.some(r => !/^\/(auth\/v1\/(authorize|otp|verify|token|logout)|rest\/v1\/user_data|functions\/v1\/delete-account)$/.test(r.path)), [...new Set(S.log.map(r => r.path))].join(' '));
  } catch (e) { console.log('FAIL exception', e && e.stack || e); fails++; }
  finally { await b.close(); srv.close(); api.close(); }
  console.log(fails ? `--- ${fails} failed` : '--- all ok');
  process.exit(fails ? 1 : 0);
})();
