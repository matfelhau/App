/* Boksen når du peker på et spill: bildet, tre tall og en stolpe for hver dag. Samme form i hele MAYA. Settes inn foran start.js av build.py. */
// D er minuttene for sju dager, null for dager som ikke har vært. idag er dagen som er mørkest.
const pekStolper=(D,L,idag)=>{const M=Math.max(1,...D.map(v=>v||0));return`<div class="pekb-s">${D.map((v,i)=>`<span class="${i===idag?'na':''}">${v===null?'':v>=1?`<i style="--h:${Math.max(.05,v/M).toFixed(3)}"></i>`:'<i class="tom"></i>'}<em>${L[i]}</em></span>`).join('')}</div>`};
// d er {under, tall:[[navn, verdi]], D, L, idag, linje: noe som bare gjelder her, mer: en liste under stolpene}. Et program som ikke er et spill, har ikke noe bilde.
function pekBoks(n,d){
  let b='';if(catOf(n)==='Spill'||!has(store.apps,n)){const x=medNavn(n);VIST.set(x.id,x);b=`<span class="pekb-b" style="--t:${spillTone(x)}" data-pic="${esc(x.id)}">${storIko(x)}</span>`}
  return`<div class="pekb">${b}<div class="pekb-n">${ico(n)}<b class="el">${esc(vis(n))}</b><span>${d.under}</span></div><dl>${d.tall.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>${pekStolper(d.D,d.L,d.idag)}${d.linje?`<p>${d.linje}</p>`:''}${d.mer?`<div class="pekb-m">${d.mer}</div>`:''}</div>`;
}
const pekTid=m=>m>=1?dur(m):'–',PEKB=[6,5,4,3,2,1,0],pekDager=k=>PEKB.map(b=>WD[(dayAt(k+b).getDay()+6)%7][0]);
function spillInfo(n){
  const x=samling().find(x=>x.n===n);if(!x)return'';
  return pekBoks(n,{under:playing()?.n===n?'Playing now':x.at===null?'':near(-x.at),tall:[['Last 7 days',pekTid(span(6,0,'a:'+n))],['Longest',pekTid(x.long)],['All time',dur(x.m)]],D:PEKB.map(b=>mins(b,'a:'+n)),L:pekDager(0),idag:6});
}
// I League: plassen, poengene og hvem spillet slo, mandag til søndag. N er hvor mange av dagene i uka som er med.
function ligaInfo(n,T,uke,mer='',N=7){
  const i=T.findIndex(x=>x.n===n),x=T[i];if(!x)return'';const naa=uke===mandag(Date.now()),idag=naa?-until(uke):-1,siste=Math.min(N-1,naa?idag:6);
  return pekBoks(n,{under:`${['1st','2nd','3rd'][i]||i+1+'th'} of ${T.length}`,tall:[[naa?'This week':ukeNavn(uke),pekTid(x.min)],['Points',nf(x.p)],['Beat',x.v?fl(x.v,'game'):'None']],D:PEKB.map((_,k)=>k>siste?null:store.days[pluss(uke,k)]?.a?.[n]||0),L:WD.map(d=>d[0]),idag,mer});
}
const ligaPek=n=>{const l=liga();return l?ligaInfo(n,stilling(l,l.uke),l.uke):''};
// Bildet og de store ikonene settes inn etter at boksen er åpnet. Er bildet ikke lest ennå, kommer det i den samme plassen, så boksen aldri endrer høyde.
let pekOm=0;
function pekBilde(e,igjen=8){clearTimeout(pekOm);if(e.hidden)return;settBilder(e);const b=e.querySelector('.pekb-b');if(b&&!b.querySelector(':scope>img')&&igjen)pekOm=setTimeout(()=>pekBilde(e,igjen-1),250)}
