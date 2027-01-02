/* Overview for uka og måneden: samme side, med tallene, grafen og listen for hele perioden. Settes inn foran start.js av build.py. */
// heVis er '', 'uke' eller 'mnd'. Bryteren står på samme sted i alle tre, og alt til høyre for den er likt.
let heVis='';
const heBryter=()=>`<div class="ss" role="group" aria-label="Show">${[['','Today'],['uke','Week'],['mnd','Month']].map(([k,n])=>`<button data-do="hevis" data-id="${k}" aria-pressed="${heVis===k&&(!!k||!dagK())}">${n}</button>`).join('')}</div>`;
// Alle dagene i perioden, også dem som ikke har vært. før er samme dag uka eller måneden før.
function heDager(){
  const nå=new Date(),y=nå.getFullYear(),m=nå.getMonth(),uke=heVis==='uke',N=uke?7:new Date(y,m+1,0).getDate(),a=uke?(nå.getDay()+6)%7:nå.getDate()-1,forrige=new Date(y,m,0).getDate();
  return Array.from({length:N},(_,i)=>({k:a-i,i,d:dayAt(a-i),før:uke?a-i+7:i<forrige?-until(key(new Date(y,m-1,i+1))):null}));
}
const heMnd=(d=0)=>{const n=new Date();return fmt(new Date(n.getFullYear(),n.getMonth()+d,1),{month:'long'})};
function heTittel(D){
  const a=D[0].d,b=dayAt(0),igjen=D.length-1-D.findIndex(x=>!x.k),dag=d=>fmt(d,{weekday:'long',day:'numeric',...(a.getMonth()===b.getMonth()&&d===a?{}:{month:'long'})});
  return heVis==='uke'?['This week',igjen===6?`${fmt(b,{weekday:'long',day:'numeric',month:'long'})}, the first day`:`${dag(a)} to ${dag(b)}`]:[heMnd(),D[0].k?`1 to ${b.getDate()} ${heMnd()}, ${igjen?`${fl(igjen,'day')} left`:'the last day'}`:'The first day of the month'];
}
function heTall(D){
  const T=(i,h,n,f)=>{const r=etRegn({hva:f,naar:heVis,mot:'f'});return`<div><h3><i class="${h}">${ic(i)}</i>${n}</h3><div class="v"><b>${dur(r.m)}</b></div><p class="el">${r.u.replace(/ by now$/,'')}</p></div>`};
  const M=D.filter(x=>x.k>=0&&x.k<=age()),S=M.filter(x=>mins(x.k,'c:Spill')>=1),uten=M.filter(x=>!S.includes(x)),u=!S.length?'No games yet':!uten.length?'Every day so far':uten.length===1?uten[0].k?`Missed only ${heVis==='uke'?fmt(uten[0].d,{weekday:'long'}):fmt(uten[0].d,{day:'numeric',month:'long'})}`:'Every day but today':`${fl(uten.length,'day')} without`;
  return`<div class="kp">${T('monitor','bl','On the PC','')}${T('gamepad-2','gr','Played','c:Spill')}${T('sparkles','li','AI time','c:AI')}<div><h3><i class="or">${ic('flame')}</i>Days with games</h3><div class="v"><b>${S.length} of ${M.length}</b></div><p class="el">${u}</p></div></div>`;
}
function heGraf(D){
  const n=age(),harFør=D.every(x=>x.før===null||x.før<=n),uke=heVis==='uke',N=D.length-1;
  const B=D.map(x=>{const no=x.k<0||x.k>n,m=no?0:x.k?mins(x.k):iDag(''),G=no?[]:rank(group(x.k,x.k,'c:Spill','a')).filter(g=>g[1]>=1&&!nSkjult()(g[0]));return{l:uke?WD[x.i]:x.i%5?'':String(x.i+1),full:fmt(x.d,{weekday:'long',day:'numeric',month:'long'}),m,no,nt:x.k<0?'Still to come':'',t:x.i,g:no?0:x.k?mins(x.k,'c:Spill'):iDag('c:Spill'),s:G[0]?.[0],...(harFør?{u:x.før===null?0:mins(x.før),un:uke?'Last week':heMnd(-1)}:{}),ek:G.slice(0,3).map(([p,t])=>`\n\u0001${vis(p)}\t${dur(t)}`).join(''),do:no||m<1?'':`data-do="rekdag" data-id="${key(x.d)}"`}});
  const Y=plotTopp(B),X=i=>i/N*100,L=B.filter(b=>!b.no).map(b=>[X(b.t),100-b.g/Y*100]),iDagen=D.find(x=>!x.k),b0=B[iDagen.i],c=curve(L);
  const lag=(L.length>1?`<svg class="dgf" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="--q:var(--gr)"><path class="u" d="${c}L${L.at(-1)[0]} 100L${L[0][0]} 100Z"/><path d="${c}"/></svg>`:'')+(uke?B.map(b=>b.s?`<span class="hei" style="left:${X(b.t)}%">${ico(b.s)}</span>`:'').join(''):'')+`<i class="naa" style="left:${X(iDagen.i)}%;top:${100-b0.m/Y*100}%"></i>`;
  return hdr(uke?'Your week':'Your month',uke?'From Monday until now':'From the 1st until now',uke?'<a class="bt" href="#uka">See the week</a>':'')+`<p class="lg2"><span><i></i>On the PC</span><span class="heg"><i></i>Games</span>${harFør?`<span class="hef"><i></i>${uke?'Last week':heMnd(-1)}</span>`:''}</p>`+plot(B,'',lag);
}
function heMest(D){
  const a=Math.min(D[0].k,Math.max(0,age())),typer=mestV,S=nSkjult(),L=rank(group(a,0,'',typer?'c':'a')).filter(x=>x[1]>=1&&(typer?x[0]!==HIDE:!S(x[0])&&!mestBort(x[0]))),V=L.slice(0,6),R=L.slice(6),M=Math.max(1,...V.map(x=>x[1]));
  const velg=`<div class="ss mev" role="group" aria-label="Show programs or types">${[['','Programs'],['typer','Types']].map(([i,t])=>`<button data-do="mestv" data-id="${i}" aria-pressed="${mestV===i}">${t}</button>`).join('')}</div>`;
  return hdr('<a href="#pc-tid" data-tip="Open PC time">Most used</a>','',velg)+(V.length?`<div class="mu">${V.map(([n,m])=>typer?`<div class="${hueC(n)}"><i class="het">${ic(TIKON[n]||'layout-grid')}</i><b class="el">${visT(n)}</b><span>${dur(m)}</span>${bar(m/M*100)}</div>`:`<div class="${hueC(catOf(n))}">${ico(n)}<b class="el">${catOf(n)==='Spill'?tilSpill(n):esc(vis(n))}</b><span>${dur(m)}</span>${bar(m/M*100)}</div>`).join('')}</div>${R.length?`<a class="mre" href="#pc-tid"><span class="ik">${typer?'':R.slice(0,2).map(x=>ico(x[0])).join('')}</span><span>Everything else, ${fl(R.length,typer?'type':'program')}</span><b>${dur(add(R.map(x=>x[1])))}</b></a>`:''}`:empty('The programs you use show up here.'));
}
function helhet(){const D=heDager(),[t,u]=heTittel(D);return{t,u,h:heTall(D)+`<div class="r heh"><section>${heGraf(D)}</section><section>${heMest(D)}</section></div>`}}
const HEDO={hevis:v=>{heVis=v;dagNull();dagV='';timeV=-1;kal='';if(oppRed)oppFerdig();draw()}};
