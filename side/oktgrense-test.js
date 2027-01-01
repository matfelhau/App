// node side/oktgrense-test.js. En dag som er berørt av en tidligere økt, får bare tiden den har minutter til og ikke økter for.
const a=require('node:assert/strict'),les=n=>require('node:fs').readFileSync(__dirname+'/'+n+'.js','utf8');
const rad=(n,k)=>require('./testhjelp.js').setning(les(n),'const '+k+'=');
const hent=new Function('store',`let dirty=false;const p2=n=>String(n).padStart(2,'0'),has=Object.hasOwn;
${rad('start','dayAt')}
${rad('rette','aktiv')}
${les('logg').match(/function loggSlaaI[\s\S]*?\n}/)[0]}
const add=L=>L.reduce((a,b)=>a+b,0),pluss=(k,n)=>{const d=from(k);return key(new Date(d.getFullYear(),d.getMonth(),d.getDate()+n))};
${rad('program','GAP')}
${les('oktforspill')}
return oktFraFoer('Verk')`);
for(const [dag,natt] of [['2026-12-23',new Date(2026,11,23)],['2027-01-01',new Date(2027,0,1)]]){
 for(const avvik of [-1,0,1]){
   const x={n:'Verk',s:+natt-36e5,e:+natt+avvik,m:60},d={sess:[x],days:{[dag]:{a:{Verk:30},f:{Verk:[43200,45000]}}}};
   a.deepEqual(hent(d).map(o=>Math.round(o.m*100)/100),[30],dag+' '+avvik);
   a.deepEqual(hent(d),[]);a.equal(d.sess[0],x);
   // Er minuttene trukket fra dagen, er økta slettet, og den kommer ikke tilbake.
   if(avvik>0)a.deepEqual(hent({sess:[x],days:{[dag]:{a:{Verk:.01},f:{Verk:[43200,45000]}}}}),[])
 }
}
console.log('OK: før, på og etter midnatt, også nyttår')
