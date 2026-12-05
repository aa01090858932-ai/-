// A small stand-in for the parts of Supabase that Fortunaut calls, for tests (tools/live-test.js).
// Auth: /authorize (PKCE, redirect allow-list), /token (pkce, refresh_token with rotation), /otp, /verify, /logout.
// PostgREST: user_data select + upsert with row-level security (a member reads and writes only their own row).
// Edge Function: /functions/v1/delete-account.  CORS like the real service, apikey required.
const http = require('http'), crypto = require('crypto');
const b64u = buf => buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const rid = () => b64u(crypto.randomBytes(18));

function start(port, { anonKey = 'test-anon-key', redirects = [], otp = '123456' } = {}) {
  const S = {
    users: new Map(),      // id → user
    ident: new Map(),      // 'kakao:k-1' | 'email:a@b.c' → user id
    rows: new Map(),       // user id → {user_id,data,consents,updated_at}
    access: new Map(),     // access token → {uid, exp, refresh}
    refresh: new Map(),    // refresh token → uid
    otps: new Map(),       // email → code
    codes: new Map(),      // auth code → {uid, challenge}
    log: [],               // every request: {m, path, q, body, auth, apikey}
    fail: {},              // force a status once: {otp:429, row:500, del:500, authorize:'access_denied'}
    idp: {                 // what each provider says about the person
      kakao: { sub: 'k-1001', email: 'kakao.user@example.com', meta: { nickname: '카카오민지' } },
      google: { sub: 'g-2002', email: 'google.user@example.com', meta: { full_name: 'Google User' } },
      apple: { sub: 'a-3003', email: 'apple.user@privaterelay.example', meta: {} }
    },
    ttl: 3600
  };
  const userFor = (prov, sub, email, meta) => {
    const key = prov + ':' + sub; let id = S.ident.get(key);
    if (!id) {
      id = crypto.randomUUID();
      S.users.set(id, { id, aud: 'authenticated', role: 'authenticated', email, app_metadata: { provider: prov, providers: [prov] }, user_metadata: meta || {}, created_at: new Date().toISOString() });
      S.ident.set(key, id);
    }
    return S.users.get(id);
  };
  const session = uid => {
    const at = 'at-' + rid(), rt = 'rt-' + rid(), now = Math.floor(Date.now() / 1000);
    S.access.set(at, { uid, exp: now + S.ttl, refresh: rt }); S.refresh.set(rt, uid);
    return { access_token: at, token_type: 'bearer', expires_in: S.ttl, expires_at: now + S.ttl, refresh_token: rt, user: S.users.get(uid) };
  };
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'apikey, authorization, content-type, prefer, x-client-info', 'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS' };
  const send = (res, status, body, extra = {}) => {
    const h = { ...cors, ...extra }; if (body !== undefined) h['Content-Type'] = 'application/json';
    res.writeHead(status, h); res.end(body === undefined ? '' : JSON.stringify(body));
  };
  const who = req => {
    const m = (req.headers.authorization || '').match(/^Bearer\s+(.+)$/i); if (!m) return { err: 'none' };
    const a = S.access.get(m[1]); if (!a) return { err: 'invalid' };
    if (a.exp < Date.now() / 1000) return { err: 'expired' };
    if (!S.users.has(a.uid)) return { err: 'gone' };
    return { uid: a.uid, token: m[1] };
  };
  const once = k => { const v = S.fail[k]; if (v !== undefined) delete S.fail[k]; return v; };

  const srv = http.createServer((req, res) => {
    let raw = ''; req.on('data', c => raw += c); req.on('end', () => {
      const u = new URL(req.url, 'http://x'), p = u.pathname, q = Object.fromEntries(u.searchParams);
      let body = null; try { body = raw ? JSON.parse(raw) : null } catch (e) { body = raw }
      if (req.method === 'OPTIONS') return send(res, 204);
      S.log.push({ m: req.method, path: p, q, body, auth: req.headers.authorization || '', apikey: req.headers.apikey || '', prefer: req.headers.prefer || '' });
      // the browser itself is sent here, so no apikey header
      if (p === '/auth/v1/authorize') {
        const back = q.redirect_to || '', prov = q.provider;
        if (redirects.length && !redirects.includes(back)) return send(res, 400, { error: 'redirect_to not allowed: ' + back });
        const f = once('authorize');
        if (f) return res.writeHead(302, { Location: back + (back.includes('?') ? '&' : '?') + 'error=' + f + '&error_description=' + encodeURIComponent('The user denied the request') }), res.end();
        const idp = S.idp[prov];
        if (!idp) return send(res, 400, { code: 400, error_code: 'validation_failed', msg: 'Unsupported provider: provider is not enabled' });
        if (!q.code_challenge || String(q.code_challenge_method).toLowerCase() !== 's256') return send(res, 400, { msg: 'PKCE required' });
        const usr = userFor(prov, idp.sub, idp.email, idp.meta), code = rid();
        S.codes.set(code, { uid: usr.id, challenge: q.code_challenge, scopes: q.scopes || '' });
        res.writeHead(302, { Location: back + (back.includes('?') ? '&' : '?') + 'code=' + code }); return res.end();
      }
      if (req.headers.apikey !== anonKey) return send(res, 401, { message: 'No API key found in request' });
      if (p === '/auth/v1/otp' && req.method === 'POST') {
        const f = once('otp'); if (f) return send(res, f, { code: f, error_code: 'over_email_send_rate_limit', msg: 'email rate limit exceeded' });
        if (!body || !body.email) return send(res, 400, { msg: 'email required' });
        S.otps.set(body.email.toLowerCase(), otp); return send(res, 200, {});
      }
      if (p === '/auth/v1/verify' && req.method === 'POST') {
        const em = String(body && body.email || '').toLowerCase();
        if (!body || body.type !== 'email' || S.otps.get(em) !== body.token) return send(res, 403, { code: 403, error_code: 'otp_expired', msg: 'Token has expired or is invalid' });
        S.otps.delete(em); return send(res, 200, session(userFor('email', em, em, {}).id));
      }
      if (p === '/auth/v1/token' && req.method === 'POST') {
        if (q.grant_type === 'pkce') {
          const c = S.codes.get(body && body.auth_code); S.codes.delete(body && body.auth_code);
          if (!c) return send(res, 404, { code: 404, error_code: 'flow_state_not_found', msg: 'invalid flow state, no valid flow state found' });
          if (b64u(crypto.createHash('sha256').update(String(body.code_verifier || '')).digest()) !== c.challenge) return send(res, 403, { code: 403, error_code: 'bad_code_verifier', msg: 'code challenge does not match previously saved code verifier' });
          return send(res, 200, session(c.uid));
        }
        if (q.grant_type === 'refresh_token') {
          const uid = S.refresh.get(body && body.refresh_token);
          if (!uid || !S.users.has(uid)) return send(res, 400, { code: 400, error_code: 'refresh_token_not_found', msg: 'Invalid Refresh Token: Refresh Token Not Found' });
          S.refresh.delete(body.refresh_token); return send(res, 200, session(uid));
        }
        return send(res, 400, { msg: 'unsupported grant_type' });
      }
      if (p === '/auth/v1/logout' && req.method === 'POST') {
        const w = who(req); if (w.err) return send(res, 401, { msg: 'invalid JWT' });
        const a = S.access.get(w.token); S.refresh.delete(a.refresh); S.access.delete(w.token); return send(res, 204);
      }
      if (p === '/rest/v1/user_data') {
        const w = who(req);
        if (w.err === 'expired' || w.err === 'invalid') return send(res, 401, { code: 'PGRST301', message: 'JWT expired' });
        if (req.method === 'GET') {
          const f = once('row'); if (f) return send(res, f, { message: 'server error' });
          const want = (q.user_id || '').replace(/^eq\./, ''), cols = (q.select || '*').split(',');
          const rows = w.uid && w.uid === want && S.rows.has(want) ? [S.rows.get(want)] : []; // RLS: anyone else sees nothing
          return send(res, 200, rows.map(r => cols[0] === '*' ? r : Object.fromEntries(cols.map(c => [c, r[c]]))));
        }
        if (req.method === 'POST') {
          if (!w.uid) return send(res, 401, { message: 'not signed in' });
          if (q.on_conflict !== 'user_id' || !/resolution=merge-duplicates/.test(req.headers.prefer || '')) return send(res, 409, { code: '23505', message: 'duplicate key value violates unique constraint' });
          if (!body || body.user_id !== w.uid) return send(res, 403, { code: '42501', message: 'new row violates row-level security policy for table "user_data"' });
          if (body.data && JSON.stringify(body.data).length >= 512000) return send(res, 400, { code: '23514', message: 'violates check constraint "user_data_size"' });
          const old = S.rows.get(w.uid) || { user_id: w.uid, data: {}, consents: {}, updated_at: null };
          const row = { ...old }; for (const k of ['data', 'consents', 'updated_at']) if (k in body) row[k] = body[k];
          S.rows.set(w.uid, row); return send(res, 201);
        }
      }
      if (p === '/functions/v1/delete-account' && req.method === 'POST') {
        const w = who(req); if (w.err) return send(res, 401, { msg: 'Unauthorized' });
        const f = once('del'); if (f) return send(res, f, { error: 'failed' });
        S.users.delete(w.uid); S.rows.delete(w.uid);
        for (const [k, v] of S.ident) if (v === w.uid) S.ident.delete(k);
        for (const [k, v] of S.access) if (v.uid === w.uid) S.access.delete(k);
        for (const [k, v] of S.refresh) if (v === w.uid) S.refresh.delete(k);
        return send(res, 200, { deleted: true });
      }
      send(res, 404, { message: 'not found: ' + req.method + ' ' + p });
    });
  });
  return new Promise(r => srv.listen(port, '127.0.0.1', () => r({ S, close: () => srv.close(), url: `http://127.0.0.1:${port}`, anonKey })));
}
module.exports = { start };
