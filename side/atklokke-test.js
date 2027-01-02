// #314. Teamstatus og planlagte oppgaver med kunstig klokke og svar i minnet.
const a=require('node:assert/strict'),kode=require('node:fs').readFileSync(__dirname+'/aiteam.js','utf8');
const lag=new Function('Date','desk',`
  const own=true,demo=false,store={skyteam:true},page='ai',aiFane='ainaa',playing=()=>false,roNaar=()=>{},roBorte=()=>false,
    document={addEventListener(){}},has=Object.hasOwn,soft=()=>{},sistGjem=()=>{},setTimeout=()=>{},hdr=(t,s)=>s,
    ayLogo=String,esc=String,ic=String,aySpinn='',key=String,dag2=String,klok=String,aySiden=String;
  ${kode}
  return {hent:atHent,vis:atDel,plan:atSkyliste}
`);
(async()=>{
  const t=Date.UTC(2026,11,29,12);let nå=t,kall=0,feil=false;
  const x=lag(class extends Date{static now(){return nå}},{fs:{readFile:async()=>{
    kall++;if(feil)throw Error('offline');
    return JSON.stringify({L:[['A',kall===1?'working':'idle','Test',nå,kall===1?{du:nå}:{}]],
      J:[['Test',60,0,nå+36e5,true]],jopp:nå})
  }}});
  const prøver=[];
  function lik(n,v,b){prøver.push([n,v,b])}
  await x.hent();lik('fersk status',x.vis().includes('1 working now'),true);
  lik('ferskt spørsmål',x.vis().includes('Waiting for you'),true);
  lik('fersk liste',x.plan().includes('Every hour, next'),true);
  nå=t+299999;await x.hent();lik('venter fem minutter',kall,1);
  nå=t+108e5;lik('utløpt liste',x.plan().includes('next'),false);
  nå=t-23*36e5;
  lik('fremtidig status',x.vis().includes('1 working now'),false);
  lik('fremtidig spørsmål',x.vis().includes('Waiting for you'),false);
  lik('fremtidig liste',x.plan().includes('next'),false);
  await x.hent();lik('henter etter klokkehopp',kall,2);lik('fersk etter hopp',x.vis().includes('Finished'),true);
  nå=t+3e5;feil=true;await x.hent();const før=kall;
  nå+=59999;await x.hent();lik('venter ett minutt ved feil',kall,før);
  nå=t;feil=false;await x.hent();lik('henter etter klokkehopp ved feil',kall,før+1);
  a.deepEqual(prøver.filter(([,v,b])=>v!==b),[]);console.log(prøver.length,'ok 0 feil')
})().catch(e=>{console.error(e);process.exitCode=1});
