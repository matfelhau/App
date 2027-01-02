/* Ukene som søyler bak ukevelgeren i Your week: én søyle per uke i fargen til spillet du spilte mest. Settes inn foran start.js av build.py. */
// ukmBak er hvor mange runder på 53 uker tilbake du har bladd. ukmPek er uka under musa eller i fokus, ellers står den som er valgt øverst.
const UKMN=53;let ukmBak=null,ukmPek='';
// Hver uke som er målt: {t: minutter, n: spillet du spilte mest}.
function ukmTall(){
  const M=new Map;for(const k of maalteDager()){const u=mandag(+from(k)),r=M.get(u)||M.set(u,new Map).get(u),A=store.days[k].a;for(const n in A)if(catOf(n)==='Spill')r.set(n,(r.get(n)||0)+A[n])}
  return new Map([...M].map(([u,r])=>{const L=rank(r);return[u,{t:add(L.map(x=>x[1])),n:L[0]?.[0]||''}]}));
}
const ukmNavn=u=>{const å=from(pluss(u,3)).getFullYear();return`Week ${week(from(u))}, ${ukeSpenn(u).replace(/ \d{4}$/,'')}${å===new Date().getFullYear()?'':' '+å}`};
const ukmHode=(u,w)=>`${w?.t>=1?ico(w.n):`<span class="ukmi">${ic('calendar-days')}</span>`}<span><b>${ukmNavn(u)}</b><small class="m el">${w?.t>=1?`Mostly ${esc(vis(w.n))}`:'No games'}</small></span><strong>${w?.t>=1?dur(w.t):'–'}</strong>`;
function ukmKart(første,denne){
  const M=ukmTall(),valgt=uke>denne?denne:uke,n=Math.round((until(denne)-until(første))/7)+1,sider=Math.ceil(n/UKMN);if(ukmBak===null)ukmBak=Math.floor((until(denne)-until(valgt))/7/UKMN);ukmBak=Math.max(0,Math.min(sider-1,ukmBak));
  const siste=pluss(denne,-7*UKMN*ukmBak),U=Array.from({length:UKMN},(_,i)=>pluss(siste,7*(i-UKMN+1))),topp=Math.max(1,...U.map(u=>M.get(u)?.t||0)),fok=U.includes(valgt)?valgt:siste,vist=U.includes(ukmPek)?ukmPek:fok;let mnd='';
  const pil=(d,t,av)=>`<button class="bt ikon" data-do="ukmbla" data-id="${d}" aria-label="${t}" ${av?'aria-disabled="true"':''}>${ic('chevron-down')}</button>`;
  return`<div class="kal uvl" role="group" aria-label="Choose a week"><div class="ukmh"><div id="ukmh">${ukmHode(vist,M.get(vist))}</div>${sider>1?`<span class="pil">${pil(1,'Year before',ukmBak===sider-1)}${pil(-1,'Year after',!ukmBak)}</span>`:''}</div><div class="ukms">${U.map(u=>{if(u<første)return'<i></i>';const w=M.get(u),t=w?.t||0;return`<button data-do="uke" data-id="${u}" data-hp="uker" tabindex="${u===fok?0:-1}" aria-pressed="${u===uke}" aria-label="${ukmNavn(u)}, ${t>=1?`${dur(t)}, mostly ${esc(vis(w.n))}`:'no games'}" ${u===denne?'class="ukmn"':''}><i style="height:${t>=1?Math.max(4,t/topp*100).toFixed(1):2}%${t>=1?`;--f:${spillfarge(w.n)}`:''}"></i></button>`}).join('')}</div><div class="ukmm" aria-hidden="true">${U.map((u,i)=>{const d=from(pluss(u,3)),m=fmt(d,{month:'short'}),ny=m!==mnd&&d.getDate()<8&&i<UKMN-1;mnd=m;return`<span>${ny?m:''}</span>`}).join('')}</div></div>`;
}
function ukmVis(u){if(u===ukmPek)return;ukmPek=u;const h=$('ukmh');if(!h)return;const v=u||h.closest('.uvl').querySelector('.ukms>[tabindex="0"]')?.dataset.id;if(v)h.innerHTML=ukmHode(v,ukmTall().get(v))}
for(const t of['mouseover','focusin'])document.addEventListener(t,e=>{if(!uvApen)return;const b=e.target.closest?.('.ukms>button');if(b||e.target.closest?.('.ukms')===null)ukmVis(b?b.dataset.id:'')});
const UKMDO={ukmbla:d=>{ukmBak+=+d;ukmPek='';draw()}};
