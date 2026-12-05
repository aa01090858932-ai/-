// Dark-theme colours for search result cards (the white country hub keeps its own colours).
const fs = require('fs');
const rules = [
  ['.results article.sr .sr-t,.results article.sr .sr-links button', 'color:#9dbbff'],
  ['.results article.sr .sr-s', 'color:#d6d1de'],
  ['.results article.sr .sr-s mark', 'background:#5c4a12;color:#fff3cf'],
  ['.results article.sr .sr-u,.results article.sr .sr-t small', 'color:#a9a4b5'],
  ['.results article.sr .sr-c', 'color:#7fcf9b'],
  ['.results article.sr', 'border-bottom-color:#2c2935'],
  ['.results .sr-n', 'color:#a9a4b5']
];
const wrap = pre => rules.map(([s, d]) => s.split(',').map(x => pre + ' ' + x.trim()).join(',') + '{' + d + '}').join('');
const css = '/* search results in the dark theme */\n@media (prefers-color-scheme: dark){' + wrap(':root:not([data-theme="light"])') + '}\n' + wrap(':root[data-theme="dark"]') + '\n';
const anchor = '#q::-webkit-search-cancel-button{-webkit-appearance:none;appearance:none;display:none}\n';
fs.writeFileSync(process.argv[2], JSON.stringify([{ id: 'D-dark', find: anchor, replace: anchor + css }], null, 1));
console.log('ok');
