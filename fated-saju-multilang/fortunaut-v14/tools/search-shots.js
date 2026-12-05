// Screenshots of the search screen. node search-shots.js <app dir> <out dir> <lang> <dark|light> <query...>
const { serve, launch } = require('./cdp.js');
const path = require('path'), fs = require('fs');
(async () => {
  const [,, dir, out, lang, theme, ...queries] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const srv = await serve(dir, 8775);
  const b = await launch({ port: 9342, dark: theme === 'dark' });
  try {
    await b.goto(`http://127.0.0.1:8775/index.html?lang=${lang}`, 3000);
    await b.eval(`localStorage.setItem('fn-recent',JSON.stringify(['재물운','tarot']));document.querySelector('#open-search').click();1`); await b.wait(400);
    await b.shot(path.join(out, `search-${lang}-${theme}-empty.png`));
    for (const v of queries) {
      await b.eval(`(()=>{const q=document.querySelector('#q');q.value=${JSON.stringify(v)};q.dispatchEvent(new Event('input',{bubbles:true}));q.blur()})()`); await b.wait(400);
      await b.shot(path.join(out, `search-${lang}-${theme}-${Buffer.from(v).toString('hex').slice(0, 12)}.png`));
    }
    await b.eval(`document.querySelector('#search-back').click();document.querySelector('#menu-btn').click();1`); await b.wait(300);
    await b.shot(path.join(out, `menu-${lang}-${theme}.png`));
    console.log('ok', b.logs.filter(l => !/favicon/.test(l)).join('\n'));
  } finally { await b.close(); srv.close(); }
})();
