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
// Det du har, har hentet eller har sagt nei til, er ikke ledig. Både beskjeden i bjella og Wishlist spør her.
{const {setning}=require('./testhjelp.js'),ledige=new Function('store',"const likt=n=>n.toLowerCase(),bibliotek=()=>[{n:'Eid'}],navnene=x=>[likt(x.n)];"+setning(s,'gratisNei')+'\n'+setning(s,'gratisLedige')+';return gratisLedige')({hentet:['epic:hentet'],gratisnei:['epic:nei']});
 a.deepEqual(ledige([['epic:hentet','A'],['epic:nei','B'],['epic:eid','eid'],['epic:ny','C']].map(([id,n])=>({id,n}))).map(x=>x.id),['epic:ny'])}
console.log('OK: Got it, full liste, kortere lister, første spill og filbytte');
