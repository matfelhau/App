// #274. Lim inn en lenke til en sang som allerede står i listen. Ingen Spotify-konto.
const a=require('node:assert/strict'),s=require('node:fs').readFileSync(__dirname+'/spilleliste.js','utf8');
const del=(fra,til)=>s.slice(s.indexOf(fra),s.indexOf(til,s.indexOf(fra)));
const lag=new Function('store','desk',`
  const own=true,demo=false,page='',lvgPaaVei=null,sjNokkel=x=>x,likN=x=>x,lyHel=x=>x;
  const save=()=>{},lstLenker=()=>{},say=()=>{},fl=()=>'',MUS=null,lstForan=()=>null,msAlle=()=>[],soft=()=>{},setTimeout=()=>0;
  let undone,dirty=false;
  ${del('const LSTMAKS=', 'function renskLister')}
  ${del('function lstFyll()', '\n}')} }
  ${del('function lstTil(', 'function lstMeny(')}
  ${del('let lstNvT=', 'setTimeout(()=>lstNavnHent()')}
  ${del('function lstLim(', '\n}')} }
  return {lim:lstLim,angre:()=>undone()}
`);
async function prøv(tidlig,at){
  const id='a'.repeat(22),l={id:'l1',n:'Mix',s:[['Orbit','North','',0]]};
  if(at!==undefined)l.at=at;
  const før=structuredClone(l);let svar;
  const x=lag({lister:[l]},{fs:{readFile:()=>new Promise(r=>svar=r)}});
  x.lim(l,[id]);a.equal(l.s.length,2);
  if(tidlig)x.angre();
  svar(JSON.stringify({N:{[id]:['Orbit','North','Sky',180]}}));
  await Promise.resolve();
  if(!tidlig){a.deepEqual(l.s,[['Orbit','North','Sky',180,id]]);x.angre()}
  a.deepEqual(l,før)
}
(async()=>{for(const tidlig of [false,true])for(const at of [123,undefined])await prøv(tidlig,at);console.log('OK: Angre før og etter sangoppslag, med og uten tidligere tidspunkt')})();
