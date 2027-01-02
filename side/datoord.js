/* Go to date i Sessions: ord i stedet for en dato, som «Easter», «Minecraft holo» og «longest», og fargene i kalenderen. Settes inn foran start.js av build.py. */
// Alt som kan finnes med ord: [dagen, teksten under, spillet eller '', ordene det søkes i]. Bare dager med økter. Lages når vinduet åpnes.
let doListe=null;
function doAlt(){
  if(doListe)return doListe;const S=gameSess(),D=new Map,U=[],E=new Map;for(const x of S){const k=key(x.s);D.set(k,(D.get(k)||0)+x.m);E.has(x.n)||E.set(x.n,[]);E.get(x.n).push(x)}
  const sett=(k,t,n,ord)=>U.push([k,t,n,(ord+' '+(n?n+' '+vis(n)+' '+forbokst(vis(n)):'')).toLowerCase().replace(/[’']/g,'')]);
  for(const[x,r]of eoRammer(S))sett(key(x.s),`${esc(vis(x.n))} went ${r[0].toLowerCase()} at ${r[1]} h`,x.n,r[0]+' frame');
  for(const k of D.keys()){const h=helligdag(k);if(h)sett(k,h[0],'',h.join(' '))}
  for(const[n,L]of E){const l=L.reduce((a,x)=>x.m>a.m?x:a);sett(key(L[0].s),`The first session with ${esc(vis(n))}`,n,'first');if(L.length>1){sett(key(L.at(-1).s),`The last session with ${esc(vis(n))}`,n,'last latest');sett(key(l.s),`The longest session with ${esc(vis(n))}, ${dur(l.m)}`,n,'longest session')}}
  if(D.size>1){const[k]=[...D].reduce((a,b)=>b[1]>a[1]?b:a);sett(k,'Your biggest day','','biggest longest day most')}
  for(const x of S)if(x.k)sett(key(x.s),esc(x.k),x.n,x.k);
  return doListe=U;
}
// Ordene deles likt i søket og i det som søkes i, så «co-op» finner «Co-op».
const doOrd=/[\s:,–-]+/;
// Alle ordene må finnes, og hvert av dem må begynne et ord. Nyeste dag først.
function doTreff(q){
  const O=q.toLowerCase().replace(/[’']/g,'').split(doOrd).filter(Boolean);if(q.trim().length<3||lesUkedag(q)||!O.some(o=>/\p{L}/u.test(o)))return[];const sett=new Set;
  return doAlt().filter(x=>O.every(o=>x[3].split(doOrd).some(w=>w.startsWith(o)))).sort((a,b)=>a[0]<b[0]?1:-1).filter(x=>{const i=x[0]+x[1];return!sett.has(i)&&sett.add(i)});
}
const doDager=T=>new Set(T.map(x=>x[0])).size;
const doVis=T=>`<div class="dol">${T.slice(0,6).map(([k,t,n])=>`<button data-do="datogaa" data-id="${k}">${n?ico(n):`<span class="app doi">${ic('calendar')}</span>`}<span><b>${fmt(from(k),{weekday:'long',day:'numeric',month:'long',...(k.startsWith(iAar())?{}:{year:'numeric'})})}</b><span class="m">${t}</span></span><b>${dur(add(datoOkter(k).map(x=>x.m)))}</b></button>`).join('')}${T.length>6?`<p class="m">and ${nf(T.length-6)} more</p>`:''}</div>`;
// Fargen på en dag i kalenderen følger timene, og boksen sier hva du spilte.
function doFarger(ym){
  const D=perDag(gameSess().filter(x=>mkey(x.s)===ym)),sum=Q=>add(Q.map(x=>x.m)),top=Math.max(1,...[...D.values()].map(sum));
  return k=>{const Q=D.get(k);if(!Q)return'';const M=new Map;for(const x of Q)M.set(x.n,(M.get(x.n)||0)+x.m);return`style="--s:${(10+34*sum(Q)/top).toFixed(0)}%" data-tip="${fmt(from(k),{weekday:'long',...SH})}\t${dur(sum(Q))}${rank(M).slice(0,4).map(([n,m])=>`\n${esc(vis(n))}\t${dur(m)}`).join('')}"`};
}
document.addEventListener('keydown',e=>{const l=e.target.closest?.('.gdk');if(!l||!['ArrowDown','ArrowUp'].includes(e.key))return;const R=[...l.querySelectorAll('.dol button')],i=R.indexOf(e.target);if(!R.length)return;e.preventDefault();e.key==='ArrowUp'&&i<=0?$('gdato').focus():R[Math.min(R.length-1,i+(e.key==='ArrowDown'?1:-1))].focus()});
