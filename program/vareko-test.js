// Spill som begynner mens Steam-bildet venter i kø. Ingen nett eller ekte filer.
const a=require('node:assert/strict'),kode=require('node:fs').readFileSync(__dirname+'/src/core.js','utf8');
const lag=new Function('fs','nett','nativeImage','let spiller=false;const steamadresse=async()=>"";'+kode.slice(kode.indexOf('let bkPaa='),kode.indexOf('const steamadresse='))+kode.slice(kode.indexOf('const vareHent='),kode.indexOf('const VAREB='))+';return{bildeko,vareNy,spill:x=>spiller=x,venter:()=>bkVent.length}');
(async()=>{
 for(const mangler of [false,true]){
  let avbryt=true,kall=0,byttet=0,merket=0,slipp;
  const port=new Promise(r=>slipp=r),fs={promises:{stat:async()=>({mtimeMs:Date.now()-60*864e5}),readFile:async()=>Buffer.from('gammelt'),writeFile:async()=>{},rename:async()=>byttet++,utimes:async()=>merket++}};
  const q=lag(fs,async()=>{if(avbryt)throw Error('BUSY: game');kall++;if(mangler)throw Error('NETT: 404');return{arrayBuffer:async()=>Buffer.from('nytt')}},{createFromBuffer:()=>({isEmpty:()=>false})}),be=()=>q.vareNy('78','scene','78-scene.jpg');
  const opptatt=Array.from({length:4},()=>q.bildeko(()=>port)),vent=be();await new Promise(setImmediate);a.equal(q.venter(),1);
  q.spill(true);slipp();await Promise.all([...opptatt,vent]);await be();a.equal(kall,0);
  q.spill(false);await be();a.equal(kall,0);avbryt=false;await Promise.all([be(),be()]);a.equal(kall,1,'avbrutt i køen, skal kunne spørre igjen én gang');
  await be();a.equal(kall,1);a.deepEqual([byttet,merket],mangler?[0,1]:[1,0]);
 }
 console.log('OK: avbrutt bilde i kø, samtidig henting og 404');
})().catch(e=>{console.error(e);process.exitCode=1});
