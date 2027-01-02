/* Sessions, Month: dagen du har valgt, i feltet til høyre for måneden. Måneden blir stående. Settes inn foran start.js av build.py. */
// Det som ikke er spill den dagen, etter type, med den samme fargen som ellers i MAYA.
function mdgUtenom(k){
  const M=new Map;for(const[n,m]of Object.entries(store.days[k]?.a||{})){const c=catOf(n);if(m>=1&&c!=='Spill'&&c!==HIDE)M.set(c,(M.get(c)||0)+m)}const T=rank(M),s=add(T.map(t=>t[1]));if(s<1)return'';
  return`<div class="mdgu"><div class="t"><b>Outside games</b><b>${dur(s)}</b></div><div class="mdgb" aria-hidden="true">${T.map(([c,m])=>`<i style="flex:${m.toFixed(2)};background:${typeFarge(c)}"></i>`).join('')}</div>${T.map(([c,m])=>`<p><i style="background:${typeFarge(c)}"></i><span>${esc(visT(c))}</span><span class="m">${dur(m)}</span></p>`).join('')}<button class="lnk" data-do="eodag" data-id="${k}">Open on Overview</button></div>`;
}
// D er øktene per dag, og L alle som vises. Har du slettet den siste økta, står Undo her.
function mdgSide(D,L){
  const Q=D.get(apen),S=Q.map(heleOkt),pg=L.map(heleOkt).find(pagar),na=x=>x===pg,rek=rekorder(),s=delSum(Q);
  return`<aside class="mdd mdgs"><div class="mdgt"><div><h2>${fmt(from(apen),{weekday:'long',day:'numeric',month:'long',...(apen.startsWith(iAar())?{}:{year:'numeric'})})}</h2><strong>${Q.length?dur(s):'–'}</strong></div><button class="bt uten ikon liten" data-do="mdglukk" aria-label="Close the day" title="Close">${ic('x')}</button></div>
  <div class="ud">${dagRader(apen,[...S].reverse(),x=>oktRad(x,na,rek),na)}${slettRad(apen)}${S.length?kveldBoks(apen):''}</div>${mdgUtenom(apen)}</aside>`;
}
// Står dagen under måneden, som på et smalt vindu, rulles den fram. Ellers står siden stille.
const mdgSyn=()=>{const d=document.querySelector('.mdgs'),m=document.querySelector('.mdv>div');if(d&&m&&d.getBoundingClientRect().top>=m.getBoundingClientRect().bottom-1)oktSyn(d)};
function mdgVelg(k,fokus=false){apen=k;rettV='';oktMrk='';draw();if(fokus)document.querySelector(`.odr [data-do=mndag][data-id="${fokus}"]`)?.focus({preventScroll:true})}
// Piltastene går til dagen før og etter med spill i måneden, og Escape gir måneden tilbake. Er en økt åpen i panelet, hører tastene til der.
addEventListener('keydown',e=>{
  const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d&&e.key!=='Escape'||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||page!=='okter'||oktV!=='mnd'||!apen||opnSynes()||$('dlg').open||$('smeny')||gApen||vApen||document.querySelector('dialog[open],select:open'))return;
  const t=e.target;if(t!==document.body&&t!==document.documentElement&&!t.closest?.('.mdv')||t.closest?.('input,textarea,select'))return;
  if(!d){e.preventDefault();return mdgVelg('',apen)}
  const K=[...document.querySelectorAll('.odr [data-do=mndag]')].map(b=>b.dataset.id),k=K[K.indexOf(apen)+d];e.preventDefault();if(k){mdgVelg(k,k);mdgSyn()}
});
const MDGDO={mdglukk:()=>mdgVelg('',apen)};
