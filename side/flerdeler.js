/* Køen, og boksene fra Challenges som kan slås på i Edit. Settes inn foran start.js av build.py. */
const koRad=()=>{const SK=skjulteNavn();return(store.ko||[]).map(n=>medNavn(n)).filter(x=>!navnene(x).some(q=>SK.has(q))&&!iLater(x)).slice(0,4)};
function koDel(){const K=koRad(),n=(store.ko||[]).filter(koErL).length;for(const x of K)VIST.set(x.id,x);return`<section>${hdr('Your queue',K.length?n>0?`${fl(n,'more game','more games')} in Later`:'What you want to play next':'','<button class="bt" data-do="sekoen">Up next</button>')}${K.length?`<div class="lg3 ${K.length>3?'fire':''}">${K.map(x=>spillKort(x,koTilstand(x))).join('')}</div>`:empty('Add a game to your queue, and it shows up here.')}</section>`}
const delLenke=(k,t)=>`<button class="bt" data-do="seutf" data-id="${k}">${t}</button>`,delRad=(ikon,n,u,v,kl='')=>`<div class="hl">${ikon}<div><b class="el">${n}</b>${u?`<span class="m">${u}</span>`:''}</div><b class="${kl}">${v}</b></div>`;
// Spillene du eier først, så de som steg eller falt mest i dag.
function markedDel(){
  const K=kurser(),SK=skjulteNavn(),G=[...K.keys()].filter(g=>catOf(g)==='Spill'&&!SK.has(likt(g))&&ktEgen(K,g)).map(g=>{const P=K.get(g),nå=P.at(-1),f=knIgår(P);return{g,nå:naa(K,g),d:(nå/f-1)*100,e:eier(g)}}).sort((a,b)=>(b.e>0)-(a.e>0)||Math.abs(b.d)-Math.abs(a.d)).slice(0,3),k=delLenke('market','Open');
  if(!G.length)return hdr('Game Market','',k)+empty('Prices start when you have played a game.');
  return hdr('Game Market',handler().length?(o=>`${nf(o.u)} to spend, ${nf(o.a)} in shares`)(cnHar(K)):'Price today',k)+G.map(x=>delRad(ico(x.g),esc(vis(x.g)),`${ett(x.nå)} per share${x.e?`, you own ${nf(x.e)}`:''}`,Math.abs(x.d)<.05?'0%':`${x.d>0?'+':'−'}${Math.abs(x.d).toFixed(1)}%`,x.d>=.05?'opp':x.d<=-.05?'ned':'')).join('');
}
function fantasyDel(){
  const A=bibliotek(),f=store.fantasy&&Array.isArray(store.fantasy.hist)?fantasy(A):null,k=delLenke('fantasy','Open');if(!f||!f.lag.length)return hdr('Fantasy','',k)+empty('Pick five games, and every hour gives points.');
  const P=fPer(A,f.lag,f.uke),d=Math.max(0,until(pluss(f.uke,6))),best=Math.max(0,...f.hist.map(h=>h.p)),p=add(P);
  return hdr('Fantasy',`${fl(p,'point')} this week${best?p>best?', your best so far':`, your best is ${nf(best)}`:''}. ${d?fl(d,'day')+' left':'Last day'}`,k)+f.lag.map((n,i)=>[n,P[i],i]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([n,q,i])=>delRad(fIko(A,n),esc(vis(n)),i?'':'Captain, counts double',fl(q,'point'))).join('');
}
function norgeDel(){
  const{V,m}=veVei(),k=delLenke('norge','Open');if(!V.length)return hdr('World','',k)+empty('Starts when you move the mouse.');
  const r=reise(m),P=r.P,i=P.findLastIndex(([,q])=>q<=r.km+1e-9),n=P[Math.min(i+1,P.length-1)],fra=P[Math.max(0,i)],idag=(V.at(-1).k===key(Date.now())?veMeter(key(Date.now())):0)/10;
  return hdr('World',idag>=1?`${nf(Math.floor(idag+1e-6))} km today`:'Not moved yet today',k)+`<div class="nkd">${sokSy('map-pin')}<div><b class="el">Next stop: ${esc(n[0])}</b><span class="m">${nf(Math.max(0,Math.ceil(n[1]-r.km)))} km to go, from ${esc(fra[0])}</span></div></div>${bar((r.km-fra[1])/Math.max(1,n[1]-fra[1])*100)}`;
}
function passDel(){
  const p=passer().filter(p=>until(p.slutt)>=0).sort((a,b)=>a.slutt.localeCompare(b.slutt))[0],k=delLenke('pass','Open');if(!p)return hdr('Battle pass','',k)+empty('Add a battle pass to see if you will make it.');
  const t=passTall(p),u=until(p.slutt);return hdr('Battle pass',u?`${fl(u,'day')} left`:'Ends today',k)+`<div class="nkd">${ico(p.n)}<div><b class="el">${esc(vis(p.n))}, level ${nf(t.naa)} of ${nf(p.max)}</b><span class="m">${t.tekst}</span></div></div>${bar(t.naa/p.max*100)}`;
}
const FLDO={seutf:k=>{if(k==='pass'){location.hash='gacha';return}fane=k;try{localStorage.setItem('altmulig-fane',k)}catch{}location.hash='challenges'}};
