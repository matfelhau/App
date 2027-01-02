/* Arcade: hva den siste økta ga deg, samlet øverst på siden med alle (ar-okta A, valgt av Mathias 2.1.2027). Settes inn foran start.js av build.py. */
// Alt regnes av det som finnes fra før, og ingenting lagres. Rutene står alltid på samme plass. Det økta ikke ga noe av, er en rolig strek med grunnen under.
const ogvSist=()=>{const S=skjulteNavn();return gameSess().findLast(x=>!S.has(likt(x.n))&&!S.has(likt(navnEkte(x.n)))&&!pagar(x))};
const ogvUka=x=>x.e>=+from(mandag(Date.now())),ogvTom=u=>['–',u];
// Et treff samler alt siden forrige gang noe annet ble brukt, og har tiden det sluttet.
function ogvBoss(x){
  const r=bossSjekk()||bossStaar();if(!r||!ogvUka(x))return ogvTom(r?'A new boss since then':'No boss yet');
  const s=Math.round(add((r.treff||[]).filter(t=>t.slag[0]===x.n&&t.slag[1]>x.s&&t.slag[1]<=x.e+6e4).map(t=>t.skade))),naa=r.igjen?`Now ${nf(Math.ceil(r.igjen))} of ${nf(r.liv)} left`:`${bossNavnet(r.id)} is beaten`;return s?[`${nf(s)} damage`,naa]:ogvTom(naa);
}
function ogvVerden(x){
  const R=verdenReise(),km=verdenKm(R.m),n=vePassert(km),d=Math.round(verdenKm(x.m)),f=vePassert(km-verdenKm(add(gameSess().filter(y=>y.s>=x.s).map(y=>y.m))));
  const v=veNeste(km);return[`${nf(d)} km`,n>f?`You passed ${VESTEG[n-1][0]}`:v?`${v.n}, ${veIgjen(v.igjen)} left`:'Past the Sun'];
}
// Kartet regnes dag for dag, så to økter i samme spill den dagen vises sammen.
function ogvKrig(x){
  const r=krigNaa();if(!r?.navn)return ogvTom(krigTittel(r));const k=key(x.e),j=r.navn.indexOf(x.n);if(j<0)return ogvTom('Not in this war');
  const L=krig.visDager(r),i=+k.slice(8);if(k.slice(0,7)!==r.m||i<1||!L[i])return ogvTom(k.slice(0,7)===r.m?'The day isn’t counted yet':'A new war since then');
  const land=q=>krig.tell(L[q].E,r.navn.length)[j],d=land(i)-land(i-1);return[d?`${d>0?'+':'−'}${fl(Math.abs(d),'tile')}`:'0 tiles',`${nf(land(i))} in all`];
}
function ogvMynt(x){
  kurser();let c=0;for(let k=key(x.s);k<=key(x.e);k=pluss(k,1)){const T=myTid(k,mkOkter);c+=T(Math.min(x.e,+from(pluss(k,1))))-T(Math.max(x.s,+from(k)))}
  return c>=.5?[`+${mtFl(c)}`,'Pay for playing']:ogvTom('No pay for this one');
}
function ogvLiga(x){
  const l=liga();if(!l||l.lag.length<3)return ogvTom('Not started yet');if(!l.lag.includes(x.n))return ogvTom('Not in the league this week');if(!ogvUka(x))return ogvTom('A new week since then');
  const T=stilling(l,l.uke),p=T.findIndex(y=>y.n===x.n)+1,foer=tabell(T.map((y,i)=>{const min=y.n===x.n?Math.max(0,y.min-delAv(x,+from(l.uke),1/0)):y.min;return{n:y.n,min,val:min,forrige:y.forrige??i}})).findIndex(y=>y.n===x.n)+1;
  return[`${plass(p)} place`,lHva(l)!=='tid'||foer===p?`of ${T.length}`:`Up from ${plass(foer)}`];
}
function ogvKort(x){const k=jHvor(x.n);return[dur(x.m),k?over(k.m)?`${kvIgjen(k)} to ${over(k.m)[0]}`:'Every frame':'On the card']}
const OKGV=[['boss','swords','Boss',ogvBoss],['norge','map-pin','World',ogvVerden],['krig','flag','War',ogvKrig],['market','trending-up','Game Market',ogvMynt],['league','trophy','League',ogvLiga],['kort','layers','Cards',ogvKort]];
function ogvDel(){
  const x=ogvSist();if(!x)return'';const g=medNavn(x.n),av=utfOppsett().av,i=-until(key(x.s));VIST.set(g.id,g);
  return`<section class="ogv"><button class="ogvb" data-do="eogaa" data-id="${mid(x)}">${spillPynt(g)}<span><small>Your last session, ${i?lav(near(i))+', ':''}${eoKl(x)}</small><b class="el">${esc(vis(x.n))}</b></span></button><div class="ogvr">${OKGV.filter(o=>!av.includes(o[0])).map(([k,i,n,f])=>{const[v,u]=f(x);return`<button data-do="${k==='kort'?'tilkort':'fane'}" data-id="${esc(k==='kort'?x.n:k)}"${v==='–'?' class="ogvn"':''}><span>${ic(i)}${n}</span><b>${v}</b><small title="${u}">${u}</small></button>`}).join('')}</div></section>`;
}
