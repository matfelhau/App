// #395. Kjør med node program/klokketilbake-test.js. Et påbegynt opptak skal ikke slutte før det startet.
const a=require('node:assert/strict'),kode=require('node:fs').readFileSync(__dirname+'/src/opptak.js','utf8');
const linje=n=>{const l=kode.split('\n').find(x=>x.startsWith('  const '+n+'='));a.ok(l,n);return l};
const t=Date.parse('2027-01-01T00:01Z'),s={t0:t-120e3,okt:t-60e3,puls:t,sett:t,vent:[]};
const K=Function('Date','S','skrivOkt','stopp','status','d',linje('klokka')+'\n'+linje('sov')+'\n'+linje('okt')+'\nreturn {sov,okt}')
  ({now:()=>t-36e5},s,()=>{},()=>{s.stopper=true},()=>{},{pip(){}});
if(!K.sov(s))K.okt(false);
a.equal(s.vent.length,1);
const [fra,til]=s.vent[0];
a.ok(til>=fra,'Varighet etter å ha stilt klokken én time tilbake: '+(til-fra)/1000+' s');
console.log('OK: opptaket slutter aldri før det startet når klokken stilles tilbake');
