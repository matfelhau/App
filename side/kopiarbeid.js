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
  for(const x of s.sess||[])if(key(x.e)<til)legg('økter '+x.n);
  for(const x of s.gacha||[])for(const f of ['hd','hu'])for(const [k,v]of Object.entries(x[f]||{}))if(k<til)legg(f+' '+x.n,v);
  return t
}
function kopiDom(tekst,naa,dag,ute,info){
  const les=t=>{try{const d=JSON.parse(t);return erObj(d)&&erObj(d.days)&&helFil(d)?d:null}catch(e){if(e instanceof SyntaxError)return null;throw e}};
  const a=les(naa);if(!a)return 'grunnlag';
  if(ute&&tekst===null)return 'skadet';
  const b=les(tekst);if(!b)return ute?'ukjent':'skadet';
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
function kopiLes({fil,grunn,ute}){
  const info={},iDag=key(Date.now()),naa=fsKopi.readFileSync(grunn,'utf8');
  if(ute){
    const x=JSON.parse(ute),dag=x.n?.slice(5,15)||iDag;
    return {svar:kopiDom(x.skadet?null:JSON.stringify(x.d),naa,dag<iDag?dag:iDag,true,info),dag,...info}
  }
  const dag=key(fsKopi.statSync(fil).mtimeMs),t=fsKopi.readFileSync(fil,'utf8');
  return {svar:kopiDom(t,naa,dag<iDag?dag:iDag,false,info),dag,...info}
}
try{parentPort.postMessage(kopiLes(workerData))}catch{parentPort.postMessage({svar:'ukjent'})}
