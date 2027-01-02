/* Uka di på én side, fra mandag til søndag. Settes inn foran start.js av build.py. */
// ukdag er dagen som er åpen, og uvApen sier om listen over uker er åpen.
let uke='',ukdag='',uvApen=false;
const dagerSiden=k=>-until(k);
const forsteUke=()=>{const f=maalteDager().filter(k=>{for(const n in store.days[k].a)if(store.days[k].a[n]>0)return true}).sort()[0];return f?mandag(+from(f)):''};
// Verdien av alt i Game Market på slutten av dagen k dager siden.
const verdiDag=(K,k)=>{const til=+dayAt(k-1);return ubrukt(til)+fiVerdi(K,k)-bnkGjeld(til)+[...new Set(handler().map(h=>h[1]))].reduce((s,g)=>s+eier(g,til)*(K.get(g)?.at(-1-k)??10),0)};
function ukeTall(u,k0,k1,nå,S){
  const n=k0-k1+1,tot=span(k0,k1,'c:Spill'),fu=forsteUke(),før=u>fu&&(pluss(u,-7)>fu||!!store.days[fu]),was=før?span(k0+7,k1+7,'c:Spill'):0,R=[['clock','bl','Played',dur(tot),tot<1?'':delta(tot,was),was>=1?nå&&n<7?`${dur(was)} by ${WD[n-1]} last week`:`${dur(was)} the week before`:`${fl(S.length,'session')}`]];
  if(handler().some(h=>h[0]<+dayAt(k1-1))){const K=kurser(),a=verdiDag(K,k0+1),b=verdiDag(K,k1),d=Math.round(b-a);R.push(['trending-up','gr','Game Market',(d>0?'+':d<0?'−':'')+nf(Math.abs(d)),'',`${nf(b)} coins in total`])}
  const Vtur=veVei().V,mus=k=>Vtur.findLast(q=>q.k<k)?.m||0,m0=mus(u),m1=mus(pluss(u,7));
  if(m1>m0){const a=reise(m0),b=reise(m1),ny=b.tur>a.tur||b.i>a.i;R.push(['map-pin','li','World',ned0((m1-m0)/10)+' km','',ny&&(b.i||b.tur>a.tur)?`You passed ${b.P[b.i][0]}`:nå?`${opp0(b.igjen)} km to ${b.neste}`:`On the way to ${b.neste}`])}
  if(!utfSkjult('fantasy')&&store.fantasy&&Array.isArray(store.fantasy.hist)){const f=fantasy(),P=x=>x===f.uke&&f.lag.length?fSum(bibliotek(),f.lag,x):f.hist.find(h=>h.u===x)?.p??null,p=P(u),v=nå?null:P(pluss(u,-7)),K=(nå?f.lag:f.hist.find(h=>h.u===u)?.L)?.[0];
    if(p!==null)R.push(['trophy','or','Fantasy',fl(p,'point'),'',v!==null?p===v?'Same as the week before':`${nf(Math.abs(p-v))} ${p>v?'more':'fewer'} than the week before`:K?`${esc(vis(K))} ${nå?'is':'was'} captain`:''])}
  const L=S.reduce((m,x)=>!m||x.m>m.m?x:m,null),D=Array.from({length:n},(_,i)=>mins(k0-i,'c:Spill')).filter(m=>m>=1).length;
  return[...R,['timer','or','Longest session',L?dur(L.m):'–','',L?`<span title="${esc(vis(L.n))}, ${fmt(L.s,{weekday:'long'})}">${esc(vis(L.n))}</span>`:'No sessions'],['calendar','li','Days with games',`${D} of ${n}`,'',D?`${dur(tot/D)} on average`:'No games yet'],['history','bl','Sessions',nf(S.length),'',S.length?`${dur(add(S.map(x=>x.m))/S.length)} each`:'No sessions']].slice(0,4);
}
// Bildet av spillet fyller søylen. Er den lavere enn 24 piksler, eller har spillet ikke noe bilde, står ikonet der, mindre når søylen er lav.
// Hver dag med timene over, og samme dag uka før som en smal, lys søyle til venstre (ho-forrige A, 2.1.2027). før sier om uka før ble målt. Begge har den samme målestokken.
const ukForr=(nå)=>nå?['This week','Last week']:['Week '+week(from(uke)),'Week '+week(from(pluss(uke,-7)))];
function ukeDager(k0,k1,før,nå){
  const D=Array.from({length:7},(_,i)=>{const k=k0-i,L=k<k1?[]:rank(group(k,k,'c:Spill','a')).filter(x=>x[1]>=1);return{k,L,m:add(L.map(x=>x[1])),f:før?mins(k+7,'c:Spill'):0}}),top=Math.max(...D.map(d=>d.m)),B=D.find(d=>d.m===top),skala=Math.max(top,...D.map(d=>d.f)),H=før?200:178,[dN,fN]=ukForr(nå);
  return hdr('Day by day',før?`<span class="ukfork"><span><i></i>${dN}</span><span><i></i>${fN}</span></span>`:(top>=1?`${B.k?fmt(dayAt(B.k),{weekday:'long'}):'Today'} was the big one`.replace('Today was','Today is'):'No games yet'))+`<div class="ukd ${før?'mf':''} ${D.some(d=>key(dayAt(d.k))===ukdag&&d.m)?'vlg':''}">${D.map((d,i)=>{
    const blokk=([n,m])=>{const y=h(m),x=n&&y>=24?medNavn(n):null;if(x&&spillBilde(x)){VIST.set(x.id,x);return`<i class="blokk ukbi" style="height:${y}px"><span class="bi" data-pic="${esc(x.id)}"></span></i>`}return`<i class="blokk${y<32?' ukli':''}" style="height:${y}px;${y<32?`--u:${Math.min(22,Math.floor(y-6))}px;`:''}--q:${n?spillfarge(n):'var(--ga)'}">${y>=32?n?ico(n):`<b>+${d.L.length-3}</b>`:n&&y>=16?ico(n):''}</i>`},V=d.L.length>4?[...d.L.slice(0,3),['',add(d.L.slice(3).map(x=>x[1]))]]:d.L,h=m=>Math.max(6,m/skala*H),k=key(dayAt(d.k)),op=ukdag===k&&d.m>0,fh=d.f>=1?Math.max(3,d.f/skala*H):0,tip=`${esc(fmt(dayAt(d.k),{weekday:'long',day:'numeric',month:'long'}))}${d.L.slice(0,6).map(([n,m])=>`\n${esc(vis(n))}\t${dur(m)}`).join('')}${fh?`\n${fN}\t${dur(d.f)}`:''}`;
    return`<div class="ukc ${op?'op':''} ${i>3?'vn':''}"><${d.m?'button':'div'} class="ukk ${d.k<k1?'kom':''}" ${fh?`style="--fh:${fh.toFixed(0)}px"`:''} ${d.m?`data-do="ukdag" data-id="${k}" aria-expanded="${op}" ${op?'data-lukk':'data-tip'}="${tip}"`:fh?`tabindex="0" role="img" aria-label="${tip}" data-tip="${tip}"`:''}>${fh?`<s class="ukforr" role="img" aria-label="${fN}, ${dur(d.f)}"></s>`:''}${ukMål(d,B,H,top,skala)}${V.map(blokk).join('')||'<i class="tom"></i>'}<span>${d.k?WD[i]:'Today'}</span></${d.m?'button':'div'}>${op?ukeDag(k):''}</div>`}).join('')}</div>`;
}
// Tiden over søylen. Har du spilt i dag, og en annen dag i uka leder, viser en stiplet boks hvor mye som mangler, med en strek bort til den dagen.
function ukMål(d,B,H,top,skala){
  if(!d.m)return'';const t=`<b>${dur(d.m)}</b>`,igjen=Math.floor(visMin(top)-visMin(d.m))+1,h=(top-d.m)/skala*H;if(d.k||!B.k||igjen<2)return t;
  return`<small class="ukmt">${dur(igjen)} to beat ${fmt(dayAt(B.k),{weekday:'long'})}</small>${h<30?t:''}<u class="ukmb" style="height:${Math.max(3,h-4).toFixed(0)}px;--n:${B.k}">${h<30?'':t}</u>`;
}
// Øktene bak en dag i uka, ved siden av søylen.
function ukeDag(k){
  const a=+from(k),b=+from(pluss(k,1)),del=x=>delAv(x,a,b),S=gameSess().filter(x=>x.e>a&&x.s<b&&del(x)>=1);
  return`<div class="kal ukp" role="dialog" aria-label="Sessions that day"><div class="t"><b>${fmt(a,{weekday:'long',day:'numeric',month:'long'})}</b><b>${dur(mins(dagerSiden(k),'c:Spill'))}</b></div><div class="ukq">${S.map(x=>`<div>${ico(x.n)}<div><b class="el">${esc(vis(x.n))}</b><span class="m">${klok(x.s)}–${klokE(x)}</span></div><b>${dur(del(x))}</b></div>`).join('')||'<p class="m">Only short stops that day.</p>'}</div><button class="bt" data-do="ukokt" data-id="${k}">Open in Sessions</button></div>`;
}
// Alle ukene som er målt, med timene.
function ukeVelger(første,denne){
  const M=new Map;if(uvApen)for(const k of maalteDager()){let s=0;for(const n in store.days[k].a)if(catOf(n)==='Spill')s+=store.days[k].a[n];const u=mandag(+from(k));M.set(u,(M.get(u)||0)+s)}
  const U=[];if(uvApen)for(let u=denne;u>=første;u=pluss(u,-7))U.push(u);const år=u=>from(pluss(u,3)).getFullYear(),navn=u=>`Week ${week(from(u))}${år(u)===år(denne)?'':', '+år(u)}`;
  return`<span class="kalw ukvw"><button class="bt" id="uvelg" data-do="uvelg" aria-expanded="${uvApen}" ${uvApen?'':`data-tip="${ukeSpenn(uke)}"`}>${ic('calendar-days')}${navn(uke)}${ic('chevron-down')}</button>${uvApen?`<div class="kal meny gvl uvl" role="group" aria-label="Choose a week">${U.map(u=>`<button data-do="uke" data-id="${u}" aria-pressed="${u===uke}"><b>${navn(u)}</b><span class="m el">${ukeSpenn(u).replace(/ \d{4}$/,'')}</span><b>${M.get(u)>=1?dur(M.get(u)):'–'}</b></button>`).join('')}</div>`:''}</span>`;
}
function ukeListe(u,k0,k1,nå){
  const l=store.league&&Array.isArray(store.league.lag)&&Array.isArray(store.league.hist)?liga():null,i=l?nå?l.hist.length:l.hist.findIndex(h=>h.u===u):-1;
  if(l&&i>=0&&(!nå||l.lag.length>=3)){
    const T=nå?stilling(l,u).map(x=>x.n):l.hist[i].L,F=l.hist[i-1]?.L,flytt=(n,j)=>{if(!F)return'';const f=F.indexOf(n),d=f-j;return f<0?'New in the league':!d?j?'Same place':'Stays first':`${d>0?'Up':'Down'} ${Math.abs(d)===1?'one place':Math.abs(d)+' places'}`};
    return hdr('League this week',nå?'Ends Sunday at midnight':'Final table')+(tom=>T.slice(0,6).map((n,j)=>{const m=minutter(n,u,7),s=tom?'':flytt(n,j);return`<div class="hl">${tom?'':`<em>${j+1}</em>`}${ico(n)}<div><b class="el" title="${esc(vis(n))}">${esc(vis(n))}</b>${s?`<span class="m">${s}</span>`:''}</div><span>${m>=1?dur(m):'–'}</span></div>`}).join(''))(nå&&!T.some(n=>minutter(n,u,7)>=1))}
  const L=rank(group(k0,k1,'c:Spill','a')).filter(x=>x[1]>=1),t=add(L.map(x=>x[1]));return hdr('Most played',L.length?fl(L.length,'game'):'')+(L.slice(0,5).map(([n,m])=>line(n,dur(m),m/t*100,null,ico(n),spillfarge(n))).join('')||empty('No games this week.'));
}
// Det som ble nådd i uka, viktigst først: ny ramme, ny rekord, dager på rad.
function ukeNytt(u,k1,nå,S){
  const R=[],slutt=pluss(u,7);
  // Rammene gjelder kortet for året. En uke over nyttår ser på begge årene hver for seg.
  for(const å of new Set([u.slice(0,4),pluss(u,6).slice(0,4)])){const A=new Map,B=new Map;for(const k of maalteDager())if(k<slutt&&k.startsWith(å))for(const n in store.days[k].a)if(catOf(n)==='Spill'){const m=store.days[k].a[n];B.set(n,(B.get(n)||0)+m);if(k<u)A.set(n,(A.get(n)||0)+m)}
    for(const[n,m]of rank(B)){const r=rang(m);if(r!==TOM&&r!==rang(A.get(n)||0))R.push(['layers',spillfarge(n),'New frame',`${vis(n)} is now ${r[0].toLowerCase()}`])}}
  const T=+from(u),før=new Map;for(const x of gameSess())if(x.s<T){const f=før.get(x.n)||[0,0];f[0]++;f[1]=Math.max(f[1],x.m);før.set(x.n,f)}
  const rek=S.filter(x=>{const f=før.get(x.n);return f?.[0]>=3&&visMin(x.m)>visMin(f[1])}).sort((a,b)=>b.m-a.m)[0];if(rek)R.push(['timer','var(--li)','New record',`Longest ${vis(rek.n)} session, ${dur(rek.m)}`]);
  for(const f of synligFerdig().filter(f=>f.d>=u&&f.d<slutt))R.push(['trophy',spillfarge(f.n),'Finished',`You finished ${f.n}${f.k?`, ${f.k} of 10`:''}`]);
  let k=k1,st=0;if(nå&&mins(k,'c:Spill')<1)k++;for(;k<=age()&&(mins(k,'c:Spill')>=1||pausedag(k));k++)if(mins(k,'c:Spill')>=1)st++;if(st>=3)R.push(['flame','var(--or)','Days in a row',`${fl(st,'day')}${nå?', still going':''}`]);
  const rar=ukSjLinje(ukSjelden(u,S));return R.length||rar?`<section>${hdr('New this week','')}${rar}${R.length?`<div class="unt">${R.slice(0,4).map(([i,f,t,s])=>`<div><i style="--t:${f}">${ic(i)}</i><b>${t}</b><p class="m">${esc(s)}</p></div>`).join('')}</div>`:''}</section>`:'';
}
function ukeside(){
  const første=forsteUke(),denne=mandag(Date.now());if(!første)return['Your week','Monday to Sunday','',`<section>${empty('Your first week shows up here once the app has tracked for a while.')}</section>`];
  const neste=pluss(denne,7);if(!(uke>=første&&uke<=neste)||mandag(+from(uke))!==uke)uke=denne;if(uke===pluss(denne,-7))ukeSett(uke);
  const nå=uke===denne,k0=dagerSiden(uke),k1=Math.max(0,k0-6),a=from(uke),b=from(pluss(uke,6)),T=+a,E=+from(pluss(uke,7)),S=gameSess().filter(x=>x.s>=T&&x.s<E),aar=b.getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{};
  const pil=(d,n,av)=>`<button class="bt" data-do="ukesteg" data-id="${d}" aria-label="${n}" ${av?'aria-disabled="true"':''}>${ic('chevron-down')}</button>`;
  // Uka som kommer, er bare planen.
  const topp=['Your week',`${fmt(a,a.getMonth()===b.getMonth()?{day:'numeric'}:{day:'numeric',month:'long',...(a.getFullYear()===b.getFullYear()?{}:{year:'numeric'})})} to ${fmt(b,{day:'numeric',month:'long',...aar})}`,
  `<div class="mk ukv"><div class="pil">${pil(-1,'Week before',uke===første)}${pil(1,'Week after',uke===neste)}</div></div>${ukeVelger(første,denne)}`];if(uke===neste)return[...topp,upPlan(uke)];
  return[...topp,kpi(ukeTall(uke,k0,k1,nå,S))+two(ukeDager(k0,k1,uke>første&&(pluss(uke,-7)>første||!!store.days[første]),nå),ukeListe(uke,k0,k1,nå))+ufkDel(uke)+ukOkter(uke,S)+ukBygd(uke,k0,k1)+ukeNytt(uke,k1,nå,S)+(nå&&(upHar(uke)||avHar(uke))?upPlan(uke):'')];
}
// Boksen med øktene kommer og går som de andre boksene ved en knapp, fra siden av søylen den hører til.
function ukPanel(tegn){
  const er=()=>document.querySelector('#view .ukp'),nr=e=>glAlle('#view .ukc').indexOf(e.closest('.ukc')),g=glRolig()?null:er(),i=g?nr(g):-1;tegn();if(page!=='uka'||glRolig())return;
  const e=er(),j=e?nr(e):-1;if(j===i)return;if(e)glInn(e,e.parentElement.getBoundingClientRect().left);const C=glAlle('#view .ukc')[i];if(g&&C)glUt(g,C);
}
const UDO={uke:u=>{uke=u;ukdag='';uvApen=false;if(page==='uka')draw();else location.hash='uka'},ukesteg:d=>{const u=pluss(uke,7*d);if(u>=forsteUke()&&u<=pluss(mandag(Date.now()),7)){uke=u;ukdag='';draw()}},
  uvelg:()=>{uvApen=!uvApen;draw();document.querySelector('.uvl [aria-pressed=true]')?.scrollIntoView({block:'nearest'})},ukdag:k=>ukPanel(()=>{ukdag=ukdag===k?'':k;draw()}),
  ukokt:k=>{svUt=null;apen=k;mnd='';oktV='';oktMrk='';valgteS=[];delV='';shown=30;ukeBare(k);location.hash='okter';setTimeout(()=>document.querySelector(`.ur[data-id="${k}"]`)?.scrollIntoView({block:'center'}),60)}};
document.addEventListener('click',e=>{const t=e.target;if(uvApen&&!t.closest?.('.ukvw')||ukdag&&!t.closest?.('.ukc')){uvApen=false;if(!t.closest?.('.ukc'))ukdag='';if(page==='uka')ukPanel(draw)}});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||page!=='uka')return;if(uvApen){uvApen=false;draw();$('uvelg')?.focus()}else if(ukdag){const k=ukdag;ukdag='';ukPanel(draw);document.querySelector(`[data-do=ukdag][data-id="${k}"]`)?.focus()}});
addEventListener('hashchange',()=>{uvApen=false;ukdag=''});
