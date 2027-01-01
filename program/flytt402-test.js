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
// Selve core.js: er filen låst, gjelder loggen som før. Da virker chatten, og mappen til en ny økt blir fortsatt husket.
test('Låst fil stopper verken oppslaget i loggen eller det som huskes',async t=>{
  const fs=require('node:fs'),kode=fs.readFileSync(path.join(__dirname,'src/core.js'),'utf8'),H=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'flytt402-'));
  t.after(()=>fs.rmSync(H,{recursive:true,force:true}));
  const id='00000000-0000-4000-8000-000000000012',k=id.slice(-12),L=path.join(H,'c','projects','t'),env={CLAUDE_CONFIG_DIR:path.join(H,'c'),CODEX_HOME:path.join(H,'x')};
  fs.mkdirSync(L,{recursive:true});fs.writeFileSync(path.join(L,id+'.jsonl'),JSON.stringify({type:'user',cwd:fra})+'\n');
  let feil=true,husket='';const m=lag(async()=>{if(feil)throw låst();return JSON.stringify([[fra,til,1]])});
  const del=kode.slice(kode.indexOf('  const AIMAPPE=k'),kode.indexOf('  const programSteder='));
  const K=Function('fs','path','HOME','DIR','process','put','lesEgne','F','const spiller=false,win32=false,lib={};'+del+';flytt=F;return{aiLogg,huskAi}')(fs,path,H,H,{env},(f,x)=>{husket=x},()=>({}),m);
  a.equal((await K.aiLogg('c',k)).mappe,fra);await K.huskAi('c'+k);a.equal(JSON.parse(husket)['c'+k][0],fra);
  feil=false;a.equal((await K.aiLogg('c',k)).mappe,til)
});
