/* Sessions, Month: dagen du velger og dagene du drar over, i feltet til høyre for måneden. Settes inn foran start.js av build.py. */
// odmV er den første og den siste dagen du dro over. odmTa er draget som pågår, og odmLag lager feltet for dagene uten å tegne siden på nytt.
let odmV=null,odmTa=null,odmLag=null,odmStopp=false;
const odmNull=()=>{odmV=null;odmTa=null},odmMed=k=>!!odmV&&k>=odmV[0]&&k<=odmV[1],odmRuter=()=>[...document.querySelectorAll('.odr [data-odm]')];
// «18 to 27 December», og begge månedene når dagene ligger i hver sin.
function odmSpenn(a,b){
// Året står over måneden.
  const u={day:'numeric',month:'long'};
  return a===b?fmt(from(a),{weekday:'long',...u}):a.slice(0,7)===b.slice(0,7)?`${+a.slice(8)} to ${fmt(from(b),u)}`:`${fmt(from(a),u)} to ${fmt(from(b),u)}`;
}
const odmTopp=(tekst,min,under='')=>`<div class="odmt"><div><span class="m" role="status">${tekst}</span><strong>${min>=.5?dur(min):'0 min'}</strong></div><button class="bt uten ikon" data-do="odmlukk" aria-label="Back to the month" data-tip="Back to the month">${ic('x')}</button></div>${under?`<span class="m">${under}</span>`:''}`;
// Raden i feltet kan det samme som raden i den åpne dagen: åpne økta, starte spillet, rette slutten, merke og slette.
const odmRad=(x,na,rek)=>oktRad(x,na,rek).replace(/–(?=[^<]*<\/button>)/,' to ');
// Det du gjorde utenom spillene, etter type.
function odmUten(k){
  const M=new Map;for(const[n,m]of Object.entries(store.days[k]?.a||{})){const c=catOf(n);if(c!=='Spill'&&c!==HIDE&&m>=1)M.set(c,(M.get(c)||0)+m)}
  const R=rank(M);if(!R.length)return'';const farge=c=>hueC(c)==='ga'?'var(--mut)':`var(--${hueC(c)})`;
  return`<button class="odmu" data-do="eodag" data-id="${k}" data-tip="Open the day on Overview"><b>Outside games</b><span>${dur(add(R.map(r=>r[1])))}</span></button><div class="odms" aria-hidden="true">${R.map(([c,m])=>`<i style="flex:${Math.round(m)} 1 0;background:${farge(c)}"></i>`).join('')}</div><div class="odmf">${R.map(([c,m])=>`<i style="background:${farge(c)}"></i><span class="el">${esc(visT(c))}</span><span class="m">${dur(m)}</span>`).join('')}</div>`;
}
function odmDag(D,L){
  const pg=L.map(heleOkt).find(pagar),na=x=>x===pg,S=D.get(apen).map(heleOkt),rek=rekorder();
  return`<aside class="odmd">${odmTopp(odmSpenn(apen,apen),delSum(D.get(apen)))}<div class="ud">${S.length?dagRader(apen,S,x=>odmRad(x,na,rek),na):''}${slettRad(apen)}${S.length?kveldBoks(apen):''}</div>${odmUten(apen)}</aside>`;
}
function odmFlere(D){
  const[a,b]=odmV,N=until(b)-until(a)+1,V=[];for(const[k,Q]of D)if(odmMed(k))V.push(...Q);const G=perSpill(V),sum=delSum(V);
  return`<aside class="odmd">${odmTopp(odmSpenn(a,b),sum,`${fl(N,'day')}, ${fl(antOkter(V),'session')}${sum>=.5?`, ${dur(sum/N)} a day`:''}`)}${G.length?`<div class="odl">${G.slice(0,12).map(([n,m])=>odmSpill(n,m,G[0][1])).join('')}</div>${G.length>12?`<span class="m">and ${fl(G.length-12,'more game','more games')}</span>`:''}`:''}</aside>`;
}
const odmSpill=(n,m,mest)=>`<div style="--q:${spillfarge(n)}">${ico(n)}<span><span><b class="el">${tilSpill(n)}</b><span>${dur(m)}</span></span>${bar(m/mest*100)}</span></div>`;
// Feltet i måneden: dagene du dro over, dagen du valgte, eller måneden selv. fra og til er dagene som vises.
function odmFelt(D,L,fra,til,hele){
  if(odmV&&(odmV[0]<fra||odmV[1]>til))odmNull();
  odmLag=()=>odmFlere(D);return odmV?odmFlere(D):apen&&D.has(apen)?odmDag(D,L):hele;
}
// Mens du drar, byttes bare feltet og merkingen av dagene.
function odmVis(){
  const e=document.querySelector('.mdv>aside');if(!e||!odmV||!odmLag)return;e.outerHTML=odmLag();
  document.querySelector('.odr').classList.add('odmv');for(const r of odmRuter()){r.classList.toggle('med',odmMed(r.dataset.odm));if(r.dataset.do)r.setAttribute('aria-pressed',odmMed(r.dataset.odm))}
}
const odmSett=(a,b)=>{odmV=a<b?[a,b]:[b,a];apen='';rettV='';oktMrk=''};
const odmKan=()=>page==='okter'&&oktV==='mnd'&&!$('dlg').open&&!$('smeny');
document.addEventListener('pointerdown',e=>{odmStopp=false;odmTa=null;const r=e.button||e.shiftKey||e.ctrlKey||e.pointerType==='touch'||!odmKan()?null:e.target.closest?.('.odr [data-odm]');if(r)odmTa={fra:r.dataset.odm,til:r.dataset.odm,igang:false}});
document.addEventListener('pointermove',e=>{
  if(!odmTa)return;if(!(e.buttons&1)){odmTa=null;return}
  const k=document.elementFromPoint(e.clientX,e.clientY)?.closest('.odr [data-odm]')?.dataset.odm;if(!k||k===odmTa.til)return;
  odmTa.til=k;odmTa.igang=true;odmSett(odmTa.fra,k);getSelection()?.removeAllRanges();odmVis();
});
document.addEventListener('pointerup',()=>{if(!odmTa)return;const t=odmTa;odmTa=null;if(!t.igang)return;odmStopp=true;if(odmV[0]===odmV[1]){apen=odmV[0];odmV=null}draw();$('tip').hidden=true});
document.addEventListener('click',e=>{
  // Klikket som følger etter et drag, er ikke et valg.
  if(odmStopp){odmStopp=false;e.stopPropagation();e.preventDefault();return}
  if(!odmKan())return;const r=e.target.closest?.('.odr [data-odm]');
  if(r&&e.shiftKey){e.stopPropagation();e.preventDefault();const k=r.dataset.odm,a=odmV?odmV[0]:apen||k;if(a===k)return;odmSett(a,k);draw();return}
  if(odmV&&!r&&e.target.closest?.('#view')&&!e.target.closest('.mdv>aside,[data-do=mndbla]')){odmNull();draw()}
},true);
// Piltastene går til neste dag med økter. Med Shift tas dagene med.
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented||!odmKan()||!apen&&!odmV||e.target.closest?.('input,textarea,select,.bpn'))return;
  if(e.key==='Escape'){e.preventDefault();MDGDO.odmlukk();return}
  const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;const R=odmRuter().map(r=>r.dataset.odm);
  if(e.shiftKey){const a=odmV?odmV[2]||odmV[0]:apen,b=odmV?odmV[0]===a?odmV[1]:odmV[0]:apen,n=R[R.indexOf(b)+d];e.preventDefault();if(!n)return;odmSett(a,n);odmV[2]=a;draw();return}
  if(odmV)return;const K=odmRuter().filter(r=>r.dataset.do).map(r=>r.dataset.odm),n=K[K.indexOf(apen)+d];e.preventDefault();if(!n)return;
  apen=n;rettV='';oktMrk='';draw();document.querySelector(`.odr [data-odm="${n}"]`)?.focus({preventScroll:true});
});
addEventListener('hashchange',odmNull);
const MDGDO={odmlukk:()=>{const k=odmV?.[0]||apen;odmNull();apen='';rettV='';oktMrk='';draw();document.querySelector(`.odr button[data-odm="${k}"]`)?.focus({preventScroll:true})}};
