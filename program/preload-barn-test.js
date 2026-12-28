// node program/preload-barn-test.js
const a=require('node:assert/strict'),fs=require('node:fs'),ipc=new (require('node:events').EventEmitter);
ipc.invoke=async(_,n,i,c)=>c==='nekt'?{err:'nei'}:{ok:true};
const kode=fs.readFileSync(__dirname+'/src/preload.js','utf8');
const {spawn,kids}=new Function('ipc',kode.slice(kode.indexOf('const call='),kode.indexOf('const info='))+';return {spawn,kids}')(ipc);
const neste=()=>new Promise(r=>setImmediate(r));
(async()=>{
  const svar=[];
  for(const c of ['explorer.exe','rundll32.exe','nekt','powershell.exe','powershell.exe']){
    const p=spawn(c,[]);p.on('error',()=>svar.push('feil'));p.on('exit',()=>svar.push('slutt'));p.stdout.on('data',d=>svar.push(d));
  }
  await neste();a.equal(kids.size,2);
  for(const [i,k,d] of [[4,'data','tekst'],[4,'exit'],[4,'data','for sent'],[5,'error'],[5,'exit']])ipc.emit('barn',null,i,k,d);
  a.equal(kids.size,0);a.deepEqual(svar,['feil','tekst','slutt','feil']);console.log('OK: snarveier, avvisning, data, avslutning og feil');
})();
