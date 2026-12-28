// node side/aitime-test.js
process.env.TZ='Europe/Oslo';
const a=require('node:assert/strict'),kode=require('node:fs').readFileSync(__dirname+'/aisiden.js','utf8');
const uke=kode.split('\n').find(s=>s.startsWith('  const uke='));
for(const [dato,h,m] of [['2026-03-29',10,2],['2026-10-25',10,2],['2026-10-25',23,2],['2026-10-26',10,2],['2026-10-25',2,120],['2026-03-29',1,120]]){
  const d=new Date(dato+'T00:00:00'),t=(new Date(dato+'T'+String(h).padStart(2,'0')+':00:00')-d)/1000;
  const H=new Function('d','t','m','const dayAt=()=>d,til=0,e=0,aiDag=()=>({akt:{a:[t,t+m*60]}}),loggSlaaI=x=>x;'+uke.slice(0,uke.indexOf('const X='))+'return H.flat()};return uke()')(d,t,m);
  const o=(d.getDay()+6)%7*24;
  a.equal(H[o+h],h===1?3600:m*60,dato+' '+h);
  if(h===1)a.equal(H[o+3],3600);
  a.equal(H.reduce((s,x)=>s+x),m*60);
}
console.log('OK: seks intervaller over sommer- og vintertid');
