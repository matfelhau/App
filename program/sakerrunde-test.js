// node program/sakerrunde-test.js. Alle svar kommer fra prøven selv.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),a=require('node:assert/strict');
const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'maya-sak-'));
let kall=0,nede=true,nå=Date.parse('2026-12-28T20:00:00Z');
const lag=()=>require('./src/saker.js')({DIR,fs,path,spiller:()=>false,nå:()=>nå,tekst:t=>String(t||''),nettJson:async(v,u)=>{
  kall++;await new Promise(r=>setImmediate(r));
  if(nede)throw Error('uten nett');
  return u.includes('state=open')?[{number:7,title:'Test',state:'open',body:'Lokal tekst',comments:0,updated_at:new Date(nå).toISOString()}]:[];
}}).LES;
(async()=>{
  try{
    const S=lag(),hent=()=>S['aisaker:']('a/b|ny');
    const avvist=await Promise.allSettled([hent(),hent()]);
    a.deepEqual(avvist.map(r=>r.reason?.message),['uten nett','uten nett']);a.equal(kall,1);
    nede=false;const [x,y]=await Promise.all([hent(),hent()]);
    a.equal(kall,3);a.equal(x,y);a.equal(JSON.parse(x).L[0].nr,7);
    nede=true;nå+=600000;await a.rejects(hent(),/uten nett/);
    a.equal(JSON.parse(await lag()['aisak:']('a/b#7|lager')).b,'Lokal tekst');a.equal(kall,4);
    console.log('OK: samtidig henting, nytt forsøk og lokal tekst etter omstart');
  }finally{fs.rmSync(DIR,{recursive:true,force:true})}
})();
