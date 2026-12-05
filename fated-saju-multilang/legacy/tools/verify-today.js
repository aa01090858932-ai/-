// Usage: node tools/verify-today.js .   Exercise every today-note / stToday / stPartner branch in all 4 packs with sample data.
const fs=require('fs'),path=require('path'),vm=require('vm');
const dir=process.argv[2];
const KO={'比肩':'비견','劫財':'겁재','食神':'식신','傷官':'상관','偏財':'편재','正財':'정재','偏官':'편관','正官':'정관','偏印':'편인','正印':'정인'};
const ctx={I18N:{},ELH:'木火土金水',SAJU:{KO},kw:t=>t,
  jo:(w,a,b)=>{const s=String(w),c=s.charCodeAt(s.length-1);return c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28?a:b}};
vm.createContext(ctx);
for(const l of ['my','ko','ja','zh','en'])vm.runInContext(fs.readFileSync(path.join(dir,'src','i18n-'+l+'.js'),'utf8'),ctx);
const bad=t=>/undefined|NaN|\[object|null/.test(t);let fails=0;
for(const l of ['my','ko','ja','zh','en']){
  const L=ctx.I18N[l];ctx.L=L;ctx.E=i=>L.el[i];ctx.EF=i=>L.elF(i);ctx.ok=b=>b?L.yes:L.no;
  vm.runInContext('',ctx);
  const nc={tz:'丑',tzK:'축',dz:'子',dzK:'자'};
  const notes=Object.keys(L.todayNote).map(k=>L.todayNote[k](nc));
  const out=[];
  for(const god of Object.keys(L.tgToday))for(const [clash,high,gi,lucky] of [[true,false,true,['01:00-03:00']],[false,true,false,[]],[false,false,false,['a','b']]])
    out.push(L.stToday({god,gj:'甲子',gjk:'갑자',G:L.tgToday[god],notes,y:god.length%5,gi:2,elIsGi:gi,luckyH:lucky,clash,high}));
  for(let y=0;y<5;y++)out.push(L.stPartner({ds:'甲',dsi:y*2,me:y,yong:y,gh:'己',ghK:'기',goodZ:['丑','辰','申'],hapZ:1,samZ:[4,8],clashZ:6}));
  out.push(L.sharedT('A'),L.sharedBanner('A'),L.shareText('A'),L.todayOf('A'),L.preparing(L.stampCap.CHN));
  const b=out.filter(bad);fails+=b.length;
  console.log(l,b.length?b[0].slice(0,200):`OK (${out.length} renders, ${Object.keys(L.tgToday).length} day types, ${notes.length} notes)`);
  if(l==='ko')console.log('  sample:',L.todayNote.hap(nc),'|',L.todayNote.clash({tz:'午',tzK:'오',dz:'子',dzK:'자'}));
}
process.exitCode=fails?1:0;
