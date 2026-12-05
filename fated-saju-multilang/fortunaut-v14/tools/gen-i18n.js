// Runtime support for full translations of the extra languages. node gen-i18n.js <app dir> <out.json>
const fs = require('fs'), path = require('path');
const [,, dir, out] = process.argv;
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const P = [];
const add = (id, find, replace) => P.push({ id, find, replace });
// global registry for per-language dictionaries (loaded by i18n/x-<lang>.js)
add('I-glob', "let L=null,LANG='en';", "let L=null,LANG='en';\n/* translations of the app's own sentences for the extra languages: XT[lang][hash of the English text] = text; XTP[lang] = [[English pattern with {0}…, translation], …] */\nconst XT={},XTP={};\nconst xh=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(36)};");
// T(): native text first, then the language's dictionary, then English
add('I-T', "const T=o=>o==null?'':typeof o==='string'?o:(o[LANG]||o.en||o.ko||'');",
  "const xtrRe={};\n  function xtr(en){if(!en||LANG==='en')return en;const d=XT[LANG];if(!d)return en;const v=d[xh(en)];if(v)return v;const ps=XTP[LANG];if(ps){const rs=xtrRe[LANG]||(xtrRe[LANG]=ps.map(([p,t])=>[new RegExp('^'+p.replace(/[.*+?^${}()|[\\]\\\\]/g,'\\\\$&').replace(/\\\\\\{(\\d+)\\\\\\}/g,'([\\\\s\\\\S]*?)')+'$'),t]));for(const [re,t] of rs){const m=en.match(re);if(m)return t.replace(/\\{(\\d+)\\}/g,(_,i)=>m[+i+1]===undefined?'':m[+i+1])}}return en}\n  const T=o=>o==null?'':typeof o==='string'?o:(o[LANG]||xtr(o.en)||o.ko||'');");
// pipe tables (zodiac/almanac words): English column goes through the dictionary
add('I-zx', "t=LANG==='ko'?a[0]:LANG==='ja'?a[2]:a[1];return t===x", "t=LANG==='ko'?a[0]:LANG==='ja'?a[2]:xtr(a[1]);return t===x");
add('I-hl', "return trWrap(w,LANG==='ko'?a[0]:LANG==='ja'?a[2]:a[1])};", "return trWrap(w,LANG==='ko'?a[0]:LANG==='ja'?a[2]:xtr(a[1]))};");
// a full pack (i18n/<lang>.js with full:true) is kept; only its menu name is registered
add('I-xpack', "function xPack(code,meta,top,kf,ax,cty){", "function xPack(code,meta,top,kf,ax,cty){if(I18N[code]&&I18N[code].full){XLANG[code]=meta;return}");
add('I-xui', "if(I18N[lg]){I18N[lg].cardTitle=arr[0];", "if(I18N[lg]&&!I18N[lg].full){I18N[lg].cardTitle=arr[0];");
// "partial" tag only for languages that are still partial
add('I-tag1', "b.querySelector('span').innerHTML=esc(m.name)+'<small class=\"lpart\" data-i=\"partialT\"></small>';", "b.querySelector('span').innerHTML=esc(m.name)+(I18N[c]&&I18N[c].partial?'<small class=\"lpart\" data-i=\"partialT\"></small>':'');");
add('I-tag2', "${XLANG[c]?`<small class=\"lpart\">${esc(L.partialT||'partial')}</small>`:''}", "${I18N[c]&&I18N[c].partial?`<small class=\"lpart\">${esc(L.partialT||'partial')}</small>`:''}");
// load full packs and dictionaries that exist (script tags after the five main packs)
const langs = ['ru', 'fr', 'de', 'es', 'it', 'pt', 'th', 'vi', 'id', 'ms', 'tl'].filter(l => fs.existsSync(path.join(dir, 'i18n', l + '.js')) || fs.existsSync(path.join(dir, 'i18n', 'x-' + l + '.js')));
if (langs.length) add('I-tags', '<script src="i18n/en.js"></script>', '<script src="i18n/en.js"></script>\n' + langs.flatMap(l => [fs.existsSync(path.join(dir, 'i18n', l + '.js')) ? `<script src="i18n/${l}.js"></script>` : '', fs.existsSync(path.join(dir, 'i18n', 'x-' + l + '.js')) ? `<script src="i18n/x-${l}.js"></script>` : ''].filter(Boolean)).join('\n'));
fs.writeFileSync(out, JSON.stringify(P, null, 1));
console.log('wrote', P.length, 'patches; packs for:', langs.join(',') || '(none yet)');
