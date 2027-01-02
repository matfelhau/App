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
  if(!utfSkjult('fantasy')&&store.fantasy&&Array.isArray(store.fantasy.hist)){const f=fantasy(),P=x=>x===f.uke&&f.lag.length?fSum(bibliotek(),f.lag,x):f.hist.find(h=>h.u===x)?.p??null,p=P(u),v=nå?null:P(pluss(u,-7)),K=(nå?f.lag:f.hist.find(h=>h.u===u)?.L)?.[0];
    if(p!==null)R.push(['trophy','or','Fantasy',fl(p,'point'),'',v!==null?p===v?'Same as the week before':`${nf(Math.abs(p-v))} ${p>v?'more':'fewer'} than the week before`:K?`${esc(vis(K))} ${nå?'is':'was'} captain`:''])}
  const L=S.reduce((m,x)=>!m||x.m>m.m?x:m,null),D=Array.from({length:n},(_,i)=>mins(k0-i,'c:Spill')).filter(m=>m>=1).length;
  return[...R,['timer','or','Longest session',L?dur(L.m):'–','',L?`<span class="el" title="${esc(vis(L.n))}, ${fmt(L.s,{weekday:'long'})}">${esc(vis(L.n))}</span>`:'No sessions'],['calendar','li','Days with games',`${D} of ${n}`,'',D?`${dur(tot/D)} on average`:'No games yet']].slice(0,4);
}
// Hver dag med timene over, og samme dag uka før som en smal, lys søyle til venstre (ho-forrige A, 2.1.2027). før sier om uka før ble målt. Begge har den samme målestokken.
const ukForr=(nå)=>nå?['This week','Last week']:['Week '+week(from(uke)),'Week '+week(from(pluss(uke,-7)))];
// Hver økt er en del av søylen, den siste øverst, med bilde og klokkeslett (ho-ukero A, 2.1.2027). Et trykk åpner økta, og et trykk på navnet på dagen viser alle. En økt over midnatt begynner 00:00 på den neste dagen. Det som ble spilt uten en lagret økt, er en del uten klokkeslett.
const UKOH=260,UKODEL=6,UKOKORT=40;
function ukoDag(k,L){
  const T=+dayAt(k),E=+dayAt(k-1),O=gameSess().filter(x=>x.e>T&&x.s<E).map(x=>({n:x.n,m:delAv(x,T,E),x,fra:Math.max(x.s,T)})).filter(o=>o.m>=1),sum=new Map;for(const o of O)sum.set(o.n,(sum.get(o.n)||0)+o.m);
  for(const[n,m]of L){const r=m-(sum.get(n)||0);if(r>=1)O.push({n,m:r})}O.sort((a,b)=>(b.x?.s||0)-(a.x?.s||0));if(O.length<=UKODEL)return O;
  const stor=new Set([...O].sort((a,b)=>b.m-a.m).slice(0,UKODEL-1)),R=O.filter(o=>!stor.has(o));return[{rest:R.length,m:add(R.map(o=>o.m))},...O.filter(o=>stor.has(o))];
}
function ukoDel(o,y,k){
  if(o.rest)return`<button class="ukodl ukorst" style="height:${y}px" data-do="ukdag" data-id="${k}" aria-label="${fl(o.rest,'more session')}">${y>=18?`+${nf(o.rest)}`:''}</button>`;
  const g=medNavn(o.n),kl=o.x?klok(o.fra):'',navn=esc(vis(o.n));VIST.set(g.id,g);
  return`<button class="ukodl ${!kl||o.m>=UKOKORT?'':'ukokort'} ${y<64?'ukolav':''}" style="height:${y}px" ${o.x?`data-do="eogaa" data-id="${mid(o.x)}"`:`data-do="ukdag" data-id="${k}"`} ${skjultX(g)?'':`data-spill="${esc(g.id)}"`} data-tip="${navn}\t${dur(o.m)}${o.x?`\n${klok(o.x.s)}–${klokE(o.x)}`:''}" aria-label="${navn}, ${kl?kl+', ':''}${dur(o.m)}">${y>=24?upBilde(g):`<span class="bi uten" style="--t:${spillTone(g)};--u:${Math.floor(y-4)}px">${y>=16?ico(o.n):''}</span>`}${kl&&y>=24?`<small>${kl}</small>`:''}</button>`;
}
function ukeDager(k0,k1,før,nå){
  if(ukvNaa()!=='spill')return ukvDager(k0,k1,før);
  const D=Array.from({length:7},(_,i)=>{const k=k0-i,L=k<k1?[]:rank(group(k,k,'c:Spill','a')).filter(x=>x[1]>=1);return{k,L,m:add(L.map(x=>x[1])),f:før?mins(k+7,'c:Spill'):0}}),top=Math.max(...D.map(d=>d.m)),B=D.find(d=>d.m===top),skala=Math.max(top,...D.map(d=>d.f)),[,fN]=ukForr(nå),[dN]=ukForr(nå);
  return hdr('Day by day',før?`<span class="ukfork"><span><i></i>${dN}</span><span><i></i>${fN}</span></span>`:top>=1?B.k?`${fmt(dayAt(B.k),{weekday:'long'})} was the big one`:'Today is the big one':'No games yet',ukvKnapper())+`<div class="ukd ukod ${før?'mf':''} ${D.some(d=>key(dayAt(d.k))===ukdag&&d.m)?'vlg':''}">${D.map((d,i)=>{
    const k=key(dayAt(d.k)),op=ukdag===k&&d.m>0,fh=d.f>=1?Math.max(3,d.f/skala*UKOH):0,O=d.m?ukoDag(d.k,d.L):[],sum=add(O.map(o=>o.m)),ord=d.k?WD[i]:'Today',hel=esc(fmt(dayAt(d.k),{weekday:'long',day:'numeric',month:'long'}));
    return`<div class="ukc ${op?'op':''} ${i>3?'vn':''}"><div class="ukk ${d.k<k1?'kom':''}" ${fh?`style="--fh:${fh.toFixed(0)}px"`:''}>${fh?`<s class="ukforr" data-eget role="img" aria-label="${hel}, ${fN.toLowerCase()} ${dur(d.f)}" data-tip="${fN}\t${dur(d.f)}"></s>`:''}${ukMål(d,B,UKOH,top,skala)}${O.map(o=>ukoDel(o,Math.max(6,+(o.m/sum*Math.max(0,d.m/skala*UKOH-4*(O.length-1))).toFixed(1)),k)).join('')||'<i class="tom"></i>'}${d.m?`<button class="ukodn" data-do="ukdag" data-id="${k}" aria-expanded="${op}" aria-label="${hel}, show sessions">${ord}</button>`:`<span class="ukodn">${ord}</span>`}</div>${op?ukeDag(k):''}</div>`}).join('')}</div>`;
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
// Knappen med uka, og året som søyler bak den (ukekart.js).
function ukeVelger(første,denne){
  const år=u=>from(pluss(u,3)).getFullYear(),navn=`Week ${week(from(uke))}${år(uke)===år(denne)?'':', '+år(uke)}`;
  return`<span class="kalw ukvw"><button class="bt" id="uvelg" data-do="uvelg" aria-expanded="${uvApen}" ${uvApen?'':`data-tip="${ukeSpenn(uke)}"`}>${ic('calendar-days')}${navn}${ic('chevron-down')}</button>${uvApen?ukmKart(første,denne):''}</span>`;
}
// Det som ble nådd i uka, viktigst først: det sjeldneste, ny ramme, ny rekord, dager på rad. Så karakterene (ukefolk.js). Hver rad er [teksten, tallet, hendelsen]. uknAlle er uka der alle vises.
const UKNVIS=6;let uknAlle='';
function ukeNytt(u,k1,nå,S){
  const R=[],slutt=pluss(u,7);
  // Rammene gjelder kortet for året. En uke over nyttår ser på begge årene hver for seg.
  for(const å of new Set([u.slice(0,4),pluss(u,6).slice(0,4)])){const A=new Map,B=new Map;for(const k of maalteDager())if(k<slutt&&k.startsWith(å))for(const n in store.days[k].a)if(catOf(n)==='Spill'){const m=store.days[k].a[n];B.set(n,(B.get(n)||0)+m);if(k<u)A.set(n,(A.get(n)||0)+m)}
    for(const[n,m]of rank(B)){const r=rang(m);if(r!==TOM&&r!==rang(A.get(n)||0))R.push([`New frame for ${vis(n)}`,r[0]])}}
  const T=+from(u),før=new Map;for(const x of gameSess())if(x.s<T){const f=før.get(x.n)||[0,0];f[0]++;f[1]=Math.max(f[1],x.m);før.set(x.n,f)}
  const rek=S.filter(x=>{const f=før.get(x.n);return f?.[0]>=3&&visMin(x.m)>visMin(f[1])}).sort((a,b)=>b.m-a.m)[0];if(rek)R.push([`Longest ${vis(rek.n)} session`,dur(rek.m),['eogaa',mid(rek)]]);
  for(const f of synligFerdig().filter(f=>f.d>=u&&f.d<slutt))R.push([`You finished ${f.n}`,f.k?`${f.k} of 10`:'']);
  let k=k1,st=0;if(nå&&mins(k,'c:Spill')<1)k++;for(;k<=age()&&(mins(k,'c:Spill')>=1||pausedag(k));k++)if(mins(k,'c:Spill')>=1)st++;if(st>=3)R.push(['Days in a row',nf(st)]);
  const rar=ukSjelden(u,S),F=ufkRader(u),L=[...(rar?[ukSjLinje(rar)]:[]),...R.map(([t,v,g])=>{const i=`<b class="el" title="${esc(t)}">${esc(t)}</b><strong>${esc(v)}</strong>`;return g?`<button data-do="${g[0]}" data-id="${g[1]}">${i}</button>`:`<div>${i}</div>`})],alle=uknAlle===u,n=L.length+F.length;if(!n)return'';
  // Er det mye, får karakterene plass til minst tre.
  const V=alle?L:L.slice(0,Math.max(UKNVIS-F.length,UKNVIS-3));return`<section>${hdr('New this week','',n>UKNVIS?`<button class="bt" data-do="uknalle" data-id="${u}" aria-expanded="${alle}">${alle?'Show fewer':'Show all'}</button>`:'')}<div class="ukrl ukny">${[...V,...F.slice(0,alle?F.length:UKNVIS-V.length).map(ufkRad)].join('')}</div></section>`;
}
function ukeside(){
  const første=forsteUke(),denne=mandag(Date.now());if(!første)return['Your week','Monday to Sunday','',`<section>${empty('Your first week shows up here once the app has tracked for a while.')}</section>`];
  const neste=pluss(denne,7);if(!(uke>=første&&uke<=neste)||mandag(+from(uke))!==uke)uke=denne;if(uke===pluss(denne,-7))ukeSett(uke);
  const nå=uke===denne,k0=dagerSiden(uke),k1=Math.max(0,k0-6),a=from(uke),b=from(pluss(uke,6)),T=+a,E=+from(pluss(uke,7)),S=gameSess().filter(x=>x.s>=T&&x.s<E),aar=b.getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{};
  const pil=(d,n,av)=>`<button class="bt" data-do="ukesteg" data-id="${d}" aria-label="${n}" ${av?'aria-disabled="true"':''}>${ic('chevron-down')}</button>`;
  // Uka som kommer, er bare planen.
  const topp=['Your week',`${fmt(a,a.getMonth()===b.getMonth()?{day:'numeric'}:{day:'numeric',month:'long',...(a.getFullYear()===b.getFullYear()?{}:{year:'numeric'})})} to ${fmt(b,{day:'numeric',month:'long',...aar})}`,
  `<div class="mk ukv"><div class="pil">${pil(-1,'Week before',uke===første)}${pil(1,'Week after',uke===neste)}</div></div>${ukeVelger(første,denne)}`];if(uke===neste)return[...topp,upPlan(uke)];
  const B=ukBygd(uke,k0,k1),N=ukeNytt(uke,k1,nå,S);
  const TL=ukeTall(uke,k0,k1,nå,S);return[...topp,kpi(TL).replace('"kp"',TL.length===3?'"kp uktre"':'"kp"')+`<section>${ukeDager(k0,k1,uke>første&&(pluss(uke,-7)>første||!!store.days[første]),nå)}</section>`+(B&&N?`<div class="ukto">${B}${N}</div>`:B+N)+(nå&&(upHar(uke)||avHar(uke))?upPlan(uke):'')];
}
// Boksen med øktene kommer og går som de andre boksene ved en knapp, fra siden av søylen den hører til.
function ukPanel(tegn){
  const er=()=>document.querySelector('#view .ukp'),nr=e=>glAlle('#view .ukc').indexOf(e.closest('.ukc')),g=glRolig()?null:er(),i=g?nr(g):-1;tegn();if(page!=='uka'||glRolig())return;
  const e=er(),j=e?nr(e):-1;if(j===i)return;if(e)glInn(e,e.parentElement.getBoundingClientRect().left);const C=glAlle('#view .ukc')[i];if(g&&C)glUt(g,C);
}
const UDO={uke:u=>{uke=u;ukdag='';uvApen=false;if(page==='uka')draw();else location.hash='uka'},ukesteg:d=>{const u=pluss(uke,7*d);if(u>=forsteUke()&&u<=pluss(mandag(Date.now()),7)){uke=u;ukdag='';draw()}},
  uvelg:()=>{uvApen=!uvApen;ukmBak=null;ukmPek='';draw()},ukdag:k=>ukPanel(()=>{ukdag=ukdag===k?'':k;draw()}),
  ukokt:k=>{svUt=null;apen=k;mnd='';oktV='';oktMrk='';valgteS=[];delV='';shown=30;ukeBare(k);location.hash='okter';setTimeout(()=>document.querySelector(`.ur[data-id="${k}"]`)?.scrollIntoView({block:'center'}),60)}};
document.addEventListener('click',e=>{const t=e.target;if(uvApen&&!t.closest?.('.ukvw')||ukdag&&!t.closest?.('.ukc')){uvApen=false;if(!t.closest?.('.ukc'))ukdag='';if(page==='uka')ukPanel(draw)}});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||page!=='uka')return;if(uvApen){uvApen=false;draw();$('uvelg')?.focus()}else if(ukdag){const k=ukdag;ukdag='';ukPanel(draw);document.querySelector(`[data-do=ukdag][data-id="${k}"]`)?.focus()}});
addEventListener('hashchange',()=>{uvApen=false;ukdag=''});
