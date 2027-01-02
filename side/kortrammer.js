/* Frames: kortene du følger, rammene fra i år og kappløpet til en ramme. Ligger ved siden av Cards og Milestones. Settes inn foran start.js av build.py. */
let kfVis='hunt',kfAar='',kfMerk='',kfRamme='';
// Velgeren øverst på alle sidene i Cards.
const kortVelger=v=>sideFaner('Cards','kortside',v,UNDER.samlekort.L());
const KFMND=y=>Array.from({length:12},(_,i)=>[i,fmt(new Date(+y,i,1),{month:'short'})]),kfDag=(k,y)=>{const a=from(y+'-01-01'),b=from(+y+1+'-01-01');return(from(k)-a)/(b-a)*100};
const kfAkse=y=>`<div class="kfa" aria-hidden="true">${KFMND(y).map(([i,t])=>`<span style="left:${(i/12*100).toFixed(2)}%">${t}</span>`).join('')}</div>`,kfIkon=r=>`<i class="kfi" style="background:linear-gradient(135deg,${r[3]})"></i>`;
// Alle rammene i et år: {n, r: rammen, k: dagen}, den nyeste først. Rammer fra før MAYA har ingen dag, og er ikke med.
function aaretsRammer(y){
  const L=[];for(const x of kortSynlig(serieKort(y))){const{nar}=kvLop(x.n,y);for(const r of RANG)if(nar[r[0]]&&!nar[r[0]][2]&&x.m>=r[1]*60-.5)L.push({n:x.n,r,k:nar[r[0]][0]})}
  return L.sort((a,b)=>a.k<b.k?1:a.k>b.k?-1:b.r[1]-a.r[1]);
}
const kfDagKnapp=(n,k)=>rammeOkt(n,k)?`data-do="rammedag" data-id="${esc(JSON.stringify([n,k]))}"`:'';
// Den neste rammen til hvert spill i år, der den trolig kommer hvis du spiller som nå: {n, r, k: dagen}. Den som kommer først, står først. Spill uten en fart, eller som ikke rekker det i år, er ikke med.
const kfVenter=()=>{const SK=skjulteNavn();return kortSynlig(aarets()).filter(x=>!SK.has(likt(x.n))).flatMap(x=>{const q=nesteRamme(x);return q?.dato&&!q.ny&&q.dato.startsWith(iAar())?[{n:x.n,r:q.r,k:q.dato}]:[]}).sort((a,b)=>a.k<b.k?-1:a.k>b.k?1:0)};
// Stiplet og med «Around», for dagen er et anslag. Datoen står til høyre, og til venstre når det ikke er plass.
function kfStiplet(f,y,L){
  const p=kfDag(f.k,y),t=`${esc(vis(f.n))} in ${f.r[0].toLowerCase()}`,d='Around '+fmt(from(f.k),SH),tett=L.some(q=>q.n===f.n&&p-kfDag(q.k,y)<22);
  return`<span class="kfve${p>86?' v':p>60?' h':''}${tett?' tett':''}" style="left:${p.toFixed(2)}%;--q:${f.r[2]}" tabindex="0" role="img" aria-label="${t}, around ${jDag(f.k)}" data-tip="${t}\n${d}"><i></i><span class="m">${d}</span></span>`;
}
function kfAaret(){
  const Y=serieAar().filter(y=>/^\d{4}$/.test(y)),nå=iAar();if(!Y.includes(nå))Y.unshift(nå);const y=Y.includes(kfAar)?kfAar:nå,L=aaretsRammer(y),N=[...new Set(serieKort(y).map(x=>x.n))].filter(n=>L.some(f=>f.n===n)),V=y===nå?kfVenter():[],alle=[...N,...V.map(f=>f.n).filter(n=>!N.includes(n))],best=RANG.find(r=>L.some(f=>f.r===r)),b=best&&L.filter(f=>f.r===best).length,id=f=>f.n+'|'+f.r[0];
  const valg=Y.length>1?`<div class="ss" role="group" aria-label="Year">${Y.slice(0,4).map(v=>`<button data-do="kfaar" data-id="${v}" aria-pressed="${v===y}">${v}</button>`).join('')}</div>`:'';
  if(!alle.length)return`<section>${hdr('Frames in '+y,'',valg)}${tomSide('layers',`No frames in ${y} yet`,'Play a game for 10 hours, and its first frame shows up here.')}</section>`;
  return`<section>${hdr('Frames in '+y,L.length?`${L.length}${y===nå?' so far':''}, ${b} in ${best[0].toLowerCase()}`:'',valg)}<div class="kfl1">${alle.map(n=>`<div>${ico(n)}<div class="kfs">${L.filter(f=>f.n===n).reverse().map(f=>`<button data-do="kfmerk" data-id="${esc(id(f))}" aria-pressed="${kfMerk===id(f)}" style="left:${kfDag(f.k,y).toFixed(2)}%" aria-label="${esc(vis(n))} in ${f.r[0].toLowerCase()}, ${jDag(f.k)}" data-tip="${esc(vis(n))} in ${f.r[0].toLowerCase()}\n${jDag(f.k)}">${kfIkon(f.r)}</button>`).join('')}${V.filter(f=>f.n===n).map(f=>kfStiplet(f,y,L)).join('')}</div></div>`).join('')}<div><span></span>${kfAkse(y)}</div></div></section>${L.length?`
  <section>${hdr('Newest first','')}<div class="kfr">${L.map(f=>{const d=kfDagKnapp(f.n,f.k),t=`${kfIkon(f.r)}<b class="el">${esc(vis(f.n))} in ${f.r[0].toLowerCase()}</b><span class="m">${jDag(f.k)}</span>`,a=`id="kf-${esc(id(f).replace(/\s/g,'_'))}" ${kfMerk===id(f)?'aria-current="true"':''}`;return d?`<button ${a} ${d} title="See the day in Sessions">${t}</button>`:`<div ${a}>${t}</div>`}).join('')}</div></section>`:''}`;
}
/* Kappløpet: hvem som nådde rammen først i år, og hvor langt de andre har igjen. */
function kfLop(){
  const y=iAar(),K=kortSynlig(serieKort(y)).filter(x=>x.m>=1),naadd=RANG.filter(r=>K.some(x=>Math.round(x.m)>=r[1]*60)),valg=[...RANG].reverse().filter((r,i)=>i<4||naadd.includes(r)),r=valg.find(r=>r[0]===kfRamme)||naadd.find(r=>K.filter(x=>Math.round(x.m)>=r[1]*60).length>1)||naadd[0]||RANG.at(-1),navn=r[0].toLowerCase(),idag=key(Date.now());
  const velger=`<div class="ss" role="group" aria-label="Frame">${valg.map(q=>`<button data-do="kframme" data-id="${q[0]}" aria-pressed="${q===r}">${q[0]}</button>`).join('')}</div>`;if(!K.length)return`<section>${hdr('Race to '+navn,'Which game gets there first in '+y,velger)}${tomSide('trophy','The race has not started','Play a game this year, and it joins the race.')}</section>`;
  const dager=(n,k)=>{let d=0;for(const q in store.days)if(q.startsWith(y)&&q<=k&&store.days[q].a[n]>=1)d++;return d},L=K.map(x=>({x,k:kvLop(x.n,y).nar[r[0]]?.[0]||''})),M=L.filter(q=>q.k).sort((a,b)=>a.k<b.k?-1:a.k>b.k?1:dager(a.x.n,a.k)-dager(b.x.n,b.k)),R=L.filter(q=>!q.k).sort((a,b)=>b.x.m-a.x.m),V=[...M,...R].slice(0,10);
  const forspr=M.length>1?-until(M[0].k)+until(M[1].k):0,v=q=>esc(vis(q.x.n)),svar=M.length>1?forspr?`${v(M[0])} won by ${fl(forspr,'day')}`:`${v(M[0])} and ${v(M[1])} got there on the same day`:M.length?`${v(M[0])} is the only one in ${navn}`:`No game is in ${navn} yet. ${v(R[0])} is closest`;
  return`<section>${hdr('Race to '+navn,`Which game ${M.length?'got':'gets'} there first in ${y}`,velger)}<b class="kfsv">${svar}</b><div class="kfk"><div class="kfh"><span></span><span></span>${kfAkse(y)}<span></span></div>${V.map((q,i)=>{const w=kfDag(q.k||idag,y).toFixed(2),n=q.x.n;return`<div><b class="${q.k?'':'m'}">${q.k?i+1:''}</b><button data-do="kfkort" data-id="${esc(n)}" aria-label="Show the ${esc(vis(n))} card">${kort(q.x,false,y+':')}</button><div class="kfb${q.k?'':' vent'}"><u style="width:${w}%;background:${spillfarge(n)}"></u><span style="left:${w}%">${q.k?kfIkon(r):ico(n)}</span></div><div><b>${q.k?jDag(q.k):`${dur(r[1]*60-visMin(q.x.m))} left`}</b><span class="m"><i class="el">${esc(vis(n))}</i>${q.k?`${fl(dager(n,q.k),'day')} of playing`:`${q.x.m<600?dur(q.x.m):heleTimer(q.x.m)} so far`}</span></div></div>`}).join('')}</div></section>`;
}
function rammeside(){
  const velg=`<div class="ss" role="group" aria-label="Show">${[['hunt','Hunt'],['aar','This year'],['race','Race']].map(([k,n])=>`<button data-do="kfvis" data-id="${k}" aria-pressed="${kfVis===k}">${n}</button>`).join('')}</div>`;
  return['Cards',{hunt:'Press a card to follow it to the next frame.',aar:'Every frame your cards have earned.',race:'The same frame, all your games.'}[kfVis],velg+kortVelger('jakten'),kfVis==='hunt'?jaktside():kfVis==='aar'?kfAaret():kfLop()];
}
const tilRamme=(v,r='')=>{kfVis=v;kfRamme=r;kfMerk='';if(page==='jakten')draw();else location.hash='jakten'};
// Høyreklikk på en ramme på streken.
const rammeMeny=(n,r)=>{const q=kvLop(n,valgtSerie()==='alle'?'':valgtSerie()).nar[r];return[...(q&&!q[2]&&rammeOkt(n,q[0])?[['calendar','Open the day',()=>KORTDO.rammedag(JSON.stringify([n,q[0]]))]]:[]),['flag','Race to '+r.toLowerCase(),()=>tilRamme('race',r)],['layers','All frames',()=>tilRamme('aar')]]};
const KRAMDO={kortside:k=>{if(k==='jakten')kfVis='hunt';if(page!==k)location.hash=k;else draw()},kfvis:k=>{kfVis=k;kfMerk='';draw()},kfaar:k=>{kfAar=k;kfMerk='';draw()},kframme:k=>{kfRamme=k;draw()},
  kfmerk:k=>{kfMerk=kfMerk===k?'':k;draw();document.querySelector('.kfr [aria-current]')?.scrollIntoView({block:'nearest',behavior:skRolig()?'auto':'smooth'})},kfkort:n=>{serie=iAar();valgt=n;kvFane='';location.hash='samlekort'}};
