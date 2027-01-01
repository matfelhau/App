// Delt innlesing før de synkrone oppslagene. Kun oppdiktede mapper.
const test=require('node:test'),a=require('node:assert/strict'),path=require('node:path'),fra=path.resolve('a'),til=path.resolve('b');
const låst=()=>Object.assign(Error(),{code:'EBUSY'});
function lag(readFile,copyFile){
  const disk={promises:{readFile,copyFile},rmSync(){},readFileSync(){a.fail('blokkerte')}};
  return require('./src/mappeflytt')({DIR:'.',path,fs:disk,ventPåValg:true,erMappe:x=>x===til,put:()=>a.fail('overskrev')})
}
test('Ti kall deler ett forsøk og slipper gjennom tidsuret',async()=>{
  let n=0,tikk=false;
  const m=lag(async()=>{if(++n<=3)throw låst();return JSON.stringify([[fra,til,1]])});
  setTimeout(()=>tikk=true,0);
  await Promise.all(Array.from({length:10},async()=>{await m.klar();a.equal(m.naa(fra),til)}));
  a.equal(n,4);a.ok(tikk)
});
test('Vedvarende lås tillater ingen skriving. Nytt forsøk etterpå',async()=>{
  let feil=true;const m=lag(async()=>{if(feil)throw låst();return JSON.stringify([[fra,til,1]])});
  await a.rejects(m.klar(),{code:'EBUSY'});a.equal(m.sett(fra,til,true),false);a.equal(m.bort(til),false);
  feil=false;await m.klar();a.equal(m.naa(fra),til)
});
test('Skadet fil må være sikret før endring. Glem vinner over sen lesing',async()=>{
  let kopi=0;const m=lag(async()=>'{',async()=>{kopi++;throw låst()});
  await a.rejects(m.klar());a.ok(kopi);a.equal(m.sett(fra,til,true),false);
  let gi;const k=lag(()=>new Promise(r=>gi=r)),p=k.klar();k.glem();gi(JSON.stringify([[fra,til,1]]));await p;a.equal(k.naa(fra),fra)
});
