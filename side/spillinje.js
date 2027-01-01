/* Spillet som er åpent: hvilket det er, tiden som teller, og merkelappene. Brikken øverst ligger i brikke.js. Settes inn foran start.js av build.py. */
// Er MAYA foran, måles ikke spillet. Er det fortsatt åpent, er det likevel spillet du holder på med.
function aapentSpill(){
  const G=naaSpill();if(G?.nå)return G;
  // Også et spill som nettopp er startet, og har stått foran i under ett minutt.
  let o=null;const t=Date.now()-432e5;if(!demo)for(const x of maalteOkter())if(x.e>t&&(!o||x.e>=o.e)&&catOf(x.n)==='Spill'&&(x.m>=1||kjorer(medNavn(x.n))))o=x;return o&&Date.now()-o.e<432e5&&Date.now()>=o.e&&kjorer(medNavn(o.n))?{n:o.n,m:o.m,nå:true,o}:null;
}
// Tiden teller selv mellom målingene, og går aldri tilbake når den neste kommer.
let NSEK=null;
function naaSek(G){
  // Når MAYA kommer foran, står klokka på det siste den viste.
  if(!playing())return Math.floor(NSEK&&NSEK.n===G.n&&NSEK.v>G.m*60&&NSEK.v-G.m*60<15?NSEK.v:G.m*60+1e-4);const nå=Date.now(),s=G.m*60+(demo?0:Math.max(0,Math.min(12,(nå-last)/1e3)));let v=s;
  if(NSEK&&NSEK.n===G.n&&!demo){const vist=NSEK.v+(nå-NSEK.at)/1e3;if(vist>v&&vist-v<6)v=vist}NSEK={n:G.n,v,at:nå};return Math.floor(v+1e-4);
}
const naaTid=G=>{const s=naaSek(G);return`<span class="ntid ${s<3600?'u':''} ${playing()?'':'staar'}" role="timer" aria-label="${dur(Math.floor(s/60))}" style="--fra:${s}"></span>`};
/* ---------- Det store feltet ---------- */
// Merkelappene du bruker mest i dette spillet, og den som er valgt.
function naaMerker(G){
  const x=G.o||store.sess.findLast(x=>x.s<=Date.now()&&x.n===G.n);if(!x||x.s>Date.now()||!spor(G.n)||G.m>=1&&Date.now()-x.e>432e5)return'';
  const N=new Map;for(const y of maalteOkter())if(y.n===G.n&&y.k)N.set(y.k,(N.get(y.k)||0)+1);const A=merkerFor(G.n),T=[...A].sort((a,b)=>(N.get(b)||0)-(N.get(a)||0)).slice(0,3);
  return`<div class="nmr" role="group" aria-label="What are you doing?">${[...new Set([...T,...(x.k?[x.k]:[])])].map(t=>`<button data-do="merk" data-id="${mid(x,t)}" aria-pressed="${x.k===t}">${esc(t)}</button>`).join('')}<button class="ikon" data-do="merkalle" data-id="${mid(x)}" aria-label="All tags" title="All tags" aria-haspopup="menu">${ic('plus')}</button></div>`;
}
const NADO={tilspillet:n=>hopp(n),naabilde:n=>velgBilde(medNavn(n)),
  merkalle:id=>{const x=merkOkt(id),r=document.querySelector('.nmr [data-do=merkalle]')?.getBoundingClientRect();if(!x||!r||venterPåFil())return;meny([...merkerFor(x.n).map(t=>['',t,()=>settMerk(x,x.k===t?'':t),{paa:x.k===t}]),null,['plus','New tag',()=>DO.nymerk(JSON.stringify([x.s,x.n]))]],r.left,r.bottom+6)}};
