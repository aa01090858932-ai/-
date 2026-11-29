// Usage (from the project folder): node tools/verify.js .   checks script syntax and that the KO/JA/ZH packs have the same keys as the Burmese pack
const fs=require('fs'),path=require('path'),vm=require('vm');
const dir=process.argv[2];
const html=fs.readFileSync(path.join(dir,'saju-multilang.html'),'utf8');
// 1) syntax of every inline script
const scripts=[...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
scripts.forEach((s,i)=>{try{new vm.Script(s,{filename:'inline'+i})}catch(e){console.log('SYNTAX ERROR in inline script',i,e.message);process.exitCode=1}});
console.log('inline scripts checked:',scripts.length);
// 2) key parity of language packs
const ctx={I18N:{},ELH:'木火土金水',kw:t=>t,console};
vm.createContext(ctx);
for(const l of ['my','ko','ja','zh','en'])vm.runInContext(fs.readFileSync(path.join(dir,'src','i18n-'+l+'.js'),'utf8'),ctx);
const base=ctx.I18N.my,shape=v=>Array.isArray(v)?'array:'+v.length:typeof v;
const optional=new Set(['elRow','lvh']);
for(const l of ['ko','ja','zh','en']){
  const p=ctx.I18N[l],issues=[];
  for(const k of Object.keys(base)){
    if(!(k in p)){if(!optional.has(k))issues.push('missing '+k);continue}
    if(shape(base[k])!==shape(p[k]))issues.push(`shape ${k}: ${shape(base[k])} vs ${shape(p[k])}`);
    if(base[k]&&typeof base[k]==='object'&&!Array.isArray(base[k]))
      for(const kk of Object.keys(base[k])){
        if(!(kk in p[k]))issues.push(`missing ${k}.${kk}`);
        else if(shape(base[k][kk])!==shape(p[k][kk]))issues.push(`shape ${k}.${kk}`);
      }
  }
  for(const k of Object.keys(p))if(!(k in base)&&!optional.has(k))issues.push('extra '+k);
  if(p.lvh&&p.lvh.length!==7)issues.push('lvh length');
  // Korean fortune pages (kf): full-depth key and shape check, plus array lengths
  (function deep(b,q,path){for(const k of Object.keys(b)){const pp=path+'.'+k;
    if(!(k in q)){issues.push('missing '+pp);continue}
    if(shape(b[k])!==shape(q[k]))issues.push(`shape ${pp}: ${shape(b[k])} vs ${shape(q[k])}`);
    else if(b[k]&&typeof b[k]==='object')deep(b[k],q[k],pp)}
    for(const k of Object.keys(q))if(!(k in b))issues.push('extra '+path+'.'+k)})(base.kf,p.kf||{},'kf');
  // gloss key order should match (glossary "view all" order)
  if(Object.keys(p.gloss).join()!==Object.keys(base.gloss).join())issues.push('gloss key order differs');
  console.log(l, issues.length?issues:'OK');
}
