// #395. Finn potensielt trege operasjoner, også der et synkront grensesnitt må beholdes.
const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict'),src=path.join(__dirname,'src');
if(process.argv.includes('--liste'))for(const f of fs.readdirSync(src).filter(x=>x.endsWith('.js'))){
  fs.readFileSync(path.join(src,f),'utf8').split('\n').forEach((l,i)=>{
    const kall=l.match(/\b(?:\w+Sync|Atomics\.wait|spawn|execFile|fork|exec)\s*\(/g);
    if(kall)console.log(f,i+1,[...new Set(kall)].join(' '))
  })
}
require('node:test')('Status i Innstillinger leser talefiler uten å stanse hovedtråden',async()=>{
  const feil=()=>{throw Object.assign(Error(),{code:'ENOENT'})};
  let synk=0,antall=0;
  const disk={readFileSync(){synk++;feil()},promises:{async readFile(){antall++;feil()}}};
  const m=require('./src/tale')({DIR:'.',path,fs:disk,asynkronStatus:true});
  const s=JSON.parse(await m.LES['tale:'](''));
  a.equal(s.st,'mangler');a.equal(synk,0);a.equal(antall,3)
});
