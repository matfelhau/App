// Når MAYA ikke skal bytte utgave av seg selv, og hvilke utgaver den aldri tar imot. De ekte linjene i core.js og main.js, uten vindu og nett. Kjør: node oppdatervakt-test.js
const fs=require('fs'),path=require('path'),les=f=>fs.readFileSync(__dirname+'/src/'+f,'utf8').replace(/\r\n/g,'\n'),K=les('core.js'),M=les('main.js');let feil=0,n=0;
const ok=(t,c,x='')=>{n++;if(!c)feil++;console.log((c?'ok   ':'FAIL ')+t,c?'':JSON.stringify(x))},del=(fra,til)=>{const i=K.indexOf(fra),j=K.indexOf(til,i);if(i<0||j<0)throw Error('finner ikke '+fra);return K.slice(i,j)};
const newer=(a,b)=>{const A=a.split('.').map(Number),B=b.split('.').map(Number);for(let i=0;i<3;i++)if(A[i]!==B[i])return A[i]>B[i];return false};
const utg=(v,x={})=>({v,shell:1,files:{'core.js':'a','index.html':v},...x});
// En liten MAYA. Alt som kan stoppe et bytte, kan slås på for seg.
function maya(v={}){
  const disk={...(v.disk||{})},S={state:{bad:[],ok:'1.0.0',auto:true,spurt:Date.now()},last:0,start:0,nett:v.nett||[]},st={};
  const fsl={readFileSync:f=>{f=path.basename(f);if(!(f in disk))throw Error('ENOENT');return disk[f]},renameSync:(a,b)=>{a=path.basename(a);if(!(a in disk))throw Error('ENOENT');disk[path.basename(b)]=disk[a];delete disk[a]},rmSync:f=>{delete disk[path.basename(f)]}};
  const lib={newer,open:t=>{try{const b=JSON.parse(t);return b.v?b:null}catch{return null}}};
  const f=new Function('S','st','fs','path','lib','net','skriv','process',`
    let quitting=false,spillApent=false,spillBak=false,spillMålt=true,spiller=false,ventAi=0,next=null,ready=null,asked=0,lite=null,motorBytter=false,bundle=${JSON.stringify(utg('1.0.0'))},state=S.state;
    const MIN=6e4,VAKT=0,SHELL=1,PROG='p',URL_NY='x',dev=false,motor=null,plassen=null,jobber=null,tom=()=>{},menu=tom,side=tom,send=tom,killAll=tom,backup=tom,vakt=tom,lagreState=tom,motorSjekk=tom,api={note:tom},console={error:tom},byttMotor=async()=>{};
    const opptak={opptatt:()=>!!st.opptak},aichat={opptatt:()=>!!st.ai},tale={opptatt:()=>!!st.tale},utkast={venter:()=>!!st.utkast},flush=async()=>{if(st.under)st.under(x=>eval(x));return true},restart=()=>{S.start++};
    const win={isVisible:()=>!!st.vindu,isFocused:()=>!!st.fokus,reload:()=>{S.last++},webContents:{executeJavaScript:async()=>!!st.boks}};
    ${del('const annenKode=','\n')}
    ${del('const ikkeNå=','\n')}
    ${del('const slippVent=','// Windows som slås av')}
    ${del('let busy=false;const apply=','app.on(\'before-quit\'')}
    ${del('let svikt=0,','if(!Number.isFinite(state.spurt))')}
    ${del('let sjekker=null;const check=','async function sjekkNy')}
    ${del('async function sjekkNy(){','\n  }\n')}
    }
    return{check,sjekk,quiet,sett:x=>eval(x),naa:()=>bundle.v,klar:()=>ready}`);
  const m=f(S,st,fsl,path,lib,{fetch:async()=>{S.spurt=(S.spurt||0)+1;const t=S.nett.shift();return{ok:true,text:async()=>t}}},async(f,t)=>{disk[path.basename(f)]=t},{uptime:()=>st.oppe??999});
  return{...m,S,st,disk};
}
const vent=()=>new Promise(r=>setTimeout(r,5)),T=x=>JSON.stringify(x);
(async()=>{
  for(const[navn,kode]of[['bare siden',{}],['også hovedprogrammet',{files:{'core.js':'b','index.html':'n'}}]]){
    const ny=T(utg('1.0.1',kode)),gjort=m=>m.S.last+m.S.start,prov=async(sett={},kjor='')=>{const m=maya({nett:[ny]});Object.assign(m.st,sett);if(kjor)m.sett(kjor);await m.check();await vent();return m};
    let m=await prov();ok(navn+': byttes av seg selv når ingenting er i veien',gjort(m)===1&&(kode.files?m.S.start:m.S.last)===1,m.S);
    for(const[hva,s,k]of[['et spill er foran',{},'spillApent=true'],['et opptak går',{opptak:1}],['en AI-chat jobber',{ai:1}],['du snakker',{tale:1}],['en kladd ikke er lagret',{utkast:1}],['«Update by itself» er av',{},'state.auto=false'],['MAYA lukkes',{},'quitting=true']]){
      m=await prov(s,k);ok(`${navn}: venter når ${hva}`,gjort(m)===0&&m.klar()==='1.0.1',[m.S,m.klar()]);
      for(const x in s)m.st[x]=0;if(k&&!/quitting/.test(k))m.sett(k.replace(/=(true|false)/,(_,v)=>'='+(v!=='true')));
      if(!/quitting/.test(k||'')){await m.quiet();ok(`${navn}: og kommer når det er over (${hva})`,gjort(m)===1,m.S)}}
    m=await prov({},'spillBak=true');ok(navn+': et spill bak et annet vindu stopper bare omstarten',gjort(m)===(kode.files?0:1),m.S);
    m=await prov({oppe:20},'spillMålt=false');ok(navn+': før første måling startes det ikke på nytt',gjort(m)===(kode.files?0:1),m.S);
    m=await prov({oppe:200},'spillMålt=false');ok(navn+': etter tre minutter ventes det ikke lenger på målingen',gjort(m)===1,m.S);
    m=await prov({vindu:1,fokus:1});ok(navn+': ikke mens du bruker vinduet',gjort(m)===0,m.S);
    m=await prov({vindu:1,boks:1});ok(navn+': ikke mens en boks er åpen',gjort(m)===0,m.S);
    m=await prov({under:e=>e('spillApent=true')});ok(navn+': et spill som åpnes mens det lagres, stopper byttet',gjort(m)===0,m.S)}
  // Hva som aldri tas imot
  const nei=async(navn,b,k='')=>{const m=maya({nett:[T(b)]});if(k)m.sett(k);await m.check();await vent();ok('tas ikke imot: '+navn,!m.klar()&&!m.disk['ny.json']&&m.S.last+m.S.start===0,[m.klar(),m.disk])};
  await nei('en utgave som er lagt bort før',utg('1.0.1'),"state.bad.push('1.0.1')");await nei('en som trenger et nyere skall',utg('1.0.1',{shell:2}));await nei('den samme',utg('1.0.0'));await nei('en eldre',utg('0.9.9'));
  // Den forrige utgaven er bare en som har virket
  for(const[t,o,f]of[['har virket','1.0.0','1.0.0'],['ikke har kommet i gang','0.9.9',undefined]]){const m=maya({nett:[T(utg('1.0.1'))],disk:{'ny.json':T(utg('1.0.0'))}});m.S.state.ok=o;await m.check();await vent();ok('utgaven som '+t+(f?' blir':' blir ikke')+' den forrige',(m.disk['forrige.json']&&JSON.parse(m.disk['forrige.json']).v)===f&&JSON.parse(m.disk['ny.json']).v==='1.0.1'&&!m.disk['ny.json.tmp'],Object.keys(m.disk))}
  // Spørres det for ofte eller mens et spill er foran?
  {const m=maya({nett:[T(utg('1.0.0')),T(utg('1.0.0'))]});m.sjekk();await vent();m.sjekk();await vent();ok('spør ikke igjen med en gang',m.S.spurt===1,m.S.spurt)}
  for(const[t,k,v]of[['et spill er åpent','spillApent=true',0],['spillet er bak, og det er lenge siden sist','spillApent=true;state.spurt=0',1],['spillet er foran, også når det er lenge siden','spillApent=true;spiller=true;state.spurt=0',0]]){const m=maya({nett:[T(utg('1.0.0'))]});m.sett(k);m.sjekk();await vent();ok('spør '+(v?'':'ikke ')+'når '+t,(m.S.spurt||0)===v,m.S.spurt)}
  // Alt hovedprogrammet har i pakken, må føre til omstart når det endres. Ellers kjører det gamle videre.
  {const b=JSON.parse(fs.readFileSync(__dirname+'/src/bundle.json','utf8')),L=new Set([...del('const annenKode=','.some(').matchAll(/'([\w.]+)'/g)].map(x=>x[1])),uten=['index.html','maling.txt','geist.woff2','icon.png','maya.ico'],glemt=Object.keys(b.files).filter(f=>!L.has(f)&&!uten.includes(f));ok('hver fil i hovedprogrammet fører til omstart når den endres',!glemt.length,glemt)}
  ok('main.js starter aldri en utgave som er lagt bort',(M.match(/lib\.newer\(b\.v,run\.v\)&&!state\.bad\.includes\(b\.v\)/g)||[]).length===2);
  console.log(`${n-feil} ok, ${feil} feil`);process.exit(feil?1:0)
})().catch(e=>{console.error(e);process.exit(1)});
