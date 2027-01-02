/* Game Market: linjen på 1 h, Today og 1 week, og lysene på 1 og 5 minutter. Settes inn etter borslive.js av build.py. */
// Linje eller lys, det samme valget på alle periodene. Linjen er vanlig.
let blForm='linje';try{if(localStorage.getItem('altmulig-prisform')==='lys')blForm='lys'}catch{}
const blFormValg=()=>`<div class="ss ikk blv" role="group" aria-label="Show the price as" ${bsMed?'inert':''}>${[['linje','chart-line','Line'],['lys','candles','Candles']].map(([k,i,t])=>`<button data-do="blform" data-id="${k}" aria-pressed="${blForm===k}" aria-label="${t}" data-tip="${t}">${ic(i)}</button>`).join('')}</div>`;
/* ---------- Lysene på 1 og 5 minutter ---------- */
// Hvert lys er 3 sekunder på 1 minutt og 10 på 5 minutter, og begynner der det forrige sluttet. Det siste vokser fram til nå.
const BLLYS={x:3,f:10};
function blLys(T,nå,n,y){
  const b=BLLYS[bsV],w=100/(n+b),fra=nå-T.length+1,B=new Map;T.forEach((p,i)=>{const k=Math.floor((fra+i)/b),l=B.get(k);if(l)l.push(p);else B.set(k,[...i?[T[i-1]]:[],p])});
  return[...B].map(([k,L])=>{const o=L[0],c=L.at(-1),f=c<o?'n':'o',m=(k*b+b/2-(nå-n))*w,t=y(Math.max(o,c));return`<path class="${f}" d="M${nf2(m)} ${nf2(y(Math.max(...L)))}V${nf2(y(Math.min(...L)))}"/><rect class="${f}" x="${nf2(m-b*w*.33)}" y="${nf2(t)}" width="${nf2(b*w*.66)}" height="${nf2(Math.max(.7,Math.abs(y(o)-y(c))))}"/>`}).join('');
}
/* ---------- Linjen på de lengre ---------- */
const bsStrek=()=>blForm!=='lys';
const BLURO={h:.0015,d:.008,w:.014,m:.012,a:.014};
// Det lille draget er for øyet, som på 1 og 5 minutter. Det er likt hver gang, og borte ved enden, så den alltid er prisen nå.
function bsUro(g,R,t,p,slutt){
  const S=(R.L.at(-1)[1]-R.L[0][0])/1e3,s=t/1e3,v=(blBolge(g,s,S/9)*.5+blBolge(g,s,S/31)*.32+blBolge(g,s,S/97)*.18)*Math.max(.012,p*BLURO[R.type])*Math.min(1,(slutt-t)/1e3/(S*.05));return p-10<Math.abs(v)?Math.abs(v):v;
}
function bsPunkter(K,g,R,V){
  const n=V.length,q=Math.max(1,Math.ceil(260/n)),nå=Date.now(),P=[],B=new Map,S=store.sess.filter(x=>x.n===g),ekte=t=>{const k=key(t);if(!B.has(k))B.set(k,nyKurs(k)?prisBane(K,g,k,S,true):null);return B.get(k)};
  let brudd=false;V.forEach((x,i)=>{if(!x){brudd=P.length>0;return}const e=Math.min(x.t1,nå),l=x.t1-x.t0;for(let j=P.length&&V[i-1]?1:0;j<=q;j++){const t=x.t0+(e-x.t0)*j/q;if(knLys(K,g,t,t+1)===null){brudd=P.length>0;continue}const p=x.o+(x.c-x.o)*j/q,b=ekte(t);P.push([(i+(t-x.t0)/l)/n*100,j===q&&e===nå?x.c:b?b(t):p+bsUro(g,R,t,p,nå),brudd]);brudd=false}});return P;
}
// Det som trengs for å flytte enden hvert sekund uten å tegne alt på nytt.
let bljNaa=null;
// Lappen ved prisen nå. Den og tallet over grafen er samme pris, så begge følger prisTikk, også med lys.
const blPris=p=>p<1e3?p.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2}):ett(p);
function bsLinje(P,y,R,n){
  const D=(b,Q=P.at(-1)[2]?P:P.slice(0,-1))=>Q.map(([x,p,ny],i)=>`${ny?b(x,Q[i-1][0]):i?'L':'M'}${nf2(x)} ${nf2(y(p))}`).join('')||`M0 ${nf2(y(P[0][1]))}`,L=D(()=>'M'),F=D((x,f)=>`V100H${nf2(x)}L`),x0=P[0][0];bljNaa={L,F,x0,y,slutt:P.at(-1)[1],x:P.at(-1)[0]};return blFlateTil(bljNaa);
}
const blStier=o=>{const e=`L${nf2(o.x)} ${nf2(Math.max(0,Math.min(100,o.y(o.slutt))))}`;return[`${o.F+e}V100H${nf2(o.x0)}Z`,o.L+e]},blFlateTil=o=>{const[f,d]=blStier(o);return`<path class="blf" d="${f}"/><path class="c" d="${d}"/>`};
// De to strekene blir stående og får bare ny form, så en glidning fra en annen periode går ferdig. Lappen viser det samme tallet som toppen.
function bljTikk(v0){
  const E=$('bsg'),b=E?.querySelector('.bsl b');if(b)b.textContent=blPris(v0);const e=E?.classList.contains('blj')&&E.querySelector('.bsl');if(!e||!bljNaa||E.dataset.fri)return;bljNaa.slutt=v0;const[f,d]=blStier(bljNaa);E.querySelector('.blf').setAttribute('d',f);E.querySelector('path.c').setAttribute('d',d);e.style.top=nf2(Math.max(0,Math.min(100,bljNaa.y(v0))))+'%';
}
// Velger du en annen periode, glir linjen over i den nye, som på de andre sidene (glKurver i bevegelse.js). Linjene kjennes igjen på farge, for fondene bytter rekkefølge. Lys og Live har ikke noe å gli fra.
function bljGli(tegn){
  const les=()=>new Map([...document.querySelectorAll('.bsg:not(.bll)>svg>path:is(.blf,.c)')].map(e=>[e.classList[0]+e.style.stroke,e])),F=glRolig()?[]:[...les()].map(([k,e])=>[k,e.getAttribute('d')]);tegn();if(!F.length)return;
  const N=les(),L=[];for(const[k,fra]of F){const e=N.get(k),d=e?.getAttribute('d');if(!d||d===fra)continue;const a=glPunkter(fra),b=glPunkter(d);if(a&&b&&a.bunn===b.bunn)L.push([e,a,b])}
  for(const[e,a,b]of L)glSpill(e,[{d:`path("${glSti(a)}")`},{d:`path("${glSti(b)}")`}],{duration:380});
  if(L.length)for(const e of document.querySelectorAll('.bsti'))glSpill(e,[{scale:'1 0'},{scale:'1 1'}],{duration:380});
  if(L.length)for(const e of document.querySelectorAll('.bsg:not(.bll)>:is(.hpk,.lvans,.cnpr),.bsg.blj>.bsl>i'))glSpill(e,[{opacity:0},{opacity:0,offset:.6},{opacity:1}],{duration:480,easing:'linear'});
}
const BLJDO={blform:k=>{blForm=k;bsHusk('prisform',k);draw()}};
