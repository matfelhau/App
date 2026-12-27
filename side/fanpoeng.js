/* Fantasy: poengene time for time, ukene med snitt, timer og måneder, og budsjettet. Settes inn foran start.js av build.py. */
let fUke='',fUkA=false; // fUke er uka du måler mot, tom er forrige uke. fUkA er om listen er åpen.
/* ---------- Poengene time for time ---------- */
// Poengene laget L hadde fått på et tidspunkt i uka u. Samme regning som søylene: hele minutter per spill, og kapteinen dobler fra det første.
function fBane(A,L,u){
  const S=L.map((n,i)=>{const m=fFinn(A,n)?.m,N=m&&m!==n?[n,m]:[n],B=[];let s=0;for(let d=0;d<7;d++){const k=pluss(u,d);B.push({s,f:N.map(x=>dagBit(x,k))});s+=add(N.map(x=>store.days[k]?.a?.[x]||0))}return{n,N,i,B}});
  const min=(x,T)=>{const d=Math.max(0,Math.min(6,Math.round((from(key(T))-from(u))/864e5))),b=x.B[d];return Math.floor(b.s+add(b.f.map(f=>f(T)))+1e-6)};
  return{S,ved:T=>add(S.map(x=>fPoeng(min(x,T),!x.i))),spill:(x,T)=>fPoeng(min(x,T),!x.i)};
}
// Uka det måles mot: den valgte, ellers forrige. Finnes ingen av dem, er det ingen stiplet strek.
const fMotUke=f=>f.hist.find(h=>h.u===fUke&&h.u<f.uke)||f.hist.find(h=>h.u===pluss(f.uke,-7));
const fTidsrom=t=>t<6?'night':t<12?'morning':t<18?'afternoon':'evening';
function fKommer(A,f,p){
  const u=f.uke,nå=Date.now(),B=fBane(A,f.lag,u),h=fMotUke(f),H=h?fBane(A,h.L,h.u):null,iDag=(new Date().getDay()+6)%7,smal=($('main').clientWidth||900)<620,d0=smal?Math.max(0,Math.min(3,iDag)):0,a=+from(pluss(u,d0)),b=+from(pluss(u,7)),x=T=>(T-a)/(b-a)*100;
  // Et punkt hver time. Klokkeslettet er det samme i begge ukene, også når klokka stilles.
  const T=(v,til)=>{const L=[];for(let d=d0;d<7;d++)for(let t=0;t<24;t+=1){const q=+new Date(from(pluss(v,d)).setHours(t));if(q<=til)L.push(q)}L.push(Math.min(til,+from(pluss(v,7))));return L};
  const den=h?T(h.u,1/0).map((q,i,L)=>[i/(L.length-1)*100,H.ved(q)]):[],denne=T(u,nå).map(q=>[x(q),B.ved(q)]),[st,Y,akse]=linjeAkse(Math.max(10,p,...den.map(q=>q[1])),false),y=v=>100-v/Y*100,sti=L=>L.map(([X,v],i)=>`${i?'L':'M'}${nf2(X)} ${nf2(y(v))}`).join('');
  const nåPkt=[x(nå),B.ved(nå)],sist=h?(()=>{const n=new Date,q=from(pluss(h.u,iDag));return H.ved(+q.setHours(n.getHours(),n.getMinutes()))})():0,d=p-sist;
  // Hver økt som ga poeng, er et felt på kurven. To økter tett på hverandre har hvert sitt.
  const lag=new Map(B.S.flatMap(s=>s.N.map(n=>[n,s]))),hopp=store.sess.filter(o=>lag.has(o.n)&&o.e>a&&o.s<b).sort((q,r)=>q.s-r.s).map(o=>{const s=lag.get(o.n),fra=Math.max(o.s,a),til=Math.min(o.e,nå,b);return{o,s,fra,til,v:B.spill(s,til)-B.spill(s,fra)}}).filter(o=>o.v>0).map(o=>{const X=x(o.fra),w=Math.max(1.4,x(o.til)-X);return`<button class="fjo" data-do="fhopp" data-id="${esc(eoAdr(o.o))}" style="left:${X}%;width:${w}%;--k:${spillfarge(o.o.n)}" data-tip="${esc(`+${nf(o.v)} on ${fmt(o.o.s,{weekday:'long'})} ${fTidsrom(new Date(o.o.s).getHours())}\n${vis(o.s.n)}\t${dur((o.til-o.fra)/Math.max(1,o.o.e-o.o.s)*o.o.m)}${o.s.i?'':', 2x'}`)}"><i style="top:${y(B.ved(o.til))}%"></i></button>`}).join('');
  const ukn=q=>`Week ${week(from(q))}`,velger=f.hist.length?`<span class="kalw lgw fuv"><button class="bt" data-do="fuka" id="fub" aria-expanded="${fUkA}" aria-label="Compare with">${h?ukn(h.u):'Compare with'}${ic('chevron-down')}</button>${fUkA?`<span class="kal meny lgm" role="group" aria-label="Compare with">${[...f.hist].reverse().slice(0,30).map(q=>`<button data-do="fukv" data-id="${q.u}" aria-current="${q.u===h?.u}"><span>${ukn(q.u)}</span><span class="m">${nf(q.p)}</span></button>`).join('')}</span>`:''}</span>`:'';
  const under=h?`${d?`<b class="${d>0?'opp':'ned'}">${fl(Math.abs(d),'point')} ${d>0?'ahead':'behind'}</b> of`:'<b>Level</b> with'} ${ukn(h.u).toLowerCase()} at this time`:'Hour by hour';
  return`<section class="fko"><div class="t"><div><h2>The points come in</h2><p class="m">${d<0?under.replace('</b> of','</b>'):under}</p></div>${velger}</div><div class="tog fkg">${Array.from({length:Math.round(Y/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/Y*100}%"><em>${akse(i*st)}</em></div>`).join('')}${hopp}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="fl" d="${sti(denne)}L${nf2(nåPkt[0])} 100L0 100Z"/>${den.length?`<path class="c den" d="${sti(den)}"/>`:''}<path class="c" d="${sti(denne)}"/></svg><i class="fkn" style="left:${nåPkt[0]}%;top:${y(nåPkt[1])}%"></i>${Array.from({length:7-d0},(_,i)=>`<s class="${i+d0===iDag?'na':''}" style="left:${(i+.5)/(7-d0)*100}%">${WD[i+d0]}</s>`).join('')}</div></section>`;
}
const nf2=v=>Math.round(v*100)/100;
/* ---------- Your weeks ---------- */
const fTimer=(A,L,u)=>add(L.map(n=>fMin(A,n,u))),fKortTid=m=>m>=60?dur(m).replace(/ min$/,''):dur(m),fMnd=u=>key(from(pluss(u,3))).slice(0,7);
// Søylen for en uke, delt i spillene poengene kom fra, og boksen med plassen, timene og hele laget.
function fSoyle(A,h,T,venstre,nr,av){
  const P=fPer(A,h.L,h.u),s=add(P),R=h.L.map((n,i)=>({n,p:P[i],k:!i})),høy=Math.max(4,h.p/T*150),t=fTimer(A,h.L,h.u);
  return`<i class="fsy" style="height:${høy}px">${s&&h.p?R.filter(x=>x.p).sort((a,b)=>a.p-b.p).map(x=>`<s style="flex:${x.p};--c:${spillfarge(x.n)}"></s>`).join(''):''}${nr&&høy>=24?`<em>${plass(nr)}</em>`:''}</i><div class="flb ${venstre?'':'vn'}"><h6>${fl(h.p,'point')}<span class="m">Week ${h.w}${nr?`, ${nr===1?'best':`${plass(nr)} best`} of ${nf(av)}`:''}</span></h6><p class="m">${t?`${dur(t)} of play`:'Nothing played'}</p>${[...R].sort((a,b)=>b.p-a.p).map(x=>`<span class="${x.p?'':'nul'}">${fIko(A,x.n)}<b class="el">${esc(vis(x.n))}</b>${x.k?'<em class="f2x">2x</em>':''}<u>${nf(x.p)}</u></span>`).join('')}</div>`;
}
function fUker(f,p,A){
  const H=[...f.hist.slice(-7).map(h=>({w:week(from(h.u)),p:h.p,u:h.u,L:h.L})),...(p===null?[]:[{w:week(from(f.uke)),p,na:true,u:f.uke,L:f.lag}])];
  if(!f.hist.length)return`<section>${hdr('Your weeks','')}<div class="hl ftl"><i class="app ftr">${ic('trophy')}</i><div><b>${f.lag.length?'This is your first week':'Your first week is waiting for a team'}</b><span class="m">After that you play against your own best.</span></div></div></section>`;
  const T=Math.max(1,...H.map(h=>h.p)),alle=[...f.hist.map(h=>h.p),...(p===null?[]:[p])],nr=h=>alle.length>2&&h.p?1+alle.filter(v=>v>h.p).length:0,snitt=f.hist.length>1?Math.round(add(f.hist.map(h=>h.p))/f.hist.length):null;
  const diff=h=>h.na?'<u>so far</u>':snitt===null?'':(d=>d?`<u class="${d>0?'opp':'ned'}">${d>0?'+':'−'}${nf(Math.abs(d))}</u>`:'')(h.p-snitt);
  // Uka hører til måneden torsdagen ligger i, og summen er for hele måneden, også ukene som ikke får plass.
  const M=[];for(const h of H){const k=fMnd(h.u);if(M.at(-1)?.k===k)M.at(-1).n++;else M.push({k,n:1})}const nåM=p===null?'':fMnd(f.uke),sum=k=>add(f.hist.filter(h=>fMnd(h.u)===k).map(h=>h.p))+(k===nåM?p:0),mn=(k,o)=>fmt(from(k+'-15'),{month:o,...(k.slice(0,4)===nøkkelÅr()?{}:{year:o==='long'?'numeric':'2-digit'})});
  return`<section>${hdr('Your weeks',snitt===null?`Points, last ${H.length} weeks`:'Points, and how far from your average')}<div class="fuw"><div class="fuk" style="--n:${H.length}">${H.map((h,i)=>`<div class="${h.na?'na':''}" tabindex="0" aria-label="Week ${h.w}, ${fl(h.p,'point')}"><b>${nf(h.p)}${diff(h)}</b>${fSoyle(A,h,T,i<H.length/2,nr(h),alle.length)}<span class="m">wk ${h.w}</span><span class="m">${(t=>t?fKortTid(t):'–')(fTimer(A,h.L,h.u))}</span></div>`).join('')}${snitt===null?'':`<p class="fuav" style="--b:${snitt/T*150}px"><span>avg ${nf(snitt)}</span></p>`}</div><div class="fuk fmn" style="--n:${H.length}">${M.map(m=>`<p class="${m.n<2?'en':''}" style="grid-column:span ${m.n}"><b><span>${mn(m.k,'long')}</span><span>${mn(m.k,'short')}</span>${m.k===nåM?'<i> so far</i>':''}</b><span class="m">${nf(sum(m.k))}<i> points</i></span></p>`).join('')}</div></div></section>`;
}
const nøkkelÅr=()=>key(Date.now()).slice(0,4);
// Boksen for et spill på laget: poengene i uka, timene, og hvor fast det er.
function fFast(A,f,n,p,min){const x=fFinn(A,n),er=q=>q===n||x&&(q===x.n||q===x.m),U=f.hist.filter(h=>h.L.some(er)),i=add(U.map(h=>{const j=h.L.findIndex(er);return fPoeng(fMin(A,n,h.u),!j)}));return`${vis(n)}\n\u0001This week\t${fl(p,'point')}\n\u0001Played\t${min?dur(min):'Not yet'}\n\u0001On the team\t${fl(U.length+1,'week')}\n\u0001Points in all\t${nf(i+p)}`}
/* ---------- Budsjettet ---------- */
// f.bud er grensen uka spilles med, og f.nbud den neste får. Uten budsjett finnes ingen av dem. f.dyr er mandagen laget var for dyrt.
const FBUD={250:'Easy',225:'Normal',200:'Hard'},fNesteBud=f=>f.nbud??f.bud??0;
function fRensBud(f){for(const k of['bud','nbud'])if(k in f&&f[k]!==0&&!has(FBUD,String(f[k])))delete f[k];if('dyr' in f&&!fDag(f.dyr))delete f.dyr}
// Prisen fra Game Market mandag kl. 00.00. Et spill uten pris koster 10. Før mandagen er kommet, er det prisen nå.
function fPris(A,n,u,K){const m=fFinn(A,n)?.m,P=K.get(n)||K.get(m);if(!P)return 10;return u>key(Date.now())?P.at(-1):P[P.length-2-dgSiden(u)]??10}
const fKoster=(A,L,u,K)=>Math.round(add(L.map(n=>fPris(A,n,u,K)))*10)/10,en1=v=>nf(v,1);
const fRaad=(A,f,L,u)=>{const g=fNesteBud(f);return!g||fKoster(A,L,u,kurser())<=g};
// Neste lag tar over, hvis det er råd til det. Ellers spiller laget fra uka før videre.
function fTaOver(A,f,u){if(f.neste.length!==FEM)return;if(!fRaad(A,f,f.neste,u)){f.dyr=u;return}f.lag=f.neste;f.neste=[];const g=fNesteBud(f);if(g)f.bud=g;else delete f.bud;delete f.nbud;delete f.dyr}
const fDyrt=f=>f.dyr===f.uke?`<div class="fdy" role="status">${ic('coins')}<div><b>${f.lag.length?'Last week’s team is playing':'Your team costs too much'}</b><span class="m">Take out one game to save the new one.</span></div></div>`:'';
function fBudsjett(A,f,L,u){
  const g=fNesteBud(f),bryter=`<div class="fbu"><label for="fbud"><input type="checkbox" class="sw" role="switch" id="fbud" ${g?'checked':''}>With a budget</label>${g?`<div class="ss" role="group" aria-label="Coins to spend">${Object.entries(FBUD).reverse().sort((a,b)=>b[0]-a[0]).map(([k,t])=>`<button data-do="fbudv" data-id="${k}" aria-pressed="${+k===g}">${t} ${k}</button>`).join('')}</div>`:''}</div>`;if(!g)return bryter;
  const K=kurser(),P=L.map(n=>fPris(A,n,u,K)),s=fKoster(A,L,u,K),r=Math.round((g-s)*10)/10,T=Math.max(g,s);
  return bryter+`<div class="fbs"><p><span><b>${en1(s)}</b> <span class="m">of ${g} coins used</span></span><span class="${r<0?'ned':'opp'}">${r<0?`${en1(-r)} coins too much`:`${en1(r)} coins left`}</span></p><div class="${r<0?'dyrt':''}">${L.map((n,i)=>`<i style="width:${P[i]/T*100}%;--k:${spillfarge(n)}" title="${esc(vis(n))} ${en1(P[i])}"></i>`).join('')}</div>${u>key(Date.now())?'<p class="m">Next week’s prices are set on Monday. A game you play a lot before then costs more.</p>':''}</div>`;
}
const fMedPris=(A,f,u)=>{if(!fNesteBud(f))return()=>'';const K=kurser();return n=>en1(fPris(A,n,u,K))};
const FPDO={fuka:()=>{fUkA=!fUkA;draw();fUkA&&document.querySelector('.fuv [aria-current=true]')?.focus()},fukv:u=>{fUke=u;fUkA=false;draw();$('fub')?.focus()},fhopp:a=>{location.hash=a},
  fbudv:k=>{const A=bibliotek(),f=fantasy(A);f.nbud=+k;if(!f.neste.length&&f.lag.length)f.neste=[...f.lag];fSett(f.neste)}};
document.addEventListener('change',e=>{if(e.target.id==='fbud'&&!venterPåFil())FPDO.fbudv(e.target.checked?225:0);else if(e.target.id==='fbud')draw()});
document.addEventListener('click',e=>{if(fUkA&&e.target.isConnected&&!e.target.closest('.fuv')){fUkA=false;draw()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&fUkA){e.stopImmediatePropagation();fUkA=false;draw();$('fub')?.focus()}});
addEventListener('hashchange',()=>{fUkA=false});
