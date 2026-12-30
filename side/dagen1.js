/* Hours from day one på Time and stats: kurver som alle begynner den dagen du åpnet spillet. Settes inn foran start.js av build.py. */
// d1V er spillet som måles, d1Mot det ene det måles mot ('' er alle), og d1Aar om et helt år vises.
let d1V='',d1Mot='',d1Aar=false;
// Et spill som ble spilt den første uka MAYA målte, eller som har timer fra før, har en første dag vi ikke kjenner.
function d1Data(){
  const S=nSkjult(),F=new Map,D=Object.keys(store.days).filter(k=>until(k)<=0).sort();let start='';for(const k of D)for(const n in store.days[k].a)if(store.days[k].a[n]>=1){start||=k;if(catOf(n)==='Spill'&&!S(n)){const g=F.get(n)||F.set(n,{n,k,D:[],sum:0}).get(n);g.D.push([k,store.days[k].a[n]]);g.sum+=store.days[k].a[n]}}
  const grense=start&&pluss(start,7),L=[],U=[];for(const g of F.values())if(foer(g.n)>=1||g.k<grense)U.push(g);else if(g.D.length>=3)L.push(g);
  for(const g of L){g.dager=-until(g.k)+1;g.T=[];let s=0,i=0;for(let q=0;q<Math.min(365,g.dager);q++){const k=pluss(g.k,q);while(g.D[i]&&g.D[i][0]<=k)s+=g.D[i++][1];g.T.push(s)}}
  return{L:L.sort((a,b)=>b.sum-a.sum),U:U.sort((a,b)=>b.sum-a.sum)};
}
// Kurven stopper etter et år, men dagen spillet nådde timene, kan være senere.
const d1Naadd=(g,t)=>{let s=0;for(const[k,m]of g.D)if(visMin(s+=m)>=t*60)return Math.round((new Date(k)-new Date(g.k))/864e5)+1;return 0},d1T=m=>m>=60?nf(Math.floor(visMin(m)/60))+' h':dur(m),d1Tim=m=>m>=60?fl(Math.floor(visMin(m)/60),'hour'):dur(m);
function d1Linje(v,A,M){
  if(!A.length)return'Only one game so far. The next new one gets a line beside it';const m=d1Mot&&A.find(g=>g.n===d1Mot);
  if(m){const i=Math.min(v.T.length,m.T.length)-1,d=v.T[i]-m.T[i];return Math.abs(d)<1?'The same on the same day':`${d1Tim(Math.abs(d))} ${d>0?'ahead':'behind'} on the same day`}
  for(const t of[...M].reverse()){const a=d1Naadd(v,t),b=d1Naadd(A[0],t);if(a&&b)return a===b?`${vis(v.n)} and ${vis(A[0].n)} got to ${fl(t,'hour')} on the same day`:`${vis(v.n)} got to ${fl(t,'hour')} ${fl(Math.abs(a-b),'day')} ${a<b?'faster':'slower'} than ${vis(A[0].n)}`}
  return`${vis(v.n)} has been here for ${fl(v.dager,'day')}`;
}
function dagen1(){
  if(demo&&!gameSess().length)return'';const{L,U}=d1Data();if(!L.length)return'';
  const v=L.find(g=>g.n===d1V)||[...L].sort((a,b)=>b.k.localeCompare(a.k))[0],A=L.filter(g=>g!==v).slice(0,3);if(!A.some(g=>g.n===d1Mot))d1Mot='';const V=[v,...A],lang=V.some(g=>g.dager>60),N=lang&&d1Aar?365:60,F=ulikeFarger(V.map(g=>g.n)),M=Math.max(...V.map(g=>g.sum))<1500?[1,5,10]:[10,25,50];
  const top=Math.max(20,...V.map(g=>g.T[Math.min(N,g.T.length)-1])),[st,Y,akse]=linjeAkse(top,true),x=i=>i/(N-1)*100,y=m=>100-m/Y*100,hopp=N===60?1:5,I=Array.from({length:Math.ceil(N/hopp)},(_,i)=>Math.min(N-1,i*hopp));
  const bane=g=>{const P=I.filter(i=>i<g.T.length).map(i=>[x(i),y(g.T[i])]),s=Math.min(N,g.T.length)-1;if(P.at(-1)[0]<x(s))P.push([x(s),y(g.T[s])]);return P.length>1?curve(P):`M0 ${P[0][1]}h1`};
  // Bildet står der kurven slutter. Ligger to tett, skyves den nederste ned.
  const E=V.map((g,i)=>{const s=Math.min(N,g.T.length)-1;return{g,i,l:x(s),t:y(g.T[s])}}).sort((a,b)=>a.t-b.t);E.forEach((e,i)=>{for(const f of E.slice(0,i))if(Math.abs(f.l-e.l)<4&&e.t<f.t+10)e.t=f.t+10});
  const blek=g=>d1Mot&&g!==v&&g.n!==d1Mot?'d1b':'',merke=N===60?[1,10,20,30,40,50,60]:[1,60,120,180,240,300,365];
  const graf=`<div class="tog lin d1g">${Array.from({length:Math.round(Y/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/Y*100}%"><em>${akse(i*st)}</em></div>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${V.map((g,i)=>`<path class="c ${g===v?'d1v':''} ${blek(g)}" style="stroke:${F[i]}" d="${bane(g)}"/>`).reverse().join('')}</svg>${I.map(i=>{const R=V.filter(g=>i<g.T.length);return`<div class="col" tabindex="0" role="img" style="left:${x(i)}%;width:${100/(I.length-1)}%" data-tip="${esc(`Day ${i+1}`+(R.length?[...R].sort((a,b)=>b.T[i]-a.T[i]).map(g=>`\n\u0001${g.n}\t${dur(g.T[i])}`).join(''):'\nNot there yet'))}"></div>`}).join('')}${merke.map(d=>`<s class="d1s" style="left:${x(d-1)}%">${d===1?'Day 1':d}</s>`).join('')}${E.map(e=>{const p=`class="d1e ${blek(e.g)}" style="left:${e.l}%;top:${e.t}%"`;return e.g===v?`<span ${p}>${ico(e.g.n)}</span>`:`<button ${p} data-do="d1mot" data-id="${esc(e.g.n)}" aria-pressed="${d1Mot===e.g.n}" data-tip="${esc(`Only against ${vis(e.g.n)}`)}">${ico(e.g.n)}</button>`}).join('')}</div>`;
  const best=t=>{const Q=V.map(g=>d1Naadd(g,t)).filter(Boolean);return Q.length>1&&Math.min(...Q)},dag=g=>fmt(from(g.k),{day:'numeric',month:'long',...(g.k.slice(0,4)===iAar()?{}:{year:'numeric'})});
  const tab=`<div class="scroll"><table class="d1t"><thead><tr><th>Game</th>${M.map(t=>`<th>${t} h</th>`).join('')}<th>Day one</th><th>Now</th></tr></thead><tbody>${V.map(g=>`<tr><td><span title="${esc(vis(g.n))}">${ico(g.n)}${tilSpill(g.n)}</span></td>${M.map(t=>{const d=d1Naadd(g,t);return`<td class="${d&&d===best(t)?'up9':''}">${d?'Day '+d:'–'}</td>`}).join('')}<td>${dag(g)}</td><td>${d1T(g.sum)}</td></tr>`).join('')}</tbody></table></div>`;
  const ctl=d1Mot?`<button class="bt" data-do="d1mot" data-id="">${ic('x')}Show all</button>`:`<div class="ctl">${L.length>1?sel('d1velg',v.n,[...L].sort((a,b)=>b.k.localeCompare(a.k)).map(g=>[g.n,vis(g.n)]),'Game to measure'):''}${lang?`<div class="ss" role="group" aria-label="How far">${[['','60 days'],['1','A year']].map(([k,t])=>`<button data-do="d1aar" data-id="${k}" aria-pressed="${d1Aar===!!k}">${t}</button>`).join('')}</div>`:''}</div>`;
  return`<section class="d1">${hdr(d1Mot?`${esc(vis(v.n))} against ${esc(vis(d1Mot))}`:'Hours from day one',esc(d1Linje(v,A,M)),ctl)}${graf}${tab}${U.length?`<div class="d1u"><span class="m">${esc(vis(U[0].n))}${U.length>1?` and ${U.length-1} more were`:' was'} here before MAYA, so ${U.length>1?'their':'its'} day one is not known.</span>${U.length>1?'<button class="bt" data-do="d1uten">See them</button>':''}</div>`:''}</section>`;
}
document.addEventListener('change',e=>{if(e.target.id!=='d1velg')return;d1V=e.target.value;draw();$('d1velg')?.focus({preventScroll:true})});
const DEDO={d1mot:n=>{d1Mot=d1Mot===n?'':n;draw()},d1aar:k=>{d1Aar=!!k;draw()},d1uten:()=>box('Games from before MAYA',`<p class="m">Hours from Steam have no dates, and games from the first week may be older than that.</p>${d1Data().U.map(g=>`<div class="hl">${ico(g.n)}<div><b class="el">${tilSpill(g.n)}</b></div><span>${d1T(g.sum+foer(g.n))}</span></div>`).join('')}`)};
