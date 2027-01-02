/* Time and stats: det som kommer når du peker. Dagen i listen ved siden av grafen, dagen forstørret, uka over grafen, og hva som ligger bak én time. Settes inn foran start.js av build.py. */
/* ---------- Listen ved siden av grafen viser dagen du peker på ---------- */
let gpDag='';
// Er punktet flere dager, er a den eldste og b den nyeste. t er navnet på punktet.
function gpListe(k,b=k,t=''){
  const f=uten.size?'v:Spill':'c:Spill',flere=k!==b,m=flere?span(k,b,f):k?mins(k,f):iDag(f),S=dagsS(k,b).filter(s=>med(s.n,'Spill',f)),L=rank(group(k,b,f,'a')).filter(x=>x[1]>=1),mx=Math.max(1,L[0]?.[1]||1);
  return hdr(flere?esc(t):k?fmt(dayAt(k),{weekday:'long',day:'numeric',month:'long'}):'Today',m>=1?`${dur(m)}${S.length?` in ${fl(S.length,'session')}`:''}`:flere?'No games these days':'No games this day')+L.slice(0,6).map(([n,q])=>{const O=S.filter(s=>s.n===n),t=O.length?flere||O.length>2?fl(O.length,'session'):O.map(s=>`${klok(s.s)} to ${pagar(s)?'now':klokE(s)}`).join(', '):'';return line(n,dur(q),q/mx*100,[t],ico(n),spillfarge(n))}).join('');
}
const dagsS=(k,b=k)=>{const a=+dayAt(k),e=+dayAt(b-1);return gameSess().filter(s=>s.s>=a&&s.s<e)};
const gpBort=()=>{if(!gpDag)return;gpDag='';document.querySelector('.gpd')?.remove();document.querySelector('.gpk0')?.classList.remove('gpk0')};
function gpVis(c){
  const i=c&&GRAF&&page==='spill'&&!tallV&&!iGraf.length?kolonner().indexOf(c):-1,b=GRAF?.[i],H=document.querySelector('#view .msp')?.closest('section');if(!b||b.no||grafStor||!H||innerWidth<=1000)return gpBort();const id=b.a+'|'+b.b;
  if(gpDag===id&&H.querySelector('.gpd'))return;gpBort();gpDag=id;H.classList.add('gpk0');const d=document.createElement('div');d.className='gpd';d.setAttribute('aria-hidden','true');d.innerHTML=gpListe(b.a,b.b,b.full);H.append(d);
}
document.addEventListener('pointermove',e=>gpVis(e.buttons?null:e.target.closest?.('#plot>.col,#plot>.gtn')?.matches('.col')?e.target.closest('.col'):null));
document.addEventListener('focusin',e=>gpVis(e.target.matches?.('#plot>.col:focus-visible')?e.target:null));document.documentElement.addEventListener('pointerleave',gpBort);addEventListener('hashchange',gpBort);
/* ---------- Boksene ---------- */
const gpRad=(n,m)=>`<div class="ttr">${ico(n)}<span class="el">${esc(vis(n))}</span><b>${dur(m)}</b></div>`,gpTopp=(t,m)=>`<h6 class="gpt"><span>${t}</span><b>${dur(m)}</b></h6>`;
// Uka du peker på i rekka øverst.
function gpUke(u){
  const f=uten.size?'v:Spill':'c:Spill',K=[6,5,4,3,2,1,0].map(d=>u*7+d),V=K.map(k=>k?mins(k,f):iDag(f)),M=Math.max(1,...V),L=rank(group(u*7+6,u*7,f,'a')).filter(x=>x[1]>=1),a=dayAt(u*7+6),b=dayAt(u*7);
  return gpTopp(`${a.getMonth()===b.getMonth()?a.getDate():fmt(a,{day:'numeric',month:'long'})} to ${fmt(b,{day:'numeric',month:'long'})}`,add(V))+`<div class="gps">${V.map((m,i)=>`<span><i style="height:${m/M*100}%"></i><em>${fmt(dayAt(K[i]),{weekday:'short'})}</em></span>`).join('')}</div>${L.slice(0,3).map(([n,m])=>gpRad(n,m)).join('')}${L.length>3?`<p class="m">and ${L.length-3} more</p>`:''}`;
}
// Dagen forstørret, med øktene på klokkeslettet. Bare når grafen fyller vinduet.
function gpLupe(i){
  const b=GRAF?.[i];if(!b||b.a!==b.b||b.no||!grafStor||page!=='spill')return'';const k=b.a,a=+dayAt(k),S=dagsS(k).filter(s=>med(s.n,'Spill',uten.size?'v:Spill':'c:Spill')),L=rank(group(k,k,uten.size?'v:Spill':'c:Spill','a')).filter(x=>x[1]>=1);if(!L.length)return'';
  const T=S.flatMap(s=>[dagTime(k,s.s),dagTime(k,s.e)]),h0=T.length?Math.max(0,Math.min(21,Math.floor(Math.min(...T)/3)*3)):0,h1=T.length?Math.max(h0+6,Math.min(30,Math.ceil(Math.max(...T)/3)*3)):24,N=[...new Set(S.map(s=>s.n))],F=ulikeFarger(N),p=h=>(h-h0)/(h1-h0)*100;
  return gpTopp(k?fmt(dayAt(k),{weekday:'long',day:'numeric',month:'long'}):'Today',add(L.map(x=>x[1])))+(S.length?`<div class="gpb">${S.map(s=>`<i style="left:${p(dagTime(k,s.s))}%;width:${Math.max(.8,p(dagTime(k,s.e))-p(dagTime(k,s.s)))}%;background:${F[N.indexOf(s.n)]}"></i>`).join('')}</div><div class="gpa">${Array.from({length:(h1-h0)/3+1},(_,j)=>`<span>${p2((h0+j*3)%24)}</span>`).join('')}</div>`:'<p class="m">The hours are not known for this day.</p>')+`<div class="gpl">${L.slice(0,4).map(([n,m])=>`<span>${ico(n)}${dur(m)}</span>`).join('')}</div>`;
}
TITT.push(['.urk [data-do=peruke]',250,e=>gpUke(+e.dataset.id),e=>'uke'+e.dataset.id],['.gstor #plot>.col',0,e=>gpLupe(kolonner().indexOf(e)),e=>'lupe'+kolonner().indexOf(e),true]);
/* ---------- Bak én time ---------- */
// eierkart legger det som ligger bak hver rute i EKBAK.
const EKBAK=new Map;
function gpTime(id){const x=EKBAK.get(id);if(!x)return'';const L=x.L,s=add(L.map(q=>q[1]));return gpTopp(x.t,s)+L.slice(0,5).map(([n,m])=>gpRad(n,m)+`<span class="gpm"><i style="width:${m/L[0][1]*100}%;background:${spillfarge(n)}"></i></span>`).join('')+(L.length>5?`<p class="m">and ${L.length-5} more</p>`:'')}
document.addEventListener('click',e=>{const r=e.target.closest?.('[data-ekt]');if(!r)return;e.stopPropagation();const id=r.dataset.ekt;if(tittVed===id&&tittFast)return tittBort();tip.hidden=true;tittVis(r,id,gpTime(id),true)},true);
document.addEventListener('keydown',e=>{
  const r=e.target.closest?.('[data-ekt]');if(!r)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();r.click();return}const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-24,ArrowDown:24}[e.key];if(!d)return;e.preventDefault();
  const A=[...r.closest('.tkart').querySelectorAll('i[data-tip]')];let i=A.indexOf(r)+d;while(A[i]&&!A[i].dataset.ekt)i+=d;if(A[i]){r.tabIndex=-1;A[i].tabIndex=0;A[i].focus()}
});
