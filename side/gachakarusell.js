/* Karusellen på Gacha: ett åpent kort, og resten av spillene smale ved siden av (ga-karusell A, valgt av Mathias 2.1.2027). Settes inn foran start.js av build.py. */
/* ---------- Hvilket som er åpent ---------- */
// Opp til tre spill får plass som hele kort. Da er det ingenting å bla i.
const GKRMIN=4,GKRHUSK='altmulig-gachaapen',gkrPaa=N=>N.length>=GKRMIN&&!gsmPaa();
let gkrValgt=(()=>{try{return localStorage.getItem(GKRHUSK)||''}catch{return''}})(),gkrRull=0,gkrKlar=false;
// Er det huskede spillet borte fra raden, er det første åpent. Det huskes likevel, til det er tilbake.
// Skriver du i ringen på et kort, er det det som er åpent, også når et nytt spill dukker opp.
const gkrAapen=N=>N.find(n=>n===gqiN)||N.find(n=>likt(n)===likt(gkrValgt))||N[0];
/* ---------- Det smale kortet ---------- */
const gkrNaar=e=>{const t=gqFullT(e);return t.replace(/^Full (?=.)/,'').replace('tomorrow',fmt(e.full,{weekday:'short'}))};
function gkrSmal(n){
  const x=gqX(n),I=gqValg(n,x),e=gqEnergi(n,x,I),UL=gqUkeL(n,x,I),F=gqFerdig(n,x,I,UL),fy=e?null:gqFylt(n,x,I),y=medNavn(n),ps=gqPause(n),har=!ps&&e&&e.v!==null;VIST.set(y.id,y);
  const tom=i=>`<div class="gqr gqr0"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/></svg>${ic(i)}</div>`,hake=(k,t,under,L)=>gqHake(n,k,F[k],under,true,false,L).replace('</i>',`</i><span aria-hidden="true">${t}</span>`);
  return`<button class="gkrk" data-do="gkrvelg" data-id="${esc(n)}" aria-label="${esc(`Open ${vis(n)}${har?`, ${e.navn} ${nf(e.naa)} of ${nf(e.tak)}, ${gqFullT(e)}`:ps?', on a break':fy?`, ${fy.T}`:''}`)}"><span class="gkrh" style="--t:${spillTone(y)}">${spillPynt(y)}${spillIko(y)}<b>${esc(visX(y))}</b></span><span class="gkre">${har?`${gqRing(e)}<small class="${gqSnart(e)?'us':''}">${gkrNaar(e)}</small>`:ps?`${tom('pause')}<small>On a break</small>`:fy?`${tom('clock')}<small>${fy.T}</small>`:`${tom('zap')}<small>&nbsp;</small>`}</span></button>${hake('d','Dailies',gqDagT(I)).replace('<button',ps?'<button inert':'<button')}${I.uk===null?'<span class="gqh"></span>':hake('u','Weeklies',UL.length?gqUkeDel(UL):gqUkeT(I),UL).replace('<button',ps?'<button inert':'<button')}`;
}
function gkrDel(N,M){
  const å=gkrAapen(N);queueMicrotask(()=>gkrKlar||gkrPlass());gkrKlar=false;
  return`<section class="gqs3"><ul class="gkr" aria-label="Your games">${N.map(n=>n===å?`<li class="gkra" data-gkr="${esc(n)}" tabindex="-1" aria-label="${esc(vis(n))}">${gqKort(n,M)}</li>`:`<li class="gkrs${gqPause(n)?' gkrps':''}" data-gkr="${esc(n)}">${gkrSmal(n)}</li>`).join('')}</ul></section>`;
}
/* ---------- Plassen ---------- */
// Får ikke alle plass, er bredden slik at det neste kortet titter halvt fram i kanten. Da ser du at det er flere.
function gkrPlass(){
  gkrKlar=true;const r=document.querySelector('.gkr');if(!r?.clientWidth)return;const igjen=r.clientWidth-446,n=r.children.length-1,ruller=igjen<n*92;
  r.style.setProperty('--gkrb',ruller?igjen/(Math.max(1,Math.round(igjen/92-.5))+.5)-8+'px':'0px');r.classList.toggle('rull',ruller);r.scrollLeft=gkrRull;
}
const gkrSynlig=(r,e)=>{const a=e.offsetLeft,luft=r.classList.contains('rull')?40:0;return Math.max(0,Math.min(r.scrollWidth-r.clientWidth,a-luft<r.scrollLeft?a-luft:Math.max(r.scrollLeft,a+e.offsetWidth+luft-r.clientWidth)))};
addEventListener('resize',()=>page==='gacha'&&gkrPlass());
document.addEventListener('scroll',e=>{if(e.target.matches?.('.gkr'))gkrRull=e.target.scrollLeft},true);
/* ---------- Å bytte ---------- */
// Kortene glir fra bredden og plassen de hadde til den de får, så raden flytter seg som én ting.
function gkrVelg(n){
  const rad=()=>document.querySelector('.gkr'),r0=rad();if(!r0)return;const ro=glRolig(),før=ro?null:new Map([...r0.children].map(e=>[e.dataset.gkr,e.offsetWidth]));
  gkrValgt=n;gqFlere=gqiN='';const x=r0.scrollLeft;try{localStorage.setItem(GKRHUSK,n)}catch{}draw();gkrRull=x;gkrPlass();
  const r=rad(),å=r?.querySelector('.gkra');if(!å)return;r.scrollLeft=gkrRull=gkrSynlig(r,å);const dx=r.scrollLeft-x;å.focus({preventScroll:true});
  if(før)for(const e of r.children){const b=e.offsetWidth,f=før.get(e.dataset.gkr)||b;if(dx||Math.abs(f-b)>1)glSpill(e,[{flex:`0 0 ${f}px`,transform:`translateX(${dx}px)`},{flex:`0 0 ${b}px`,transform:'none'}],{duration:280,easing:GLSTOR})}
}
// Piltastene går til spillet ved siden av, fra hvor som helst i raden.
document.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest?.('input,select,textarea,[contenteditable],[role=dialog],[role=menu]'))return;
  const r=e.target.closest?.('.gkr');if(!r)return;e.preventDefault();const K=[...r.children],i=K.findIndex(k=>k.matches('.gkra'))+(e.key==='ArrowRight'?1:-1);if(K[i])gkrVelg(K[i].dataset.gkr);
});
Object.assign(GQDO,{gkrvelg:gkrVelg});
