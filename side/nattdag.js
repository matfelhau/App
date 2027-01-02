/* Dagen på Overview varer til du har vært borte fra PC-en i tre timer, ikke til midnatt. Settes inn foran start.js av build.py. */
// Valgt av Mathias 2.1.2027 (ho-natten). Gjelder bare det Overview viser. De lagrede dagene, dager på rad, League og alt annet følger datoen.
// Mens medNatt går, er dag 0 i går, og timene etter midnatt ligger etter 23: 24 er 00, 25 er 01. ntPaa (i start.js) er hvor mange timer dagen har da, ellers 0.
let ntLiv={};
// Har du vært i gang siden i går uten tre timer borte? En økt PC-en var i bruk, kan ha pauser.
function ntSiden(){
  if(!loaded||demo)return false;const m=+dayAt(0),nå=Date.now(),L=(store.pc||[]).slice(-400).filter(x=>Array.isArray(x)&&x[1]>=x[0]).sort((a,b)=>b[0]-a[0]);let s=nå;
  for(const[a,b]of L){if(s-b>=108e5)return false;s=Math.min(s,a);if(s<m)return mins(1)>=1}return false;
}
// Dagen i går og det som er kommet til i dag, som én dag.
function ntDagen(I,D,n){
  const P={...I},av=(dayAt(0)-dayAt(1))/1e3,rad=(a,b)=>Array.from({length:n},(_,i)=>(i<24?a?.[i]:b?.[i-24])||0),sek=f=>{const R={};for(const[x,s]of[[I[f],0],[D[f],av]])for(const k in x||{})if(Array.isArray(x[k]))R[k]=[...(has(R,k)?R[k]:[]),...x[k].map(v=>v+s)];return R};
  P.a={...I.a};for(const k in D.a||{})P.a[k]=(has(P.a,k)?P.a[k]:0)+D.a[k];P.h=rad(I.h,D.h);
  if(I.t||D.t){P.t={};for(const k of new Set([...Object.keys(I.t||{}),...Object.keys(D.t||{})]))P.t[k]=rad(I.t&&has(I.t,k)?I.t[k]:0,D.t&&has(D.t,k)?D.t[k]:0)}
  if(I.f&&(D.f||!D.a))P.f=sek('f');else delete P.f;if(I.akt||D.akt){P.akt=sek('akt');P.ak={...I.ak,...D.ak}}return P;
}
// Alt går i ett strekk, så ingenting annet i MAYA ser det, og ingenting kan lagres imens. n er 0 for de ekte dagene, også når medNatt alt er i gang.
function ntBytt(n,days,f){
  const foer=[ntPaa,store.days,bibBuf,LIV,loaded,dnFra,dnTil,dnSett,dnSone,dnNk,dnTilD,dnDagT];
  ntPaa=n;store.days=days;bibBuf={B:null,M:new Map};dnFra=dnTil=0;loaded=false;
  try{return f()}finally{[ntPaa,store.days,bibBuf,LIV,loaded,dnFra,dnTil,dnSett,dnSone,dnNk,dnTilD,dnDagT]=foer}
}
let ntEkte=null;
function medNatt(f){
  if(ntPaa||ntEkte||page!=='oversikt'||heVis||!ntSiden())return f();
  const D=store.days,i=key(dayAt(1)),n=25+new Date().getHours();ntEkte=D;
  try{return ntBytt(n,{...D,[i]:ntDagen(D[i],D[key(Date.now())]||{},n)},()=>{LIV=ntLiv;return f()})}finally{ntEkte=null}
}
// De ekte dagene igjen, midt i medNatt.
const utenNatt=f=>ntPaa?ntBytt(0,ntEkte,f):f();
// Dager på rad følger datoen. Spilte du i går, er rekken den samme som før midnatt, og den nye dagen kommer når den begynner.
const ntRekke=f=>!ntPaa?f():utenNatt(()=>mins(1,'c:Spill')>=1)?ntBytt(24,ntEkte,f):utenNatt(f);
/* ---------- Timene ---------- */
const dgN=k=>ntPaa&&!k?ntPaa:24,dgH=()=>new Date().getHours()+(ntPaa?24:0),ntTime=(k,t)=>{const d=new Date(t);return d.getHours()+d.getMinutes()/60+(ntPaa&&!k&&key(t)===key(Date.now())?24:0)};
// En tidligere dag som dagen måles mot, får med de samme timene etter midnatt.
const ntTimer=(k,c)=>{const T=timerFor(k,c);return ntPaa&&T&&k?[...T,...(timerFor(k-1,c)||Array(24).fill(0)).slice(0,ntPaa-24)]:T},
  ntProg=k=>{if(!ntPaa||!k)return progTimer(k);const M=new Map(progTimer(k).map(([n,o])=>[n,Array.from({length:ntPaa},(_,i)=>i<24&&o[i]||0)]));for(const[n,o]of progTimer(k-1)){const T=M.get(n)||M.set(n,Array(ntPaa).fill(0)).get(n);for(let i=24;i<ntPaa;i++)T[i]=o[i-24]||0}return[...M]};
