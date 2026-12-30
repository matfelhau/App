// Kjør den samme handlingen som Got it og Angre, uten å åpne en butikk.
const a=require('node:assert/strict'),les=n=>require('node:fs').readFileSync(__dirname+'/'+n+'.js','utf8'),s=les('slipp'),i=les('innst'),tilFør=i.slice(i.indexOf('function tilFør('),i.indexOf('// Sletting beholder tomme'));
const lag=new Function('store',`
 let undone;${tilFør}
 const save=()=>{},draw=save,say=save;
 const knapp={${s.slice(s.indexOf('gratishar:id=>'),s.indexOf('}};',s.indexOf('gratishar:id=>'))+1)}};
 return {ta:knapp.gratishar,angre:()=>undone(),bytt:s=>store=s}
`);
for(const n of [100,99,0]){
 const før=Array.from({length:n},(_,i)=>'steam:'+i),d={hentet:[...før]},p=lag(d);
 p.ta('steam:200');a.deepEqual(d.hentet,[...før.slice(-99),'steam:200']);p.angre();a.deepEqual(d.hentet,før)
}
const d={},p=lag(d);p.ta('steam:1');p.angre();a.equal(d.hentet,undefined);
const ny={hentet:['steam:1']};p.ta('steam:1');p.bytt(ny);p.angre();a.deepEqual(ny.hentet,['steam:1']);
console.log('OK: Got it, full liste, kortere lister, første spill og filbytte');
