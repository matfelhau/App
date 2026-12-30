// Går det ikke å hente FFmpeg, prøver MAYA igjen av seg selv, men ikke hvert femte sekund. Egen klokke, ingen nett. Kjør: node program/verktoy-test.js
const fs=require('fs'),path=require('path'),os=require('os');let feil=0;const ok=(n,c,x='')=>{if(!c)feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':JSON.stringify(x))};
const ekte=Date.now;let nå=ekte();Date.now=()=>nå;
(async()=>{for(const[navn,svar,kode,fra,til]of[['uten nett',()=>{throw Error('net::ERR_ADDRESS_INVALID')},'NETT',6,14],['feil fil',()=>({ok:true,headers:new Map([['content-length','4']]),body:[Buffer.from('feil')]}),'SUM',5,8]]){
  const H=fs.mkdtempSync(path.join(os.tmpdir(),'verktoy-'));let hentet=0,st={};
  const o=require('./src/opptak.js')({fs,path,spawn(){throw Error('skal ikke starte noe')},crypto:require('crypto'),DIR:path.join(H,'d'),HOME:H,win32:process.platform==='win32',fetch:async()=>{hentet++;return svar()},ledig:async()=>60e9,kode:'',videoer:()=>path.join(H,'Videos'),nedlastinger:()=>H,bilder:()=>path.join(H,'Pictures'),papirkurv(){},vis(){},apne(){},pip(){},si:t=>st=JSON.parse(t),taster(){}});
  const pust=async()=>{for(let i=0;i<400;i++){await new Promise(r=>setTimeout(r,5));if(st.verktoy==='feil')return}},valg=()=>o.SKRIV['opptakvalg:'](JSON.stringify({paa:true,sek:30})),spill=async()=>{await o.SKRIV['opptakspill:'](JSON.stringify({n:'Eksempel',exe:'eksempel'}));await new Promise(r=>setTimeout(r,2));await pust()};
  await valg();await pust();ok(navn+': ett forsøk når opptak slås på, og siden får vite hvorfor',hentet===1&&st.feil===kode,[hentet,st]);
  for(let i=0;i<10;i++){nå+=5e3;await spill()}ok(navn+': ingen nye forsøk i det første minuttet av et spill',hentet===1,hentet);
  for(let i=0;i<2150;i++){nå+=5e3;await spill()}ok(navn+': noen få forsøk i løpet av tre timer',hentet>=fra&&hentet<=til,hentet);
  const n=hentet;await spill();st={};await o.SKRIV['opptakvalg:']('{"paa":false}');await valg();await pust();ok(navn+': et trykk i Settings prøver med én gang',hentet===n+1,[n,hentet]);
  try{fs.rmSync(H,{recursive:true,force:true,maxRetries:5})}catch{}}
 console.log(feil+' feil');process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
