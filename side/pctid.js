/* PC time: menyene over grafen og listen, og tiden dag for dag for hvert program. Settes inn foran start.js av build.py. */
const TIKON={Spill:'gamepad-2',Video:'video',AI:'sparkles',Nett:'globe',Prat:'message-circle',Musikk:'music'};
// Målte MAYA alt før perioden begynte, er den tom fordi PC-en ikke ble brukt, og ikke fordi MAYA er ny.
const pcTomTid=()=>age()>=pB()+len()?'The PC wasn’t used in this period.':'';
/* ---------- Én meny over grafen og én over listen (Mathias valgte A 2.1.2027, ti-ropc) ---------- */
const pcMenyKnapp=(gjor,t,navn,id='')=>`<button class="bt" ${id?`id="${id}" `:''}data-do="${gjor}" aria-haspopup="menu" aria-label="${navn}: ${t}">${t}${ic('chevron-down')}</button>`;
// Hva som er valgt over grafen nå, lest når den tegnes: [valgt, valgene].
let pcGv=['',[]];
const PCGN={s:'Period',t:'Hour',d:'Day',u:'Week',m:'Month'};
const pcGrafMeny=(g,K)=>{pcGv=[g,K];return pcMenyKnapp('pcgvelg',g==='s'&&len()<=10?'Day by day':PCGN[g],'Show chart','grain')};
const pcMenyVed=(k,V)=>{const r=document.querySelector(`[data-do=${k}]`).getBoundingClientRect();meny(V,r.right-230,r.bottom+6)},pcIgjen=(k,f)=>()=>{f();document.querySelector(`[data-do=${k}]`)?.focus({preventScroll:true})};
// Uker og måneder har ingen dag å merke i grafen, så da viser ringen hele perioden.
function pcGrafVelg(){
  const[g,K]=pcGv,F=g==='s'&&!tgfPaa()?førValg():[];
  pcMenyVed('pcgvelg',[...K.map(k=>['',PCGN[k],pcIgjen('pcgvelg',()=>{if(/^[um]$/.test(k))pcDag='';DO.grain(k)}),{valgt:k===g}]),...(F.length>1?[null,'Behind it',...F.map(([i,t,f,o])=>[i,t,pcIgjen('pcgvelg',f),o])]:[]),...(g==='t'||grafStor?[]:[null,['maximize','Fill the window',()=>DO.gstor()]])]);
}
function pcListeVelg(){
  const s=pvVis==='l'||!!pq.trim();
  pcMenyVed('pclvelg',[...PVVIS.map(([k,t])=>['',t,pcIgjen('pclvelg',()=>PVDO.pvvis(k)),{valgt:k===(s?'l':pvVis)}]),...(s?[null,['','Group by type',pcIgjen('pclvelg',()=>DO.pcgrp()),{paa:pcGrp}]]:[])]);
}
/* ---------- Dag for dag ---------- */
// Ett program slås rett opp i dagene. Med mins ville hver rad i listen gått gjennom alle programmene hver dag i perioden.
const progDager=n=>{const e=pB(),a=Math.min(e+len()-1,Math.max(e,age())),P=punkter(a,e);return[P,P.map(p=>{let s=0;for(let k=p.a;k>=p.b;k--){const A=store.days[dagNk(k)]?.a;if(A&&has(A,n))s+=A[n]}return s/(p.a-p.b+1)})]};
const progStrek=n=>{const[,D]=progDager(n),M=Math.max(1,...D);return D.length<2?'<span class="m">–</span>':`<svg class="pgs" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="${curve(D.map((m,i)=>[i/(D.length-1)*100,27-m/M*24]))}"/></svg>`};
const PCDO={pcgvelg:pcGrafVelg,pclvelg:pcListeVelg};
document.addEventListener('click',e=>{
  // Hele raden åpner programmet, men ikke når du merker tekst eller bytter type.
  const r=e.target.isConnected&&e.target.closest('tr[data-prog]');if(r&&!e.target.closest('button,select,a')&&!getSelection()?.toString())PPDO.progapne(r.dataset.prog);
});
/* ---------- Inn i et program og tilbake ---------- */
// Dagen, uka, typene og sorteringen står der du forlot dem når du kommer tilbake fra et program, et spill eller en annen side. pcNy er sann når du åpner PC time på nytt, og da begynner de forfra. huskFane i ramme.js har merket stedene du har vært.
const pcNy=e=>/^#pc-tid(\/|$)/.test(location.hash)&&!/#pc-tid(\/|$)/.test(e.oldURL)&&!history.state?.sf;
// pcRull er fanen du var på, og hvor langt ned. Leses før siden byttes.
let pcRull=['',0];
addEventListener('hashchange',e=>{
  if(/#pc-tid$/.test(e.oldURL)){pcRull=[pcFane,faRuller().scrollTop];return}if(pcNy(e))pcRull=['',0];
  const[f,r]=pcRull;if(r&&location.hash==='#pc-tid')setTimeout(()=>{if(location.hash==='#pc-tid'&&pcFane===f)faRuller().scrollTo({top:r,behavior:'instant'})});
},true);
