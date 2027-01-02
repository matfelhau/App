// node side/sangapp-test.js. Samme sang i to apper skal bare slås sammen i statistikken.
const fs=require('node:fs'),a=require('node:assert/strict'),les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8');
const del=(n,f)=>{const s=les(n),i=s.indexOf(f);return s.slice(i,s.indexOf('\n}',i)+2)};
const t=1800000000,s=t*1000,stille=()=>{};
for(const valg of ['slett','del','forkort','angre']){
  const x={s,e:s+36e5,m:60,n:'Test',mu:[0,t,1,t+600]};
  const store={sess:[x],days:{'2026-12-20':{ly:[0,0,120,1,600,120]}},sanger:[['A','X',100,'','Spotify'],['A','X',100,'','TIDAL']],lytt:[['A','X',120,'','Spotify'],['B','Y',120,'','TIDAL']]};
  const h={store,sjNokkel:String,key:()=>'2026-12-26',from:Date.parse,aktiv:(x,s,e)=>e-s,pagar:()=>false,save:stille,draw:stille,say:stille,dur:String,klok:String,trekk:stille,leggTilbake:stille,visX:x=>x.n,lesKlokke:String,inniOkta:()=>s+18e5};
  const f=new Function(...Object.keys(h),['const endrUtenMus=()=>{},endrMu=()=>{},endrLegg=()=>{},endrOkt=()=>{},endrMeld=()=>{},likN=String,setInterval=()=>0;',les('lagrealt'),les('lytt'),les('musokt'),del('musikkside','let msHusk'),"const add=L=>L.reduce((a,b)=>a+b,0),page='',bibGlemTid=()=>{};let oforM,addEventListener=()=>{},document={addEventListener(){}};",les('oktsamle'),del('enokt','const eoDeler'),'const delAv=(x,a,b)=>x.m*(Math.min(b,x.e)-Math.max(a,x.s))/(x.e-x.s);',del('rette','function rettSlutt'),del('rette','function rettTil'),'let undone;return {eoDelOkt,rettSlutt,moPar,musSlett,msAlle,angre:()=>undone()}'].join('\n'))(...Object.values(h));
  a.deepEqual(f.moPar(x).map(p=>p[0]),[0,0]);
  if(valg==='del')f.eoDelOkt(x,s+3e5);
  if(valg==='forkort'||valg==='angre')f.rettSlutt(x,'12:30');
  if(valg==='angre'){x.mu.push(1,t+3600);f.angre();a.equal(x.mu.at(-2),1)}
  const før=store.lytt,D=store.days['2026-12-20'],L=D.ly;
  a.equal(f.msAlle().length,2);f.musSlett(store,['Spotify']);
  a.deepEqual(store.sess.flatMap(y=>y.mu||[]),valg==='angre'?[1,t+600,1,t+3600]:[1,t+600]);
  a.deepEqual(f.msAlle().map(p=>[p.t,p.m]),[['B',120]]);
  store.lytt=før;D.ly=L;a.equal(f.msAlle().length,2);
}
console.log('OK: sletting, deling, forkorting, angre og Music');
