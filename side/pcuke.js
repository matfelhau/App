/* PC time, Through the day: uka som timeplan, og hva du avslutter dagen med. Settes inn foran start.js av build.py. */
// Hvem som eide hver time i de siste åtte ukene. Natta til kl. 06 hører til kvelden før.
const PUUKER=8,PUVENT=7,PUMIN=10;
let puMinne=['',null];
function puTimer(){
  const id=[...Array(3)].map((_,k)=>mins(k)).join()+'|'+age()+'|'+key(dayAt(0))+'|'+JSON.stringify(store.hide||[])+Object.keys(store.apps).length;if(puMinne[0]===id)return puMinne[1];
  const SK=skjulteNavn(),R=UKED.map(()=>Array.from({length:24},()=>({M:new Map,ny:new Map,gml:new Map,siste:[new Map,new Map]}))),dager=new Set;
  for(let k=Math.min(age(),PUUKER*7-1);k>=0;k--){const t=store.days[key(dayAt(k))]?.t;if(!t)continue;for(const n in t){if(catOf(n)===HIDE||SK.has(likt(n)))continue;for(const h in t[n]){const m=t[n][h];if(!(m>0))continue;const q=+h<PDNATT?k+1:k;if(q>=PUUKER*7)continue;const c=R[pdUkedag(q)][pdJ(+h)],uke=Math.floor(q/7),L=[c.M,uke<2?c.ny:c.gml];if(uke<2)L.push(c.siste[uke]);dager.add(q);for(const X of L)X.set(n,(X.get(n)||0)+m)}}}
  puMinne=[id,{R,dager:dager.size}];return puMinne[1];
}
// «Took over» bare når den nye eide timen i begge de to siste ukene, og en annen eide den før det.
const puEier=c=>{const[n,m]=rank(c.M)[0]||[];if(!(m>=PUMIN))return null;const topp=M=>rank(M)[0]?.[0],ny=topp(c.siste[0]),for_=rank(c.gml)[0];return ny&&ny===topp(c.siste[1])&&for_?.[1]>=PUMIN*2&&for_[0]!==ny?{n:ny,var_:for_[0]}:{n,var_:''}};
function puPlan(){
  const{R,dager}=puTimer(),t='Your week as a timetable';if(dager<PUVENT)return`<section>${hdr(t)}${empty(`It comes after ${PUVENT} days. ${dager} of ${PUVENT}.`)}</section>`;
  const E=R.map(D=>D.map(puEier)),har=Array.from({length:24},(_,j)=>E.some(D=>D[j])),F=har.indexOf(true),L=har.lastIndexOf(true);if(F<0)return'';
  const blokk=(D,d)=>{let ut='';for(let j=F;j<=L;){const o=D[j];let z=j+1;while(z<=L&&D[z]?.n===o?.n&&!D[z]?.var_===!o?.var_&&D[z]?.var_===o?.var_)z++;if(o){const M=new Map;for(let i=j;i<z;i++)for(const[n,m]of R[d][i].M)M.set(n,(M.get(n)||0)+m);
    ut+=`<a class="pub" href="${progAdr(o.n)}" style="--q:${pkFarge(o.n)};grid-row:${j-F+1}/${z-F+1}" aria-label="${UKED[d]} from ${pdT(j)} to ${pdT(z)}, ${esc(vis(o.n))}" data-tip="${esc(`${UKED[d]}, ${pdT(j)} to ${pdT(z)}\n${pdRader(M)}${o.var_?`\nTook over from\t${vis(o.var_)}`:''}`)}">${ico(o.n)}<span><b>${esc(vis(o.n))}</b></span>${o.var_?'<i></i>':''}</a>`}j=z}return ut};
  return`<section class="puk">${hdr(t,dager>=PUUKER*7?`The last ${PUUKER} weeks`:`The last ${dager} days`)}<div class="puh" aria-hidden="true"><span></span>${UKED.map((n,d)=>`<b class="${d===pdUkedag(0)?'na':''}">${n.slice(0,3)}</b>`).join('')}</div><div class="pug" style="--n:${L-F+1}"><div aria-hidden="true">${Array.from({length:L-F+1},(_,i)=>`<em>${pdT(F+i)}</em>`).join('')}</div>${E.map((D,d)=>`<div>${blokk(D,d)}</div>`).join('')}</div></section>`;
}
/* ---------- Det siste du gjør ---------- */
function puSlutt(){
  const KK=pdU<0?Array.from({length:Math.min(Math.max(0,age()),30)},(_,i)=>i+1):pdDager(pdU).filter(k=>k),G=new Map;let ant=0;
  for(const k of KK){const s=pbSiste(key(dayAt(k)));if(!s||catOf(s[0])===HIDE)continue;ant++;const g=G.get(s[0])||G.set(s[0],{n:s[0],L:[]}).get(s[0]);g.L.push([k,s[1]])}
  if(!ant)return'';const R=[...G.values()].sort((a,b)=>b.L.length-a.L.length||a.L[0][0]-b.L[0][0]).slice(0,5);
  return`<section>${hdr('What you end the day with',ant>1?`The last ${fl(ant,pdU<0?'day':UKED[pdU])}`:'')}${R.map(g=>`<div class="pus" style="--q:${pkFarge(g.n)}">${navnProg(g.n)}<div class="pur" aria-hidden="true">${'<i></i>'.repeat(Math.min(30,g.L.length))}</div><span class="m">${fmt(dayAt(g.L[0][0]),SH)}, ${klok(g.L[0][1])}</span><b>${fl(g.L.length,'day')}</b></div>`).join('')}</section>`;
}
