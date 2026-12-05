// Exercise search and menus. node search-test.js <app dir> <lang> [dark]
const { serve, launch } = require('./cdp.js');
(async () => {
  const [,, dir, lang, dark] = process.argv;
  const srv = await serve(dir, 8774);
  const b = await launch({ port: 9339, dark: dark === 'dark' });
  const S = expr => b.eval(expr);
  const state = () => S(`(()=>{const r=document.querySelector('#results');const t=s=>[...r.querySelectorAll(s)].map(x=>x.textContent.trim().replace(/\\s+/g,' ').slice(0,40));
    return {go:t('.sr-go .sr-chip'),hub:!!r.querySelector('.sr-hub')&&(r.querySelector('.sr-hub .sr-u')||{}).textContent,term:t('.sr-term .sr-t'),n:t('.sr-n'),top:t('article.sr:not(.sr-term) .sr-t').slice(0,3),did:!!r.querySelector('.sr-did'),more:!!r.querySelector('[data-srmore]'),start:!!r.querySelector('.sr-start'),x:!document.querySelector('#close-search').hidden}})()`);
  try {
    await b.goto(`http://127.0.0.1:8774/index.html?lang=${lang}`, 1200);
    await S(`localStorage.setItem('fn-skipcheck','1');localStorage.removeItem('fn-recent');1`);
    await b.goto(`http://127.0.0.1:8774/index.html?lang=${lang}`, 3000);
    console.log('nav tabs:', await S(`[...document.querySelectorAll('.nav button')].map(x=>x.dataset.nav+(x.getAttribute('aria-current')?'*':'')).join(' ')`));
    console.log('lang order:', await S(`[...document.querySelectorAll('#lang-menu [data-lang]')].slice(0,6).map(x=>x.dataset.lang).join(' ')`));
    console.log('menu:', await S(`[...document.querySelectorAll('#main-menu > button')].map(x=>x.dataset.mm+':'+x.textContent.trim()).join(' | ')`));
    // outside tap closes the menu without opening the card underneath
    await S(`document.querySelector('#menu-btn').click();1`); await b.wait(200);
    await S(`document.querySelector('#cv-hero .ccard, #cv-hero button, #card').click();1`); await b.wait(400);
    console.log('outside tap:', await S(`({menuOpen:!document.querySelector('#main-menu').hidden,kv:!document.querySelector('#kv').hidden,flow:!document.querySelector('#flow').hidden,cvState:document.querySelector('#cv-t').textContent})`));
    // search
    await S(`document.querySelector('#open-search').click();1`); await b.wait(300);
    console.log('empty box:', JSON.stringify(await state()));
    const qs = ['!!!', '?', '오늘의 운세', '연애', '사랑', 'love', '재물운', '직장', '조선 점집', '도화살', '윤달', '신강', '귀인', '세는나이', '타로 뜻', '궁합 보기', '궁합보기', '타이밍', '인도네시아', '韓国', '日本', '中国占い', 'ㅅㅈ', 'ㄱㅎ', '1995.05.15', '19950515', '사주', 'how saju works', '화투', '도장', '설정', '용어', 'tarot meaning', 'omikuji', '자미두수', 'zi wei', '<b>x</b>', '운세', 'x'.repeat(60)];
    for (const v of qs) {
      await S(`(()=>{const q=document.querySelector('#q');q.value=${JSON.stringify(v)};q.dispatchEvent(new Event('input',{bubbles:true}))})()`); await b.wait(120);
      console.log(JSON.stringify(v.slice(0, 20)).padEnd(22), JSON.stringify(await state()));
    }
    // more
    await S(`(()=>{const q=document.querySelector('#q');q.value='운세';q.dispatchEvent(new Event('input',{bubbles:true}))})()`); await b.wait(150);
    const before = await S(`document.querySelectorAll('article.sr').length`);
    await S(`(()=>{const m=document.querySelector('[data-srmore]');if(m)m.click()})()`); await b.wait(150);
    console.log('more:', before, '->', await S(`document.querySelectorAll('article.sr').length`));
    // open a result, come back with the back button
    await S(`(()=>{const q=document.querySelector('#q');q.value='tarot';q.dispatchEvent(new Event('input',{bubbles:true}))})()`); await b.wait(150);
    await S(`document.querySelector('[data-sropen]').click();1`); await b.wait(700);
    const kvOpen = await S(`!document.querySelector('#kv').hidden`);
    for (let i = 0; i < 4; i++) { if (await S(`document.querySelector('#kv').hidden`)) break; await S(`document.querySelector('#kv-back').click();1`); await b.wait(300); }
    console.log('back to search:', { kvOpen, bar: await S(`!document.querySelector('#bar-search').hidden`), q: await S(`document.querySelector('#q').value`), results: await S(`document.querySelectorAll('article.sr').length`) });
    // shortcut to a topic, then back
    await S(`(()=>{const q=document.querySelector('#q');q.value='재물운';q.dispatchEvent(new Event('input',{bubbles:true}))})()`); await b.wait(150);
    await S(`(()=>{const g=document.querySelector('[data-go^="cat:"]');if(g)g.click()})()`); await b.wait(600);
    console.log('topic shortcut:', await S(`({flow:!document.querySelector('#flow').hidden,step:document.querySelector('#flow').dataset.step})`));
    for (let i = 0; i < 4; i++) { if (await S(`document.querySelector('#flow').hidden`)) break; await S(`document.querySelector('#back').click();1`); await b.wait(300); }
    console.log('after back:', { bar: await S(`!document.querySelector('#bar-search').hidden`), q: await S(`document.querySelector('#q').value`) });
    // glossary term card
    await S(`(()=>{const q=document.querySelector('#q');q.value='도화살';q.dispatchEvent(new Event('input',{bubbles:true}))})()`); await b.wait(150);
    await S(`(()=>{const t=document.querySelector('[data-gterm]');if(t)t.click()})()`); await b.wait(300);
    console.log('term opens glossary:', await S(`({open:!document.querySelector('#gloss').hidden,h:(document.querySelector('#gloss-list h3')||{}).textContent})`));
    await S(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));1`); await b.wait(150);
    console.log('esc closes glossary:', await S(`document.querySelector('#gloss').hidden`));
    await S(`(()=>{const x=document.querySelector('#close-search');x.click()})()`); await b.wait(150);
    console.log('clear button:', JSON.stringify({ q: await S(`document.querySelector('#q').value`), st: await state() }));
    console.log('recent:', await S(`localStorage.getItem('fn-recent')`));
    await S(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));1`); await b.wait(200);
    console.log('esc closes search:', await S(`document.querySelector('#bar-search').hidden`), '| home tab active:', await S(`(document.querySelector('.nav [aria-current]')||{dataset:{}}).dataset.nav`));
    b.logs.filter(l => !/favicon/.test(l)).forEach(l => console.log('!', l.slice(0, 300)));
  } finally { await b.close(); srv.close(); }
})();
