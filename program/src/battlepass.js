// Finner nivået i Battle Pass i teksten fra lesbilde.js. Ikke koblet til appen ennå.
// Hvert spill har sine egne regler, og bare engelsk er dekket. Mangler én av tekstene som hører til siden, blir svaret null. Det gjettes aldri.
// Svaret er {spill, nivaa, maks, poeng, avPoeng, uke, avUke, igjenMin}. Det som ikke sto der, er null. Annen tekst i bildet, som UID, er aldri med.
const tall=t=>+t.replace(/[,.\s]/g,''),brok=(L,re)=>{for(const x of L){const m=re.exec(x.t);if(m)return[tall(m[1]),tall(m[2]),x]}return null};
const TALL='(\\d{1,3}(?:[,.]\\d{3})+|\\d+)',alene=x=>/^\d{1,2}$/.test(x.t)?+x.t:null,midt=x=>x.y+x.h/2;
// «12 day(s) 5 hr(s)», «12d 5h» og «Ends in 3 Days»
function igjen(L,re){
  const x=L.find(x=>re.test(x.t));if(!x)return null;
  const les=t=>{let sum=0,fant=false;for(const[,n,e]of t.matchAll(/(\d{1,3})\s*(d|h|m)(?:ays?|ours?|rs?|ins?|inutes?)?(?:\(s\))?(?![a-z])/gi)){sum+=+n*{d:1440,h:60,m:1}[e.toLowerCase()];fant=true}return fant?sum:null};
  const her=les(x.t.replace(re,' '));if(her!==null)return her;
  const ved=L.filter(y=>y!==x&&Math.abs(midt(y)-midt(x))<x.h*.7&&y.x>=x.x+x.b*.8).sort((a,b)=>a.x-b.x)[0];return ved?les(ved.t):null;
}
const SPILL={
  'Genshin Impact':{maks:50,finn(L){
    // Linjen må starte med «BP Level» og slutte etter tallet, for siden Story har teksten «reaching BP Level 30».
    const nivaa=/^BP\s*Level\s*[:.]?\s*(\d{1,2})?\s*(?:BEP.*)?$/i,x=L.filter(x=>nivaa.test(x.t)),p=brok(L,RegExp('\\bBEP\\s*[:.]?\\s*'+TALL+'\\s*/\\s*(1[,.]?000)\\b','i'));if(x.length!==1||!p)return null;
    let n=nivaa.exec(x[0].t)[1];
    if(n===undefined){const T=L.filter(y=>alene(y)!==null&&Math.abs(midt(y)-midt(x[0]))<x[0].h*.7&&y.x>=x[0].x+x[0].b*.8&&y.x<x[0].x+x[0].b+x[0].h*5);if(T.length!==1)return null;n=T[0].t}
    return{nivaa:+n,p,u:brok(L,RegExp('\\bWeekly\\b.*?'+TALL+'\\s*/\\s*'+TALL,'i')),igjenMin:igjen(L,/^.*(?:Time\s*Remaining|Ends\s*in)\s*:?/i)}}},
  'Honkai: Star Rail':{maks:70,finn(L){
    const e=L.filter(x=>/\bEnds\s*in\b/i.test(x.t)),p=brok(L,RegExp('(?:^|[^\\d,.])'+TALL+'\\s*/\\s*(800)(?!\\d)')),uke=L.find(x=>/Weekly\s*EXP\s*Limit/i.test(x.t));if(e.length!==1||!p||!uke)return null;
    // Nivået er det største tallet som står alene til venstre for «Ends in». Tallene i belønningsraden er mindre.
    const T=L.filter(x=>alene(x)!==null&&x.x+x.b<=e[0].x+e[0].h&&x.y<e[0].y+e[0].h*1.5&&x.y+x.h>e[0].y-e[0].h*1.5).sort((a,b)=>b.h-a.h);if(!T.length||T[1]&&T[1].h>T[0].h*.8)return null;
    const s=RegExp(TALL+'\\s*/\\s*'+TALL),ved=L.filter(x=>x!==p[2]&&s.test(x.t)&&Math.abs(midt(x)-midt(uke))<uke.h*.8&&x.x>=uke.x);
    return{nivaa:alene(T[0]),p,u:brok(ved,s),igjenMin:igjen(L,/^.*\bEnds\s*in\s*:?/i)}}}
};
function battlepass(linjer){
  const svar=[],L=(linjer||[]).filter(x=>x&&typeof x.t==='string'&&[x.x,x.y,x.b,x.h].every(Number.isFinite)).map(x=>({...x,t:x.t.trim()}));
  for(const[spill,S]of Object.entries(SPILL)){const f=S.finn(L);if(!f||f.nivaa>S.maks||f.p[0]>f.p[1])continue;svar.push({spill,nivaa:f.nivaa,maks:S.maks,poeng:f.p[0],avPoeng:f.p[1],uke:f.u?.[0]??null,avUke:f.u?.[1]??null,igjenMin:f.igjenMin})}
  return svar.length===1?svar[0]:null;
}
// Hva MAYA skal gjøre med et svar, når det fra før er {nivaa, maks, slutt}. maks er skrevet inn for hånd, og slutt er tidspunktet passet tar slutt.
// «foreslaa»: nivået har gått opp. «nytt»: et nytt pass har begynt. «spor»: nivået er lavere enn sist eller over maks, så det må sees over. «likt»: ingenting å endre.
function vurder(svar,før,nå){
  if(!svar)return null;const slutt=svar.igjenMin===null?null:nå+svar.igjenMin*6e4;
  if(før?.maks&&svar.nivaa>før.maks)return{hva:'spor',nivaa:svar.nivaa,slutt};
  if(!Number.isFinite(før?.nivaa))return{hva:'foreslaa',nivaa:svar.nivaa,slutt};
  const nytt=før.slutt&&(nå>=før.slutt||slutt!==null&&slutt-før.slutt>7*864e5);
  return{hva:nytt?'nytt':svar.nivaa<før.nivaa?'spor':svar.nivaa===før.nivaa?'likt':'foreslaa',nivaa:svar.nivaa,slutt};
}
module.exports={battlepass,vurder};
