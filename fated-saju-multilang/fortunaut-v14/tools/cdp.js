// Headless browser driver for the tests, plus a static file server.
// Uses Playwright's Chromium and talks to the page over a DevTools (CDP) session, so the tests keep using
// api.send('Emulation...'), api.eval(...), api.shot(...) exactly as before.
// Browser choice:  CDP_BROWSER=msedge  → Playwright with installed Edge (Windows)
//                  CDP_EXECUTABLE=<path> → Playwright with that Chromium/Chrome/Edge binary
//                  no Playwright installed → falls back to the old headless-Edge launcher (Windows only)
const { spawn } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };

function serve(root, port) {
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const f = path.join(path.resolve(root), u === '/' ? 'index.html' : u);
    if (!f.startsWith(path.resolve(root)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('nf'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(port, '127.0.0.1', () => r(srv)));
}

let PW = null;
try { PW = require('playwright'); } catch (e) {}

/* Connect the same event handling and helpers to any CDP-like { send, on } session. */
async function wire(sess, { width, height, dark }, close) {
  const logs = [];
  sess.on('Runtime.exceptionThrown', p => { const d = p.exceptionDetails; logs.push('EXCEPTION ' + (d.exception && d.exception.description || d.text) + ' @' + (d.url || '') + ':' + d.lineNumber); });
  sess.on('Runtime.consoleAPICalled', p => { if (/error|warn/.test(p.type)) logs.push(p.type.toUpperCase() + ' ' + p.args.map(a => a.value || a.description || '').join(' ')); });
  sess.on('Log.entryAdded', p => { if (p.entry.level === 'error') logs.push('LOG ' + p.entry.text + ' ' + (p.entry.url || '')); });
  const send = (method, params = {}) => sess.send(method, params);
  await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: width < 600 });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }] });
  const api = {
    logs, send,
    async goto(url, waitMs = 2500) { await send('Page.navigate', { url }); await new Promise(r => setTimeout(r, waitMs)); },
    async eval(expr) { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error('eval: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text)); return r.result.value; },
    async shot(file, clip) { const r = await send('Page.captureScreenshot', Object.assign({ format: 'png' }, clip ? { clip: Object.assign({ scale: 1 }, clip) } : {})); fs.writeFileSync(file, Buffer.from(r.data, 'base64')); return file; },
    async click(sel) { return api.eval(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return 'missing:'+${JSON.stringify(sel)};e.click();return 'ok'})()`); },
    async type(sel, text) { return api.eval(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return 'missing';e.focus();e.value=${JSON.stringify(text)};e.dispatchEvent(new Event('input',{bubbles:true}));return 'ok'})()`); },
    /* home carousel: flip until the card for this country (KOR, CHN, …) is shown; the start country depends on the language */
    async goC(code) { for (let k = 0; k < 12; k++) { if (await api.eval(`(document.querySelector('[data-copen]')||{}).dataset?.copen||''`) === code) return 'ok'; await api.click('[data-cstep="1"]'); await new Promise(r => setTimeout(r, 300)); } throw new Error('country not found: ' + code); },
    wait: ms => new Promise(r => setTimeout(r, ms)),
    close
  };
  return api;
}

/* port is kept for compatibility (the old launcher used it for remote debugging); Playwright does not need it. */
async function launch({ port = 9333, width = 375, height = 812, dark = false, profile } = {}) {
  const opts = { width, height, dark };
  if (PW) {
    const lo = { headless: true, args: ['--hide-scrollbars'] };
    if (process.env.CDP_EXECUTABLE) lo.executablePath = process.env.CDP_EXECUTABLE;
    else if (process.env.CDP_BROWSER) lo.channel = process.env.CDP_BROWSER;
    const browser = await PW.chromium.launch(lo);
    const context = await browser.newContext({ viewport: null });
    /* tests open many fortunes in a row: lift the daily free limit (fn-nolimit) unless QUOTA_TEST=1 */
    if (!process.env.QUOTA_TEST) await context.addInitScript(() => { try { localStorage.setItem('fn-nolimit', '1'); } catch (e) {} });
    const page = await context.newPage();
    const sess = await context.newCDPSession(page);
    return wire(sess, opts, async () => { try { await browser.close(); } catch (e) {} });
  }
  /* fallback: old headless-Edge launcher over the DevTools WebSocket (Node 22+ global WebSocket) */
  const prof = profile || path.join(__dirname, '.edge-cdp-' + port);
  const proc = spawn(EDGE, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  let targets;
  for (let k = 0; k < 50; k++) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.some(t => t.type === 'page')) break; } catch (e) {}
    await new Promise(r => setTimeout(r, 200));
  }
  const page = targets.find(t => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r, { once: true }));
  let id = 0; const pending = new Map(), handlers = {};
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); }
    else if (m.method && handlers[m.method]) handlers[m.method].forEach(f => f(m.params));
  });
  const sess = {
    send: (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); }),
    on: (method, f) => { (handlers[method] = handlers[method] || []).push(f); }
  };
  return wire(sess, opts, async () => { try { await sess.send('Browser.close'); } catch (e) {} try { proc.kill(); } catch (e) {} });
}
module.exports = { serve, launch };
