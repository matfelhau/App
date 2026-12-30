// Kopien utenfor MAYA: sletting mens en kopi er på vei, og adresser rett før et anførselstegn. Alt er oppdiktet. Kjør: node program/kopislett-test.js
const fs=require('fs'),path=require('path'),crypto=require('crypto'),os=require('os');let f=0;const ok=(n,c,x='')=>{if(!c)f++;console.log((c?'ok   ':'FEIL ')+n,c?'':String(JSON.stringify(x)).slice(0,400))},vent=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const R=fs.mkdtempSync(os.tmpdir()+'/kopislett-'),DIR=R+'/hjem/AltMulig',DATA=DIR+'/app',M=R+'/ute';fs.mkdirSync(DATA,{recursive:true});fs.mkdirSync(M);
 const m=require('./src/kopi.js')({fs,path,crypto,DIR,DATA,HOME:R+'/hjem',win32:false,dev:false,state:{inst:'123456',kopimapper:[M]},saveState(){},env:{},disker:()=>[],velgMappe:async()=>'',velgFil:async()=>''}),W=o=>fs.writeFileSync(DATA+'/data.json',JSON.stringify(o));
 W({days:{},n:'Se "https://discord.com/api/webhooks/1/HEMMELIG" nå'});const e=await m.SKRIV['diskkopi:'](M).then(()=>'',e=>e.message),t=()=>fs.readdirSync(M).map(n=>fs.readFileSync(M+'/'+n,'utf8')).join();ok('en adresse foran et anførselstegn stopper ikke kopien, og er ikke med',!e&&/Se /.test(t())&&!/HEMMELIG/.test(t()),e);
 await m.SKRIV['slett-diskkopier:'](M);
 // En treg disk: skrivingen er på vei når alt slettes
 const ny=fs.promises.open;W({days:{'2026-01-01':{a:{Slettet:5}}}});fs.promises.open=async(...a)=>{await vent(300);return ny(...a)};const k=m.SKRIV['diskkopi:'](M).catch(()=>{});await vent(100);W({days:{}});await m.SKRIV['slett-diskkopier:'](M);await k;fs.promises.open=ny;await vent(50);ok('en kopi som var på vei, kommer ikke tilbake etter slettingen',!fs.readdirSync(M).length,[fs.readdirSync(M),t()]);
 fs.rmSync(R,{recursive:true,force:true});console.log(f+' feil');process.exit(f?1:0)})();
