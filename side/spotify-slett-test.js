// Samme sletting og angre som i Settings. To oppdiktede sanger, én fra hver app.
const fs=require('node:fs'),a=require('node:assert/strict'),les=n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8'),k='2026-12-26';
const ny=()=>({sess:[],lytt:[['Eksempel','A',180,''],['Kveld','B',180,'','TIDAL']],days:{[k]:{a:{Spotify:1,TIDAL:1},ly:[0,30,50,1,300,60],hs:{0:1,1:1},tf:[1,1]}}});
const h={sjNokkel:String,store:{},moTom(){},likt:String},I=les('innst');
const {slett,medNytt}=new Function(...Object.keys(h),'const endrUtenMus=()=>{},endrMu=()=>{},endrLegg=()=>{},setInterval=()=>0;'+les('lagrealt')+les('lytt')+I.slice(I.indexOf('function tilMed('),I.indexOf('const heleEl='))+';return {slett:(s,N)=>{laSlett(s,N);musSlett(s,N)},medNytt}')(...Object.values(h));
for(const N of [['Spotify'],['TIDAL'],['Spotify','TIDAL']]){
  const før=ny(),s=structuredClone(før),b=N.includes('Spotify');slett(s,N);
  const d=s.days[k];a.deepEqual(d.tf,b?undefined:[1,1]);
  a.deepEqual(d.ly,N.length===2?undefined:b?[1,300,60]:[0,30,50]);a.deepEqual(d.hs,N.length===2?undefined:b?{1:1}:{0:1});
  const nå=structuredClone(s);a.deepEqual(medNytt(før,s,nå).days,før.days);
  if(b){nå.days[k].tf=[1,0];a.deepEqual(medNytt(før,s,nå).days[k].tf,[2,1])}
}
console.log('OK: slett Spotify, TIDAL eller begge, angre også etter ny avspilling.');
