/* Siden for en økt: økta blant alle de andre i spillet, og sangene med omslag langs økta. Settes inn foran start.js av build.py. */
// eoOrden er '' (etter lengde) eller 'dato'.
let eoOrden='';
const EOBLANT=10;
function eoBlant(x,t){
  const N=t.E.length;if(N<EOBLANT)return'';const dato=eoOrden==='dato',V=dato?t.E:[...t.E].sort((a,b)=>a.m-b.m||a.s-b.s),i=V.indexOf(x),top=Math.max(1,...V.map(y=>y.m)),h=y=>Math.max(1.5,y.m/top*100),mid2=[...t.E].map(y=>y.m).sort((a,b)=>a-b)[Math.floor((N-1)/2)],mn=y=>fmt(y.s,{month:'short',year:'numeric'});
  const sti=V.map((y,j)=>j===i?'':`M${(j+.12).toFixed(2)} 100V${(100-h(y)).toFixed(2)}h.76V100Z`).join(''),p=(i+.5)/N*100,b=Math.max(100/N*.76,.35);
  return`<section>${hdr(`Among all ${fl(N,'session')}`,'',`<div class="ss" role="group" aria-label="Order">${[['','By length'],['dato','By date']].map(([k,l])=>`<button data-do="eoorden" data-id="${k}" aria-pressed="${eoOrden===k}">${l}</button>`).join('')}</div>`)}
  <div class="eog" style="--q:${spillfarge(x.n)}"><p style="left:${p.toFixed(2)}%" class="${p>50?'h':''}">This one, <b>${dur(x.m)}</b></p><div data-eoblant="${N}"><svg viewBox="0 0 ${N} 100" preserveAspectRatio="none" role="img" aria-label="${fl(N,'session')}, from ${dur(Math.min(...V.map(y=>y.m)))} to ${dur(top)}. This one is the ${plass(t.plassen)} longest"><path d="${sti}"/></svg><i style="left:${(p-b/2).toFixed(2)}%;width:${b.toFixed(2)}%;height:${h(x).toFixed(1)}%"></i></div><div class="eogx m"><span>${dato?mn(V[0]):dur(V[0].m)}</span>${dato?'':`<span>Half are shorter than ${dur(mid2)}</span>`}<span>${dato?mn(V.at(-1)):dur(top)}</span></div></div></section>`;
}
// Økta under musa, og trykk for å åpne den.
function eoBlantTreff(e){const d=e.target.closest?.('[data-eoblant]'),x=d&&eoHer();if(!x)return null;const E=gameSess().filter(y=>y.n===x.n).sort((a,b)=>a.s-b.s),V=eoOrden==='dato'?E:E.sort((a,b)=>a.m-b.m||a.s-b.s),r=d.getBoundingClientRect();return[d,V[Math.max(0,Math.min(V.length-1,Math.floor((e.clientX-r.left)/r.width*V.length)))],x]}
addEventListener('pointermove',e=>{const T=eoBlantTreff(e);if(T?.[1])T[0].dataset.tip=`${eoDagNavn(T[1])}\t${dur(T[1].m)}`},true);
document.addEventListener('click',e=>{const T=eoBlantTreff(e);if(T?.[1]&&T[1]!==T[2])eoGaa(T[1])});
/* ---------- Sangene langs økta ---------- */
// mu har når hver sang begynte. Hvor lenge den ble hørt, står i ly på dagen, i en annen liste, så sangen finnes igjen på navn, artist og klokkeslett. Mangler den, varer sangen til neste begynner, høyst ti minutter.
function eoSanger(x){
  const P=moPar(x).filter(([i])=>store.sanger?.[i]).sort((a,b)=>a[1]-b[1]),ly=new Map;for(const k of new Set([key(x.s),key(x.e)])){const L=store.days[k]?.ly||[],f=+from(k);for(let i=0;i+2<L.length;i+=3){const s=store.lytt?.[L[i]];if(!s?.[0])continue;const n=likN(s[0])+'\n'+sjNokkel(s[1]);ly.has(n)||ly.set(n,[]);ly.get(n).push([f+L[i+1]*1e3,L[i+2]*1e3,s[3]||''])}}
  return P.map(([i,s],j)=>{const[t,a]=store.sanger[i],st=Math.max(x.s,s*1e3),l=(ly.get(likN(t)+'\n'+sjNokkel(a))||[]).find(q=>Math.abs(q[0]-s*1e3)<9e4),ne=Math.min(x.e,P[j+1]?P[j+1][1]*1e3:x.e);return{t,a,al:l?.[2]||'',s:st,e:Math.max(st+2e4,Math.min(ne,st+(l?Math.max(l[1],2e4):6e5)))}}).filter(q=>q.s<x.e);
}
const EOMDO={eoorden:k=>{eoOrden=k;draw()}};
