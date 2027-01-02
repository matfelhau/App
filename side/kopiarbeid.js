// Kjøres utenfor siden. Bare ferdige dager før kopien tas. Nyere målinger er ventet.
const p2=n=>String(n).padStart(2,'0'),has=(o,k)=>Object.hasOwn(o,k);
function kopiTall(s,til){
  const t=new Map,legg=(n,x=1)=>t.set(n,(t.get(n)||0)+x);
  for(const [k,d] of Object.entries(s.days))if(k<til){
    legg('dager');legg('spillinger',(d.ly?.length||0)/3);
    for(const [n,m]of Object.entries(d.a))legg('tid '+n,m);
    for(const [n,m]of Object.entries(d.my||{}))if(Number.isFinite(m))legg('mynt '+n,m);
    for(const [n,m]of Object.entries(d.my?.s||{}))legg('spillmynt '+n,m)
  }
  // Økter som er satt sammen, telles som delene de er laget av, så en kopi fra før ikke ser ut til å ha mer.
  for(const x of s.sess||[])for(const e of [...(x.j||[]).slice(0,-1).map(p=>p[1]),x.e])if(key(e)<til)legg('økter '+x.n);
  for(const x of s.gacha||[])for(const f of ['hd','hu'])for(const [k,v]of Object.entries(x[f]||{}))if(k<til)legg(f+' '+x.n,v);
  return t
}
function kopiDom(a,b,dag,info){
  if((a.tilbake||0)!==(b.tilbake||0))return 'endret';
  info.mangler=Object.keys(a.days).length>0&&Object.keys(b.days).some(k=>k<dag&&!has(a.days,k));
  const A=kopiTall(a,dag),B=kopiTall(b,dag);
  let ulik=false;
  for(const n of new Set([...A.keys(),...B.keys()])){
    const d=(B.get(n)||0)-(A.get(n)||0);
    if(d>0.01)return 'mer';
    if(d<-.01)ulik=true
  }
  return ulik?'ulik':'ok'
}

// Bare hovedprogrammet velger filene. Ingen skrivemulighet i denne jobben.
const {parentPort,workerData}=require('node:worker_threads'),fsKopi=require('node:fs');
async function kopiLes({fil,grunn,ute,dag,maks}){
  const info={},iDag=key(Date.now()),P=fsKopi.promises,crypto=require('node:crypto');
  const les=f=>lesData(f,P,crypto,maks).then(x=>x.d);
  let a;
  try{a=await les(grunn);if(!helFil(a))return {svar:'grunnlag'}}catch(e){return {svar:e.message.startsWith('KOPI:')?'grunnlag':'ukjent'}}
  if(!ute)dag=key((await P.stat(fil)).mtimeMs);
  let b;
  try{b=await les(fil)}catch(e){
    const skadet=e.message==='KOPI: skadet'||!ute&&e.message==='KOPI: ukjent';
    return {svar:skadet?'skadet':'ukjent',dag}
  }
  if(!helFil(b))return {svar:ute?'ukjent':'skadet',dag};
  return {svar:kopiDom(a,b,dag<iDag?dag:iDag,info),dag,...info}
}
kopiLes(workerData).then(x=>parentPort.postMessage(x),()=>parentPort.postMessage({svar:'ukjent'}));
