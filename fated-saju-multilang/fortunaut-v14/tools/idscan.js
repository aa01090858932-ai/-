// Approximate scan of identifiers used in code context (not inside string text) for a JS source slice.
// node idscan.js <file> <fromLine> <toLine>   -> prints identifiers that are not property names (not after '.')
const fs = require('fs');
function scan(src) {
  const ids = new Map();
  let i = 0, n = src.length;
  const stack = []; // template nesting: each entry = brace depth when ${ opened
  let depth = 0, prevSig = '';
  const isIdStart = c => /[A-Za-z_$À-￿]/.test(c), isId = c => /[\w$À-￿]/.test(c);
  function readString(q) { i++; while (i < n && src[i] !== q) { if (src[i] === '\\') i++; i++; } i++; }
  function readTemplate() { // at '`' or after '}' closing ${
    i++;
    while (i < n) {
      const c = src[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '`') { i++; return; }
      if (c === '$' && src[i + 1] === '{') { i += 2; stack.push(depth); depth++; return 'expr'; }
      i++;
    }
  }
  while (i < n) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2); i = i < 0 ? n : i + 2; continue; }
    if (c === '"' || c === "'") { readString(c); prevSig = 'str'; continue; }
    if (c === '`') { const r = readTemplate(); prevSig = r === 'expr' ? '{' : 'str'; continue; }
    if (c === '/' && /[(,=:\[!&|?{};+\-*%<>~^]$|^$|return$|typeof$/.test(prevSig)) { // regex literal
      i++; let cls = false; while (i < n) { const d = src[i]; if (d === '\\') { i += 2; continue; } if (d === '[') cls = true; else if (d === ']') cls = false; else if (d === '/' && !cls) break; i++; }
      i++; while (i < n && /[a-z]/.test(src[i])) i++; prevSig = 'rx'; continue;
    }
    if (c === '{') { depth++; prevSig = '{'; i++; continue; }
    if (c === '}') {
      depth--;
      if (stack.length && stack[stack.length - 1] === depth) { // this '}' closes a ${ … }: resume the template text
        stack.pop(); const r = readTemplate(); prevSig = r === 'expr' ? '{' : 'str'; continue; }
      prevSig = '}'; i++; continue;
    }
    if (isIdStart(c)) {
      let j = i; while (j < n && isId(src[j])) j++;
      const w = src.slice(i, j);
      let k = i - 1; while (k >= 0 && /\s/.test(src[k])) k--;
      const afterDot = src[k] === '.' && src[k - 1] !== '.';
      let m = j; while (m < n && /\s/.test(src[m])) m++;
      const keyLike = src[m] === ':' && (src[k] === '{' || src[k] === ',');
      if (!afterDot && !keyLike) ids.set(w, (ids.get(w) || 0) + 1);
      prevSig = w; i = j; continue;
    }
    if (!/\s/.test(c)) prevSig = c;
    i++;
  }
  return ids;
}
module.exports = scan;
if (require.main === module) {
  const [,, file, from, to] = process.argv;
  const lines = fs.readFileSync(file, 'utf8').split('\n').slice(+from - 1, +to);
  const ids = scan(lines.join('\n'));
  console.log([...ids.keys()].sort().join(' '));
}
