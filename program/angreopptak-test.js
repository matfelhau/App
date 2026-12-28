// To uleste opptak. Bruk denne filen som plassholder, ingen leser startes.
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const DIR=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'angre-'));
try{
  const L=['A','B'].map(n=>({n,id:'spill0'+n.toLowerCase(),type:'okt',s:Date.now()-60000,l:60,f:__filename}));
  const r=require('./src/leseopptak')({DIR,fs,path,opptak:{liste:()=>L},oppskrifter:{VERSJON:1,finnSpill:navn=>({navn})}});
  const vent=()=>L.map(x=>r.venter(x)),slett=n=>r.SKRIV['lestslett:'](JSON.stringify([n]));
  const før=()=>JSON.parse(r.LES['lestalt:']()),angre=(n,o)=>r.SKRIV['lesthent:'](JSON.stringify({...o,angre:true,spill:[n]}));
  r.SKRIV['lestvalg:']('1');a.deepEqual(vent(),[true,true]);slett('A');a.deepEqual(vent(),[false,true]);
  const b=før();slett('B');a.deepEqual(vent(),[false,false]);angre('B',b);a.deepEqual(vent(),[false,true]);
  const igjen=før();slett('A');angre('A',igjen);a.deepEqual(vent(),[false,true]);
  console.log('OK: Angre gjelder bare uleste opptak fra den siste slettingen')
}finally{fs.rmSync(DIR,{recursive:true,force:true})}
