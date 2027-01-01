// Les det som faktisk ville blitt gjenopprettet fra vernefilen.
process.env.TZ='Europe/Oslo';
const a=require('node:assert/strict'),les=n=>require('node:fs').readFileSync(__dirname+'/'+n+'.js','utf8'),s=les('kopisjekk');
const D='2026-12-30',E='2026-12-31',F='2027-01-01',dag=m=>({a:{A:m},ly:[0,120,50],hs:{0:1}});
const lag=(k,n,m)=>{const t=+new Date(k+'T12:00:00');return {days:{[k]:dag(m)},apps:{[n]:{c:'Spill'}},sess:[{s:t,e:t+60000,m:1,n,mu:[0,1]}],lytt:[[n,'Artist',90]],sanger:[[n,'Artist',90]]}};
async function vern(gammel,ny){
 const f={v:JSON.stringify(gammel),g:JSON.stringify(ny)};
 const desk={fs:{readFile:async n=>f[n],writeFile:async(n,t)=>{f[n]=t},copyFile:async(n,m)=>{f[m]=f[n]},rename:async(n,m)=>{f[m]=f[n]}}};
 const k=new Function('desk',`const DIR='',KOPIER=['v'],FILE='g',tolk=JSON.parse,helFil=()=>true,p2=n=>String(n).padStart(2,'0');
 ${require('./testhjelp.js').setning(les('start'),'const dayAt=')}
 ${s.slice(s.indexOf('function ksMer'),s.indexOf('async function ksNeste'))}
 return ksVern`)(desk);
 a.ok(await k(ny,'g',f.g,()=>true));return JSON.parse(f.v)
}
(async()=>{
 const b=lag(D,'B',10),g=lag(E,'G',20);
 const større=structuredClone(g);større.days[D]=dag(15);større.sess.unshift({...b.sess[0],n:'G'});
 a.deepEqual(await vern(b,større),større);
 const v=await vern(b,g);
 for(const [k,n] of [[D,'B'],[E,'G']]){
   const d=v.days[k];a.equal(v.lytt[d.ly[0]][0],n);a.equal(v.lytt[Object.keys(d.hs)[0]][0],n);
   const x=v.sess.find(x=>x.n===n);a.equal(v.sanger[x.mu[0]][0],n);a.ok(v.apps[n])
 }
 a.equal(v.sess.length,2);a.deepEqual(await vern(v,g),v);
 const ny=lag(F,'C',25);ny.tilbake=1;a.deepEqual(await vern(v,ny),ny);
 const tung=lag(D,'A',90),lett=lag(D,'A',5);lett.days[E]=dag(8);
 const samlet=await vern(tung,lett);a.equal(samlet.days[D].a.A,90);a.equal(samlet.sess.length,1);
 console.log('OK: hele den nye filen, egne dager og sangnumre, økter uten duplikat og sletting')
})().catch(e=>{console.error(e);process.exitCode=1});
