// Runs the app's search functions in a sandboxed vm with a fake DOM, to list results per query.
// usage: node search-harness.js <index.html> <queries.json> [lang]
const fs = require('fs'), vm = require('vm');
const [, , file, qfile, lang = 'ko'] = process.argv;
const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
// script body: lines 1135..5106 (1-based), inject export before the last line "})();"
let start = lines.findIndex(l => l.trim() === '<script>') + 1;
let end = lines.findIndex((l, i) => i > start && l.trim() === '</script>');
const body = lines.slice(start, end);
// find last "})();" line
let last = body.length - 1; while (body[last].trim() !== '})();') last--;
body.splice(last, 0, 'globalThis.__T={runSearch,detectCountry,searchIndex,renderSearch,applyLang,suggestions,hubHTML,snorm,getL:()=>L,kTitle,NAT,WF,results};');
const code = body.join('\n');

function fake(name = 'fake') {
  const store = { dataset: {}, style: {}, classList: { add() {}, remove() {}, toggle() {}, contains() { return false } } };
  const fn = function () { return fake(name + '()') };
  return new Proxy(fn, {
    get(t, p) {
      if (p in store) return store[p];
      if (p === Symbol.toPrimitive) return () => '';
      if (p === Symbol.iterator) return function* () {};
      if (p === 'length') return 0;
      if (p === 'then') return undefined;
      if (['querySelectorAll', 'getElementsByTagName', 'getElementsByClassName'].includes(p)) return () => [];
      if (p === 'closest') return () => null;
      if (p === 'getAttribute') return () => null;
      if (p === 'hidden') return true;
      if (p === 'value' || p === 'textContent' || p === 'innerHTML' || p === 'innerText') return '';
      if (p === 'offsetParent') return null;
      if (typeof p === 'symbol') return undefined;
      return fake(name + '.' + String(p));
    },
    set(t, p, v) { store[p] = v; return true },
    apply() { return fake(name + '()') },
    construct() { return fake('new ' + name) },
    has() { return true },
  });
}
const els = {};
const document = {
  querySelector: s => els[s] || (els[s] = fake('el:' + s)),
  querySelectorAll: () => [],
  getElementById: s => els['#' + s] || (els['#' + s] = fake('el:#' + s)),
  createElement: () => fake('el:new'),
  addEventListener() {}, removeEventListener() {},
  documentElement: fake('el:html'), head: fake('el:head'), body: fake('el:body'),
  visibilityState: 'visible', cookie: '', referrer: '',
};
const ls = new Map([['fated-lang', lang]]);
const ctx = {
  document, console,
  localStorage: { getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k) },
  sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  location: { search: '', pathname: '/', hostname: 'x', href: 'https://x/', origin: 'https://x', hash: '' },
  navigator: { languages: ['ko-KR'], language: 'ko-KR', userAgent: 'node', share: undefined, clipboard: fake('clip') },
  history: { pushState() {}, replaceState() {}, back() {}, go() {}, state: null },
  addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
  setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0,
  fetch: () => new Promise(() => {}), Lunar: fake('Lunar'), Solar: fake('Solar'), LunarYear: fake('LunarYear'),
  IntersectionObserver: function () { return { observe() {}, disconnect() {} } }, ResizeObserver: function () { return { observe() {}, disconnect() {} } },
  getComputedStyle: () => fake('cs'), scrollTo() {}, innerWidth: 375, innerHeight: 812, devicePixelRatio: 2,
  URLSearchParams, URL, Intl, Date, Math, JSON, Promise, Map, Set, Array, Object, String, Number, RegExp, Symbol, Error,
};
ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
vm.createContext(ctx);
try { vm.runInContext(code, ctx, { filename: 'app.js' }) } catch (e) { console.error('RUNTIME', e && e.stack ? e.stack.split('\n').slice(0, 4).join('\n') : e); }
const T = ctx.__T;
if (!T) { console.error('no export'); process.exit(1) }
const queries = JSON.parse(fs.readFileSync(qfile, 'utf8'));
const strip = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
for (const raw of queries) {
  let out;
  try {
    const has = raw.trim().length > 0;
    if (!has) { out = { q: raw, empty: 'no-render (home shown)' } }
    else {
      const r = T.runSearch(raw), cd = T.detectCountry(raw);
      let list = r.list; if (cd) list = list.filter(x => x.e.c !== cd.c);
      T.renderSearch(raw); const html = T.results.innerHTML;
      const marks = (html.match(/<mark>[^<]*<\/mark>/g) || []).slice(0, 4).join(',');
      const did = /class="sr-did"/.test(html);
      const hubT = (html.match(/class="sr-hub-t"[^>]*>([^<]*)</) || [])[1];
      out = { q: raw, hub: cd ? cd.c + (hubT ? ':' + hubT : '') : '', n: list.length, exact: r.anyExact || !!cd, did,
        top: list.slice(0, 4).map(x => `${x.e.title}${x.e.soon ? '(soon)' : ''}[${x.e.c}]${Math.round(x.sc)}`).join(' | '), marks };
    }
  } catch (e) { out = { q: raw, err: String(e && e.message) } }
  console.log(JSON.stringify(out));
}
