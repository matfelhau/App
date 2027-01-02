// Samme sletting og angre som i Settings. To oppdiktede sanger, én fra hver app.
const fs=require('node:fs'),a=require('node:assert/strict'),les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8'),k='2026-12-26';
const ny=()=>({sess:[],lytt:[['Eksempel','A',180,''],['Kveld','B',180,'','TIDAL']],days:{[k]:{a:{Spotify:1,TIDAL:1},ly:[0,30,50,1,300,60],hs:{0:1,1:1},tf:[1,1]}}});
const I=les('innst'),start=+new Date(k+'T00:00:00');
for(const N of [['Spotify'],['TIDAL'],['Spotify','TIDAL']]){
const før=ny(),store=structuredClone(før),h={store,sjNokkel:String,likt:String,moTom(){},key:()=>k,day:()=>store.days[k],from:()=>start,MUS:null,HIDE:'Ikke mål',catOf:()=>'',pauset:false};
const f=new Function(...Object.keys(h),'let dirty=false;const likN=String,endrUtenMus=()=>{},endrMu=()=>{},endrLegg=()=>{},setInterval=()=>0;'+les('lagrelite')+les('lagrealt')+les('lytt')+I.slice(I.indexOf('function tilMed('),I.indexOf('const heleEl='))+';return {lySett,lyDag,slett:N=>{laSlett(store,N);musSlett(store,N)},medNytt,les:s=>{store=s;return lyDag("2026-12-26")}}')(...Object.values(h));
f.slett(N);const etter=structuredClone(store);
for(const p of [0,15,30,35])f.lySett({t:'Ny',a:'C',l:180,ap:'Spotify',p},start+(600+p)*1000);
const d=f.medNytt(før,etter,store);
a.deepEqual(d.days[k].ly,[0,30,50,1,300,60,2,600,35]);
a.deepEqual(f.les(d).map(x=>[d.lytt[x.i][0],x.m]),[['Eksempel',50],['Kveld',60],['Ny',35]]);
const kopi=structuredClone(store);kopi.days[k].hs||={};kopi.days[k].hs[kopi.lytt.length-1]=2;
a.deepEqual(f.medNytt(før,etter,kopi).days[k].hs,{0:1,1:1,2:2});
}
const før=ny(),etter=ny();etter.days[k].ly=[1,300,60];etter.lytt[0]=['','',0,''];delete etter.days[k].hs[0];
const nå=structuredClone(etter);nå.days[k].ly=[1,300,65,2,600,40,3,660,15];nå.lytt.push(['Eksempel','A',180,''],['Eksempel','A',180,'','TIDAL']);
const r=new Function(I.slice(I.indexOf('function tilMed('),I.indexOf('const heleEl='))+';return medNytt')()(før,etter,nå);
a.deepEqual(r.days[k].ly,[0,30,50,1,300,65,0,600,40,2,660,15]);a.equal(r.lytt[2][4],'TIDAL');
console.log('OK: angre etter sletting, nyere avspillinger, lengre avspilling, hopp og samme sang i to apper.');
