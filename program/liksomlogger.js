// Oppdiktede logger fra Claude Code og Codex, så måleskriptet har like mye å lese som hos en som bruker dem mye. Bare til prøver på GitHub.
const fs=require('fs'),path=require('path'),h=process.env.USERPROFILE||process.env.HOME,nå=Date.now(),DAG=864e5;
if(!process.env.GITHUB_ACTIONS)throw Error('Bare på GitHub');
const skriv=(f,alder)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify({type:'user',cwd:'C:\\kode\\app'+f.length%7,message:'x'.repeat(4000)})+'\n');const t=(nå-alder)/1e3;fs.utimesSync(f,t,t)};
let n=0;for(let p=0;p<12;p++)for(let i=0;i<25;i++){const id=`${String(p).padStart(8,'0')}-0000-4000-8000-${String(i).padStart(12,'0')}`,m=path.join(h,'.claude','projects','C--kode-app'+p);skriv(path.join(m,id+'.jsonl'),i*1.6*DAG);n++;if(i%5===0)for(let a=0;a<6;a++){skriv(path.join(m,id,'subagents',`agent-${a}.jsonl`),i*1.6*DAG);n++}}
for(let i=0;i<60;i++){skriv(path.join(h,'.codex','sessions','2026','12',String(i%28+1).padStart(2,'0'),`rollout-2026-12-01-${String(i).padStart(12,'0')}.jsonl`),i*DAG);n++}
console.log(n,'logger');
