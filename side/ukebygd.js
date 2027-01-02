/* Built this week på Your week: prosjektene fra mandag til søndag, med de tre siste tingene AI-ene ble ferdige med i hvert av dem (ho-ferdiguka A, valgt av Mathias 2.1.2027). Settes inn foran start.js av build.py. */
// AI-siden viser de siste sju dagene, så datoene står her. ukbAlle er uka der alle prosjektene vises.
let ukbAlle='';const UKBVIS=4,UKBTING=3;
// Tittelen på en samtale, '' når den ikke har noen, og undefined når den ikke er hentet ennå. Den du har gitt selv, gjelder først.
function ukbTittel(o,R){
  const r=R.get(o.id),t=LT.tittel(o.id)||aiJobbNavn(o.id)||(r&&(r.kort||r.tit)?aiTitR(r):AUN.get(o.id));return t===undefined?own&&!demo&&/^[cx][0-9a-f]{12}$/.test(o.id)?t:'':nevnerSkjult(t)?'':t;
}
// En samtale som jobber, venter på deg eller stoppet med en feil, er ikke ferdig med noe ennå. Har loggen tallene, må den ha svart på minst én oppgave i uka.
function ukbFerdig(o,R,G){
  const r=R.get(o.id);if(aiNaa(o)||r&&(['jobb','vent'].includes(aiKol(r))||r.galt||r.brutt||['failed','stopped'].includes(r.state)))return false;const g=G.get(o.id);return g===undefined?o.m>=1:g>0;
}
function ukbTing(p,R,G,mangler){
  const T=[],sett=new Set;let venter=0;for(const o of p.O.filter(o=>ukbFerdig(o,R,G)).sort((a,b)=>b.e-a.e)){
    if(T.length+venter>=UKBTING)break;const t=ukbTittel(o,R);if(t===undefined){venter++;mangler.push(o.id);continue}if(!t||sett.has(likt(t)))continue;sett.add(likt(t));T.push(t)}
  return{T,n:T.length+venter};
}
function ukBygd(u,k0,k1){
  const a=Math.min(k0,Math.max(0,age())),P=aiProsjekter(a,k1,aiOkter(a,k1)).filter(p=>p.m>=1&&!aiBorte(p.w));if(!P.length)return'';
  const R=new Map((AINAA?.L||[]).map(r=>[r.id,r])),G=new Map,mangler=[];for(let k=a;k>=k1;k--){const J=aiDag(k)?.aj;for(const id in J||{})G.set(id,(G.get(id)||0)+(J[id]?.[3]?.[0]||0))}
  const alle=ukbAlle===u,V=(alle?P:P.slice(0,UKBVIS)).map(p=>{
    const{T,n}=ukbTing(p,R,G,mangler);return`<button data-do="ukpros" data-id="${esc(p.w)}" style="--f:${APRPAL[aprNr(p.w)]};--n:${n}"><span><b class="el" title="${esc(aprNavn(p.w))}">${aiNavn(p.w)}</b><strong>${dur(p.m)}</strong></span><span>${T.map(t=>`<span>${ic('check')}<span class="el" title="${esc(t)}">${esc(t)}</span></span>`).join('')}${n?'':`<small>${fl(p.O.length,'session')}</small>`}</span></button>`});
  // Navnene på de eldre samtalene hentes når de trengs, og plassen deres står klar.
  if(mangler.length)setTimeout(auNavn,0,mangler);
  return`<section>${hdr('Built this week',ukeSpenn(u),P.length>UKBVIS?`<button class="bt" data-do="ukballe" data-id="${u}" aria-expanded="${alle}">${alle?'Show fewer':'Show all'}</button>`:'')}<div class="uwb">${V.join('')}</div></section>`;
}
