// Oldest JavaScript version the app parses as (needs: npm i acorn). Target: ES2018 (Chrome 64 / Safari 12).  node tools/es-syntax-test.js fortunaut
const fs=require('fs'),acorn=require('acorn'),path=require('path');
const dir=process.argv[2];const h=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const srcs=[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m,i)=>['inline'+i,m[1]]);
for(const f of fs.readdirSync(path.join(dir,'i18n')))srcs.push([f,fs.readFileSync(path.join(dir,'i18n',f),'utf8')]);
for(const v of [2017,2018,2019,2020]){let bad=[];for(const [n,s] of srcs){try{acorn.parse(s,{ecmaVersion:v})}catch(e){bad.push(n+'@'+e.loc.line+':'+e.loc.column)}}console.log('ES'+v,bad.length?bad.slice(0,6).join(' '):'all parse')}
