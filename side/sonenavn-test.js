// node side/sonenavn-test.js. Bytt bare tidssone i denne prosessen.
const a=require('node:assert/strict'),s=require('node:fs').readFileSync(__dirname+'/ailogg.js','utf8');
const lag=new Function('store','demo','loaded','let dirty=false;'+s.slice(s.indexOf('function soneSjekk('),s.indexOf('setInterval(soneSjekk'))+';return {soneSjekk,soneListe,endret:()=>dirty}');
const før=process.env.TZ;
try{
 const t=Date.parse('2026-03-28T22:30Z'),A='Europe/Oslo',B='Africa/Tunis',d={},p=lag(d,false,true);
 process.env.TZ=A;p.soneSjekk(t);a.equal(p.soneListe(),'');
 const avvik=new Date(t).getTimezoneOffset();
 process.env.TZ=B;a.equal(new Date(t).getTimezoneOffset(),avvik);p.soneSjekk(t+5000);
 a.deepEqual(d.soner,[[0,A],[t+5000,B]]);
 a.equal(p.soneListe(),'|'+JSON.stringify(d.soner));
 for(let i=0;i<100;i++){
   const q=lag(d,false,true);q.soneSjekk(t+864e5*2+i);a.ok(!q.endret())
 }
 a.equal(d.soner.length,2);
 for(let i=0;i<60;i++){
   process.env.TZ=i%2?B:A;p.soneSjekk(t+1e6+i);p.soneSjekk(t+1e6+i)
 }
 a.equal(d.soner.length,50);a.deepEqual(d.soner[0],[t+1e6+10,A]);a.deepEqual(d.soner.at(-1),[t+1e6+59,B]);
 const e={};lag(e,true,true).soneSjekk(t);lag(e,false,false).soneSjekk(t);a.deepEqual(e,{});
 console.log('OK: samme avvik, 100 oppstarter, 60 bytter og maks 50 rader')
}finally{if(før===undefined)delete process.env.TZ;else process.env.TZ=før}
