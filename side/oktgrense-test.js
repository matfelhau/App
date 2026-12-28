// node side/oktgrense-test.js. Bare dager som er berørt av en tidligere økt er sperret.
const a=require('node:assert/strict'),les=n=>require('node:fs').readFileSync(__dirname+'/'+n+'.js','utf8');
const rad=(n,k)=>les(n).split('\n').find(l=>l.startsWith('const '+k+'='));
const hent=new Function('store',`let dirty=false;const p2=n=>String(n).padStart(2,'0'),has=Object.hasOwn;
${rad('start','dayAt')}
${rad('program','GAP')}
${les('oktforspill')}
return oktFraFoer('Verk')`);
for(const [dag,natt] of [['2026-12-23',new Date(2026,11,23)],['2027-01-01',new Date(2027,0,1)]]){
 for(const avvik of [-1,0,1]){
   const x={n:'Verk',s:+natt-36e5,e:+natt+avvik,m:60},d={sess:[x],days:{[dag]:{a:{Verk:30},f:{Verk:[43200,45000]}}}};
   a.deepEqual(hent(d).map(o=>o.m),avvik>0?[]:[30],dag+' '+avvik);
   a.deepEqual(hent(d),[]);a.equal(d.sess[0],x)
 }
}
console.log('OK: før, på og etter midnatt, også nyttår')
