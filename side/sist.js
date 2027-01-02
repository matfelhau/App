/* Det sidene hentet sist, så de står der med en gang når de åpnes, også etter at MAYA er startet på nytt. Settes inn foran start.js av build.py. */
// Regelen fra Mathias (31.12.2026): ingen side skal vente på noe som er hentet før. Den viser det gamle, henter nytt i bakgrunnen, og bytter det ut når svaret er her.
// {v: 1, D: {nøkkel: [når, svaret]}} i localStorage, så det kan leses før første tegning. Bare det som kan hentes på nytt. Aldri sangtekster, chatter eller nøkler. Går med «Delete everything».
const SIST='altmulig-sist',SISTMAKS=4e5;let sistD=null,sistT=0;
function sistLes(){if(sistD)return sistD;sistD=new Map;try{const o=JSON.parse(localStorage.getItem(SIST)||'null');if(o?.v===1&&loggObj(o.D))for(const[k,r]of Object.entries(o.D))if(Array.isArray(r)&&r[0]>0&&r[1]&&typeof r[1]==='object')sistD.set(k,r)}catch{}return sistD}
const sistTa=(k,maks=Infinity)=>{if(!own||demo)return null;const r=sistLes().get(k);return r&&alderNaa(r[0])<maks?r[1]:null};
function sistGjem(k,v){if(!own||demo||pauset||!v)return;const M=sistLes();M.delete(k);M.set(k,[Date.now(),v]);if(!sistT)sistT=setTimeout(sistSkriv,2e3)}
function sistGlem(k){if(sistLes().delete(k))sistSkriv()}
// Blir det for mye, ryker det som ble hentet for lengst siden.
function sistSkriv(){
  clearTimeout(sistT);sistT=0;let sum=0;const L=[];for(const r of[...sistLes()].reverse()){const n=JSON.stringify(r).length;if(sum+n>SISTMAKS)continue;sum+=n;L.unshift(r)}
  try{localStorage.setItem(SIST,JSON.stringify({v:1,D:Object.fromEntries(L)}))}catch{}
}
const sistTom=()=>{clearTimeout(sistT);sistT=0;sistD=new Map};
// Når dataene er lest, settes det som manglet. Er noe ødelagt, hentes det som om det var første gang.
function sistInn(){
  miSist();gqLestInn();const tekst=x=>typeof x==='string',tall=Number.isFinite,liste=(L,f)=>Array.isArray(L)&&L.every(f);
  const gyldig={
    teamene:v=>liste(v.L,x=>Array.isArray(x)&&tekst(x[0])&&has(ATST,x[1])&&tekst(x[2])&&tall(x[3]))&&(v.J===undefined||liste(v.J,x=>Array.isArray(x)&&tekst(x[0])&&x.slice(1,4).every(tall)&&typeof x[4]==='boolean')),
    lagrene:v=>liste(v,x=>Array.isArray(x)&&tekst(x[0])&&tekst(x[1])&&SKRE.test(x[1])),
    faste:v=>liste(v.L,x=>loggObj(x)&&tekst(x.id)&&x.id&&(x.k==='c'||x.k==='x'))&&loggObj(v.R)&&(v.feil===undefined||liste(v.feil,k=>k==='c'||k==='x')),
    utenmappe:v=>liste(v.w,tekst),
    gratis:v=>liste(v,x=>loggObj(x)&&tekst(x.n)&&tekst(x.id)&&tekst(x.u)&&tall(x.d)),
    grok:v=>liste(v.F,gnEr),
    torn:v=>tall(v.t)&&v.t>0&&loggObj(v.b)&&Object.values(v.b).every(b=>b===null||liste(b,tall)&&b.length===5)&&[v.c,v.r,v.f,v.p].every(o=>o==null||loggObj(o))&&(!v.o||loggObj(v.o)&&liste(v.o.p,loggObj))
  };
  const inn=(k,mangler,f,maks)=>{if(!mangler)return;const v=sistTa(k,maks);if(v)try{if(!gyldig[k](v))return sistGlem(k);f(v)}catch{sistGlem(k)}};
  inn('teamene',!ATL,atTa);inn('lagrene',!SKR,skTa);inn('faste',!ayJobbLest,ayTa);inn('utenmappe',!IDEMAPPE.size,v=>{for(const w of v.w)IDEMAPPE.set(w,'')});inn('gratis',!GRATIS,v=>{GRATIS=gratisRens(v)});inn('grok',!GN.length,v=>{GN=v.F;GNAT=v.at>0?v.at:0});
  inn('torn',!tnD&&tnHar!==false&&tnVent(),v=>{tnEst(v);tnD=v;tnSist=v.t;tnGml=true},1728e5);
}
