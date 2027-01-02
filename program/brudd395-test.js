// 500 avbrudd med fast frø. Kun Node, ingen ekte profil. Dette prøver prosessdød, ikke strømbrudd.
const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict'),{fork}=require('node:child_process');
const les=n=>fs.readFileSync(path.resolve(__dirname,n+'.js'),'utf8'),core=les('src/core'),lite=les('../side/lagrelite'),ks=les('../side/kopisjekk'),lag=les('../side/lagring');
const del=(s,f,t)=>{const i=s.indexOf(f),j=s.indexOf(t,i);a.ok(i>=0&&j>i);return s.slice(i,j)};
const skriv=del(core,'  const skriv=async(f,d)=>','\n'),rydd=del(core,'  const kopiRest=', '  // En oppdatering som ble avbrutt');
const data=i=>JSON.stringify({v:1,days:{'2026-12-31':{a:{Test:1}},'2027-01-01':{a:{Test:2+i}}},sess:[],apps:{},navn:'Prøve 🎮'.repeat(3000)+i});
const gammel=data(0),ny=data(1),dag='2027-01-01';
function filer(DIR,stopp=()=>{},andel=0.5){
  const FILE=path.join(DIR,'data.json'),kopi=path.join(DIR,'data-kopi.json'),P=fs.promises;
  const disk={promises:{open:async(...v)=>{
    const h=await P.open(...v);await stopp('åpnet');
    return{writeFile:async t=>{const b=Buffer.from(t),i=Math.ceil(b.length*andel);await h.writeFile(b.subarray(0,i));await stopp('del');await h.writeFile(b.subarray(i));await stopp('hel')},
      sync:async()=>{await h.sync();await stopp('synk')},close:async()=>{await h.close();await stopp('lukket')}}
  }}};
  const desk={fs:{readFile:P.readFile,writeFile:Function('fs',skriv+';return skriv')(disk),
    rename:async(f,g)=>{await P.rename(f,g);await stopp(g===kopi?'kopibytte':'bytte')},
    copyFile:async(f,g)=>{await P.copyFile(f,g);await stopp('kopiert')}}};
  const kode=del(lag,'const tolk=', 'const tilbakeNr=')+del(ks,'const ksBytter=', 'async function ksNeste')+lite+
    ';return {litenBytt,litenLes,litenPakk,litenSha,litenFil,lesFil,ksBytt}';
  const m=Function('desk','DIR','FILE','const own=true,gone=e=>e.code==="ENOENT",erObj=o=>o&&typeof o==="object"&&!Array.isArray(o),helFil=o=>!!o.days;'+kode)(desk,DIR,FILE);
  return {...m,FILE,kopi}
}
async function sjekk(DIR){
  Function('fs','path','DATA',rydd)(fs,path,DIR);
  const m=filer(DIR),t=fs.readFileSync(m.FILE,'utf8'),d=await m.litenLes(t,JSON.parse(t)),k=await m.lesFil(m.kopi,true);
  for(const s of [t,JSON.stringify(d),JSON.stringify(k)])a.ok(s===gammel||s===ny,'ufullstendig fil ved omstart');
  a.ok(t===ny||JSON.stringify(k)===gammel,'kopien er foran datafilen');
  return [JSON.stringify(d)===ny,JSON.stringify(k)===ny]
}
async function barn({DIR,punkt,minutt,andel}){
  const stopp=async navn=>{if(navn===punkt){process.send(navn);await new Promise(()=>setInterval(()=>{},60000))}};
  const m=filer(DIR,stopp,andel);
  if(minutt)await m.litenBytt(m.litenFil(),await m.litenPakk(await m.litenSha(gammel),'2026-12-30',ny));
  else{await m.litenBytt(m.FILE,ny);await m.ksBytt(m.kopi,ny)}
  throw Error('Ukjent stoppunkt')
}
async function runde(){
  let frø=395;const tall=()=>((frø=(Math.imul(frø,1664525)+1013904223)>>>0)+.5)/4294967296;
  const n=process.argv.includes('--kort')?16:500,steder=['åpnet','del','hel','synk','lukket','bytte','kopiert','kopibytte'],antall={};
  const DIR=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'brudd395-')),m=filer(DIR);
  try{
    for(let i=0;i<n;i++){
      fs.writeFileSync(m.FILE,gammel);fs.writeFileSync(m.kopi,gammel);fs.rmSync(m.litenFil(),{force:true});
      const minutt=tall()<.35,punkt=steder[Math.floor(tall()*(minutt?6:8))],andel=tall();
      const p=fork(__filename,['--barn'],{execArgv:[]});
      await new Promise((ja,nei)=>{
        let nådd=false;const v=setTimeout(()=>{p.kill();nei(Error('tidsfrist'))},15000);
        p.once('error',nei);p.once('message',s=>{nådd=s===punkt;p.kill('SIGKILL')});
        p.once('exit',(kode,signal)=>{clearTimeout(v);if(nådd&&signal==='SIGKILL')ja();else nei(Error('uventet slutt '+[kode,signal]))});
        p.send({DIR,punkt,minutt,andel})
      });
      a.deepEqual(await sjekk(DIR),[['bytte','kopiert','kopibytte'].includes(punkt),punkt==='kopibytte']);
      const k=(minutt?'minutt ':'hel ')+punkt;antall[k]=(antall[k]||0)+1
    }
    if(n===500)a.equal(Object.keys(antall).length,14);console.log(n,'avbrudd og omstarter',antall)
  }finally{fs.rmSync(DIR,{recursive:true,force:true,maxRetries:5})}
}
if(process.send&&process.argv[2]==='--barn')process.once('message',x=>barn(x).catch(e=>{console.error(e);process.exit(1)}));
else runde().catch(e=>{console.error(e);process.exitCode=1});
