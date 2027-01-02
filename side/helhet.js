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
function heMest(D){
  const a=Math.min(D[0].k,Math.max(0,age())),typer=mestV,S=nSkjult(),L=rank(group(a,0,'',typer?'c':'a')).filter(x=>x[1]>=1&&(typer?x[0]!==HIDE:!S(x[0])&&!mestBort(x[0]))),V=L.slice(0,6),R=L.slice(6),M=Math.max(1,...V.map(x=>x[1]));
  const velg=`<div class="ss mev" role="group" aria-label="Show programs or types">${[['','Programs'],['typer','Types']].map(([i,t])=>`<button data-do="mestv" data-id="${i}" aria-pressed="${mestV===i}">${t}</button>`).join('')}</div>`;
  return hdr('<a href="#pc-tid" data-tip="Open PC time">Most used</a>','',velg)+(V.length?`<div class="mu">${V.map(([n,m])=>typer?`<div class="${hueC(n)}"><i class="het">${ic(TIKON[n]||'layout-grid')}</i><b class="el">${visT(n)}</b><span>${dur(m)}</span>${bar(m/M*100)}</div>`:`<div class="${hueC(catOf(n))}">${ico(n)}<b class="el">${catOf(n)==='Spill'?tilSpill(n):esc(vis(n))}</b><span>${dur(m)}</span>${bar(m/M*100)}</div>`).join('')}</div>${R.length?`<a class="mre" href="#pc-tid"><span class="ik">${typer?'':R.slice(0,2).map(x=>ico(x[0])).join('')}</span><span>Everything else, ${fl(R.length,typer?'type':'program')}</span><b>${dur(add(R.map(x=>x[1])))}</b></a>`:''}`:empty('The programs you use show up here.'));
}
function helhet(){const D=heDager(),[t,u]=heTittel(D);return{t,u,h:heTall(D)+`<div class="r heh"><section>${hesGraf(D)}</section><section>${heMest(D)}</section></div>`}}
const HEDO={hevis:v=>{heVis=v;dagNull();dagV='';timeV=-1;kal='';if(oppRed)oppFerdig();draw()}};
