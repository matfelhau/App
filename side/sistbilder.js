/* Siden for et spill: «Last time» under kortet, og bildene dine over ukene i grafen (Mathias valgte bi-sist A og t-grafbilder B 2.1.2027). Settes inn foran spillgraf.js av build.py. SBV er bildene fra spillet, nyeste først. */
// Den siste økta som er ferdig. Bildene, sangene og spillet etterpå hører til den, og det som er tomt, står ikke.
const SSBETTER=36e5;
function ssbSist(n,S){
  if(catOf(n)!=='Spill')return'';const x=S.filter(o=>o.m>=1&&!pagar(o)&&store.sess.includes(o)).reduce((a,o)=>!a||o.s>a.s?o:a,null);if(!x)return'';
  const B=SBV.filter(b=>b.t>=x.s&&b.t<=x.e+6e4),nå=Date.now()/1e3,M=moPar(x).filter(([i,t])=>t<=nå&&store.sanger?.[i]).length,SK=skjulteNavn(),G=gameSess(),y=G.find(o=>o.s>=x.e-6e4&&o.s-x.e<SSBETTER&&o.n!==x.n&&o.m>=1&&!SK.has(likt(o.n))),D=near(-until(key(x.s)));
  const rad=(i,t,v,o)=>`<button class="ssbr" data-do="eogaa" data-id="${mid(o)}">${ic(i)}<span>${t}</span><span class="m">${v}</span></button>`;
  return`<div class="ssbs"><button class="ssbt" data-do="eogaa" data-id="${mid(x)}"><b>Last time</b><span class="m">${D}, ${klok(x.s)} to ${klokE(x)}</span></button>${B.length?`<div class="ssbb">${B.slice(0,2).map(b=>`<button class="sbk" data-do="sbapne" data-id="${b.id}" data-sb="${b.id}" aria-label="Open the picture from ${klok(b.t)}"><i>${ic('image')}</i></button>`).join('')}</div>`:''}${B.length>2?rad('image','Pictures',nf(B.length),x):''}${M?rad('music','Songs',nf(M),x):''}${y?rad('arrow-right','Then',esc(vis(y.n)),y):''}</div>`;
}
/* Ett bilde per uke i grafen: favoritten, ellers det nyeste. Ligger ukene tett, hoppes det over noen, og i en smal graf annethvert til. */
const SSBH=56,SSBAV=24,SSBG=250; // høyden på bildet (bredden er --bb i css), avstanden til kurven, og høyden på grafen i piksler
function ssbGraf(B,y,x,bi,alt){
  if(!SBV.length)return'';/* Midten av bildet i prosent: helt ute i kanten skyves det inn. 15,5 % er ett bilde i den smaleste grafen som viser alle. */const N=B.length,V=[],mid=i=>Math.max(7.7,Math.min(92.3,x(i)));
  for(let i=N-1;i>=0;i--){const o=B[i];if(o.no||o.m<1||V.length&&mid(V.at(-1).i)-mid(i)<15.5)continue;const f=+dayAt(o.a),t=+dayAt(o.b-1),L=SBV.filter(b=>b.t>=f&&b.t<t);if(!L.length)continue;
    // Over kurven når det er plass der, ellers under. Den beste uka har teksten sin over seg.
    const p=y(o.m)/100*SSBG,h=SSBAV+SSBH,tekst=Math.max(0,y(Math.max(...[bi-1,bi,bi+1].map(j=>B[j]?alt?B[j].u:B[j].m:0)))-9)/100*SSBG,nær=Math.abs(x(i)-x(bi))<30,oppe=i!==bi&&p-h>=0&&!(nær&&p-h<tekst+4&&p-SSBAV>tekst-26);if(!oppe&&p+h>SSBG)continue;V.push({i,o,L,p,oppe})}
  return V.length?`<div class="ssbg">${V.map(({i,o,L,p,oppe},k)=>{const b=L.find(q=>q.f)||L[0],X=x(i);return`<div class="${k%2?'ssbx':''}"><s style="left:${X}%;top:${(oppe?p-SSBAV:p).toFixed(1)}px"></s><i class="ssbp" style="left:${X}%;top:${p.toFixed(1)}px"></i><button class="sbk" data-do="sbapne" data-id="${b.id}" data-sb="${b.id}" style="left:clamp(0px,calc(${X}% - var(--bb)/2),calc(100% - var(--bb)));top:${(oppe?p-SSBAV-SSBH:p+SSBAV).toFixed(1)}px" data-tip="${esc(o.full)}\n${fl(L.length,'picture')}" aria-label="${fl(L.length,'picture')}, ${esc(o.full)}"><i>${ic('image')}</i>${L.length>1?`<em>${nf(L.length)}</em>`:''}</button></div>`}).join('')}</div>`:'';
}
