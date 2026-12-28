/* Game Market: linjen på 1 h, Today og 1 week, og lysene på 1 og 5 minutter. Settes inn etter borslive.js av build.py. */
// Linje eller lys på 1 og 5 minutter. Linjen er vanlig.
let blForm='linje';try{if(localStorage.getItem('altmulig-prisform')==='lys')blForm='lys'}catch{}
const blFormValg=()=>`<div class="ss ikk blv" role="group" aria-label="Show the price as" ${blPaa()?'':'inert'}>${[['linje','chart-line','Line'],['lys','candles','Candles']].map(([k,i,t])=>`<button data-do="blform" data-id="${k}" aria-pressed="${blForm===k}" aria-label="${t}" data-tip="${t}">${ic(i)}</button>`).join('')}</div>`;
/* ---------- Lysene på 1 og 5 minutter ---------- */
// Hvert lys er 3 sekunder på 1 minutt og 10 på 5 minutter, og begynner der det forrige sluttet. Det siste vokser fram til nå.
const BLLYS={x:3,f:10};
function blLys(T,nå,n,y){
  const b=BLLYS[bsV],w=100/(n+b),fra=nå-T.length+1,B=new Map;T.forEach((p,i)=>{const k=Math.floor((fra+i)/b),l=B.get(k);if(l)l.push(p);else B.set(k,[...i?[T[i-1]]:[],p])});
  return[...B].map(([k,L])=>{const o=L[0],c=L.at(-1),f=c<o?'n':'o',m=(k*b+b/2-(nå-n))*w,t=y(Math.max(o,c));return`<path class="${f}" d="M${nf2(m)} ${nf2(y(Math.max(...L)))}V${nf2(y(Math.min(...L)))}"/><rect class="${f}" x="${nf2(m-b*w*.33)}" y="${nf2(t)}" width="${nf2(b*w*.66)}" height="${nf2(Math.max(.7,Math.abs(y(o)-y(c))))}"/>`}).join('');
}
/* ---------- Linjen på de lengre ---------- */
// Prisen faller litt og litt når du ikke spiller, så lys på en halvtime ble bare røde streker etter hverandre. Da er det en linje i stedet.
const bsStrek=(R,V,spenn)=>R.type!=='m'&&R.type!=='a'||(E=>E.filter(x=>Math.abs(x.c-x.o)<spenn*.035).length>E.length*.5)(V.filter(Boolean));
const BLURO={h:.0015,d:.008,w:.014,m:.012,a:.014};
// Det lille draget er for øyet, som på 1 og 5 minutter. Det er likt hver gang, og borte ved enden, så den alltid er prisen nå.
function bsUro(g,R,t,p,slutt){
  const S=(R.L.at(-1)[1]-R.L[0][0])/1e3,s=t/1e3,v=(blBolge(g,s,S/9)*.5+blBolge(g,s,S/31)*.32+blBolge(g,s,S/97)*.18)*Math.max(.012,p*BLURO[R.type])*Math.min(1,(slutt-t)/1e3/(S*.05));return p-10<Math.abs(v)?Math.abs(v):v;
}
function bsPunkter(K,g,R,V){
  const n=V.length,q=Math.max(1,Math.ceil(260/n)),nå=Date.now(),P=[],B=new Map,S=store.sess.filter(x=>x.n===g),ekte=t=>{const k=key(t);if(!B.has(k))B.set(k,nyKurs(k)?prisBane(K,g,k,S):null);return B.get(k)};
  V.forEach((x,i)=>{if(!x)return;const e=Math.min(x.t1,nå),l=x.t1-x.t0;for(let j=P.length?1:0;j<=q;j++){const t=x.t0+(e-x.t0)*j/q,p=x.o+(x.c-x.o)*j/q,b=ekte(t);P.push([(i+(t-x.t0)/l)/n*100,j===q&&e===nå?x.c:b?b(t):p+bsUro(g,R,t,p,nå)])}});return P;
}
// Det som trengs for å flytte enden hvert sekund uten å tegne alt på nytt.
let bljNaa=null;
function bsLinje(P,y,R,n){
  const L=P.slice(0,-1).map(([x,p],i)=>`${i?'L':'M'}${nf2(x)} ${nf2(y(p))}`).join('')||`M0 ${nf2(y(P[0][1]))}`,x0=P[0][0];bljNaa={L,x0,y,slutt:P.at(-1)[1],x:P.at(-1)[0]};return blFlateTil(bljNaa);
}
const blFlateTil=o=>{const d=`${o.L}L${nf2(o.x)} ${nf2(Math.max(0,Math.min(100,o.y(o.slutt))))}`;return`<path class="blf" d="${d}V100H${nf2(o.x0)}Z"/><path class="c" d="${d}"/>`};
function bljTikk(v0){
  const E=$('bsg'),e=E?.classList.contains('blj')&&E.querySelector('.bsl');if(!e||!bljNaa||E.dataset.fri)return;bljNaa.slutt=v0;E.querySelector('svg').innerHTML=blFlateTil(bljNaa);e.style.top=nf2(Math.max(0,Math.min(100,bljNaa.y(v0))))+'%';
}
const BLJDO={blform:k=>{blForm=k;bsHusk('prisform',k);draw()}};
