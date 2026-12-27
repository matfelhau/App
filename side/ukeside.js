/* Uka di på én side, fra mandag til søndag. Settes inn foran start.js av build.py. */
let uke='';
const dagerSiden=k=>-until(k);
const forsteUke=()=>{const f=Object.keys(store.days).filter(k=>{for(const n in store.days[k].a)if(store.days[k].a[n]>0)return true}).sort()[0];return f?mandag(+from(f)):''};
const ukenavn=u=>{const d=dagerSiden(u);return d<7?'This week':d<14?'Last week':'Week '+week(from(u))};
// Verdien av alt i Game Market på slutten av dagen k dager siden.
const verdiDag=(K,k)=>{const til=+dayAt(k-1);return ubrukt(til)+[...new Set(handler().map(h=>h[1]))].reduce((s,g)=>s+eier(g,til)*(K.get(g)?.at(-1-k)??10),0)};
function ukeTall(u,k0,k1,nå,S){
  const n=k0-k1+1,tot=span(k0,k1,'c:Spill'),fu=forsteUke(),før=u>fu&&(pluss(u,-7)>fu||!!store.days[fu]),was=før?span(k0+7,k1+7,'c:Spill'):0,R=[['clock','bl','Played',dur(tot),delta(tot,was),was>=1?nå&&n<7?`${dur(was)} by ${WD[n-1]} last week`:`${dur(was)} the week before`:`${fl(S.length,'session')}`]];
  if(handler().some(h=>h[0]<+dayAt(k1-1))){const K=kurser(),a=verdiDag(K,k0+1),b=verdiDag(K,k1),d=Math.round(b-a);R.push(['trending-up','gr','Game Market',(d>0?'+':d<0?'−':'')+nf(Math.abs(d)),'',`${nf(b)} coins in total`])}
  const mus=k=>Object.keys(store.days).reduce((s,q)=>q<k?s+(store.days[q].mus||0):s,0),m0=mus(u),m1=mus(pluss(u,7));
  if(m1>m0){const a=reise(m0),b=reise(m1),ny=b.tur>a.tur||b.i>a.i;R.push(['map-pin','li','Across Norway',ned0((m1-m0)/10)+' km','',ny&&(b.i||b.tur>a.tur)?`You passed ${b.P[b.i][0]}`:nå?`${opp0(b.igjen)} km to ${b.neste}`:`On the way to ${b.neste}`])}
  const L=S.reduce((m,x)=>!m||x.m>m.m?x:m,null),D=Array.from({length:n},(_,i)=>mins(k0-i,'c:Spill')).filter(m=>m>=1).length;
  return[...R,['timer','or','Longest session',L?dur(L.m):'–','',L?`${esc(L.n)}, ${fmt(L.s,{weekday:'long'})}`:'No sessions'],['calendar','li','Days with games',`${D} of ${n}`,'',D?`${dur(tot/D)} on those days`:'No games yet'],['history','bl','Sessions',nf(S.length),'',S.length?`${dur(add(S.map(x=>x.m))/S.length)} each`:'No sessions']].slice(0,4);
}
function ukeDager(k0,k1){
  const D=Array.from({length:7},(_,i)=>{const k=k0-i,L=k<k1?[]:rank(group(k,k,'c:Spill','a')).filter(x=>x[1]>=1);return{k,L,m:add(L.map(x=>x[1]))}}),top=Math.max(...D.map(d=>d.m)),B=D.find(d=>d.m===top),H=178;
  return hdr('Day by day',top>=1?`${B.k?fmt(dayAt(B.k),{weekday:'long'}):'Today'} was the big one`.replace('Today was','Today is'):'No games yet')+`<div class="ukd">${D.map((d,i)=>{
    const V=d.L.length>4?[...d.L.slice(0,3),['',add(d.L.slice(3).map(x=>x[1]))]]:d.L,h=m=>Math.max(6,m/top*H);
    return`<div class="ukk ${d.k<k1?'kom':''}" ${d.m?`tabindex="0" role="img" data-tip="${esc(fmt(dayAt(d.k),{weekday:'long',day:'numeric',month:'long'}))}${d.L.slice(0,6).map(([n,m])=>`\n${esc(n)}\t${dur(m)}`).join('')}"`:''}>${V.map(([n,m])=>`<i style="height:${h(m)}px;--t:${n?spillfarge(n):'var(--ga)'}">${h(m)>=32?n?ico(n):`<b>+${d.L.length-3}</b>`:''}</i>`).join('')||'<i class="tom"></i>'}<span>${d.k?WD[i]:'Today'}</span></div>`}).join('')}</div>`;
}
function ukeListe(u,k0,k1,nå){
  const l=store.league&&Array.isArray(store.league.lag)&&Array.isArray(store.league.hist)?liga():null,i=l?nå?l.hist.length:l.hist.findIndex(h=>h.u===u):-1;
  if(l&&i>=0&&(!nå||l.lag.length>=3)){
    const T=nå?stilling(l,u).map(x=>x.n):l.hist[i].L,F=l.hist[i-1]?.L,flytt=(n,j)=>{if(!F)return'';const f=F.indexOf(n),d=f-j;return f<0?'New in the league':!d?j?'Same place':'Stays first':`${d>0?'Up':'Down'} ${Math.abs(d)===1?'one place':Math.abs(d)+' places'}`};
    return hdr('League this week',nå?'Ends Sunday at midnight':'Final table')+T.slice(0,6).map((n,j)=>{const m=minutter(n,u,7),s=flytt(n,j);return`<div class="hl"><em>${j+1}</em>${ico(n)}<div><b class="el">${esc(n)}</b>${s?`<span class="m">${s}</span>`:''}</div><span>${m>=1?dur(m):'–'}</span></div>`}).join('')}
  const L=rank(group(k0,k1,'c:Spill','a')).filter(x=>x[1]>=1),t=add(L.map(x=>x[1]));return hdr('Most played',L.length?fl(L.length,'game'):'')+(L.slice(0,5).map(([n,m])=>line(n,dur(m),m/t*100,null,ico(n),spillfarge(n))).join('')||empty('No games this week.'));
}
// Det som ble nådd i uka, viktigst først: ny ramme, ny rekord, dager på rad.
function ukeNytt(u,k1,nå,S){
  const slutt=pluss(u,7),G=Object.entries(store.foer||{}).filter(([n])=>catOf(n)==='Spill'),A=new Map(G),B=new Map(G),R=[]; // timer fra før MAYA teller med på kortet
  for(const k in store.days)if(k<slutt)for(const n in store.days[k].a)if(catOf(n)==='Spill'){const m=store.days[k].a[n];B.set(n,(B.get(n)||0)+m);if(k<u)A.set(n,(A.get(n)||0)+m)}
  for(const[n,m]of rank(B)){const r=rang(m);if(r!==TOM&&r!==rang(A.get(n)||0))R.push(['layers',spillfarge(n),'New frame',`${n} is now ${r[0].toLowerCase()}`])}
  const T=+from(u),før=new Map;for(const x of gameSess())if(x.s<T){const f=før.get(x.n)||[0,0];f[0]++;f[1]=Math.max(f[1],x.m);før.set(x.n,f)}
  const rek=S.filter(x=>{const f=før.get(x.n);return f?.[0]>=3&&Math.round(x.m)>Math.round(f[1])}).sort((a,b)=>b.m-a.m)[0];if(rek)R.push(['timer','var(--li)','New record',`Longest ${rek.n} session, ${dur(rek.m)}`]);
  for(const f of synligFerdig().filter(f=>f.d>=u&&f.d<slutt))R.push(['trophy',spillfarge(f.n),'Finished',`You finished ${f.n}${f.k?`, ${f.k} of 10`:''}`]);
  let k=k1,st=0;if(nå&&mins(k,'c:Spill')<1)k++;while(mins(k,'c:Spill')>=1){st++;k++}if(st>=3)R.push(['flame','var(--or)','Days in a row',`${fl(st,'day')}${nå?', still going':''}`]);
  return R.length?`<section>${hdr('New this week','What you reached')}<div class="unt">${R.slice(0,4).map(([i,f,t,s])=>`<div><i style="--t:${f}">${ic(i)}</i><b>${t}</b><p class="m">${esc(s)}</p></div>`).join('')}</div></section>`:'';
}
function ukeside(){
  const første=forsteUke(),denne=mandag(Date.now());if(!første)return['Your week','Monday to Sunday','',`<section>${empty('Your first week shows up here once the app has tracked for a while.')}</section>`];
  if(!(uke>=første&&uke<=denne)||mandag(+from(uke))!==uke)uke=denne;
  const nå=uke===denne,k0=dagerSiden(uke),k1=Math.max(0,k0-6),a=from(uke),b=from(pluss(uke,6)),T=+a,E=+from(pluss(uke,7)),S=gameSess().filter(x=>x.s>=T&&x.s<E),aar=b.getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{};
  let v=nå?uke:pluss(uke,7);if(uke===første&&pluss(uke,14)<=denne)v=pluss(uke,14);const U=[v,pluss(v,-7),pluss(v,-14)].filter(x=>x>=første),pil=(d,n,av)=>`<button class="bt" data-do="ukesteg" data-id="${d}" aria-label="${n}" ${av?'aria-disabled="true"':''}>${ic('chevron-down')}</button>`;
  return['Your week',`${fmt(a,a.getMonth()===b.getMonth()?{day:'numeric'}:{day:'numeric',month:'long',...(a.getFullYear()===b.getFullYear()?{}:{year:'numeric'})})} to ${fmt(b,{day:'numeric',month:'long',...aar})}`,
  `<div class="mk ukv"><div class="pil">${pil(-1,'Week before',uke===første)}${pil(1,'Week after',nå)}</div></div>${U.length>1?`<div class="ss" role="group" aria-label="Week">${U.map(x=>`<button data-do="uke" data-id="${x}" aria-pressed="${x===uke}">${ukenavn(x)}</button>`).join('')}</div>`:''}`,
  kpi(ukeTall(uke,k0,k1,nå,S))+two(ukeDager(k0,k1),ukeListe(uke,k0,k1,nå))+ukeNytt(uke,k1,nå,S)];
}
const UDO={uke:u=>{uke=u;if(page==='uka')draw();else location.hash='uka'},ukesteg:d=>{const u=pluss(uke,7*d);if(u>=forsteUke()&&u<=mandag(Date.now())){uke=u;draw()}}};
