/* Challenges: League. Seks spill møter hverandre hver uke, mest tid vinner. Settes inn foran app.js av build.py. */
// store.league={uke: mandagen som spilles nå, lag:[spill], ut:{spill: uka det sist var med}, hist:[{u: mandag, L:[spill i rekkefølge], m: mester eller ''}]}
const LAG=6,UAVGJORT=10,mandag=t=>{const d=new Date(t);return key(new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7))},pluss=(k,n)=>{const d=from(k);return key(new Date(d.getFullYear(),d.getMonth(),d.getDate()+n))};
const minutter=(g,fra,n)=>{let s=0;for(let i=0,k=fra;i<n;i++,k=pluss(k,1)){const a=store.days[k]?.a;if(a&&has(a,g))s+=a[g]}return s};
// Det som gir seier: [navnet, teksten, kolonnen, forskjellen som er uavgjort, slik vises det]. store.league.hva er valget, og en ferdig uke husker sitt.
const LHVA={tid:['Time','Ten minutes more wins, closer is even.','Time',UAVGJORT,v=>v>=1?dur(v):'–'],dager:['Days','One day more wins.','Days',1,v=>v?fl(v,'day'):'–'],okt:['Longest session','The longest session wins, by ten minutes or more.','Longest session',UAVGJORT,v=>v>=1?dur(v):'–']};
const lHva=l=>has(LHVA,l?.hva)?l.hva:'tid',ligaTall=(n,uke,hva,min)=>{if(hva==='tid')return min;if(hva==='dager'){let d=0;for(let i=0,k=uke;i<7;i++,k=pluss(k,1))if(store.days[k]?.a?.[n]>=1)d++;return d}const a=+from(uke),b=+from(pluss(uke,7));return Math.max(0,...store.sess.filter(x=>x.n===n&&x.s>=a&&x.s<b).map(x=>x.m))};
function tabell(L,lik=UAVGJORT){return L.map(a=>{let v=0,u=0,t=0;for(const b of L)if(b!==a){const d=(a.val??a.min)-(b.val??b.min);if(Math.abs(d)<lik)u++;else d>0?v++:t++}return{...a,v,u,t,p:v*3+u}}).sort((a,b)=>b.p-a.p||(b.val??b.min)-(a.val??a.min)||b.min-a.min||a.forrige-b.forrige||a.n.localeCompare(b.n,'en'))}
const stilling=(l,uke,hva=lHva(l))=>{const f=l.hist.at(-1)?.L||[];return tabell(l.lag.map(n=>{const min=minutter(n,uke,7);return{n,min,val:ligaTall(n,uke,hva,min),forrige:f.includes(n)?f.indexOf(n):99}}),LHVA[hva][3])};
// Tabellen for en ferdig uke, slik den endte. Uker fra før tallene ble lagret, regnes ut av tiden, i samme rekkefølge.
function ferdigUke(h,etterTid=false){const eget=has(LHVA,h.h)?h.h:'tid',hva=etterTid?'tid':eget,R0=h.R&&hva===eget,T=h.L.map((n,i)=>R0?{n,v:h.R[i][0],u:h.R[i][1],t:h.R[i][2],p:h.R[i][3],val:h.R[i][4],min:minutter(n,h.u,7)}:null);if(R0)return T;const R=tabell(h.L.map((n,i)=>{const min=minutter(n,h.u,7);return{n,min,val:ligaTall(n,h.u,hva,min),forrige:i}}),LHVA[hva][3]);return h.L.map(n=>R.find(x=>x.n===n))}
// Spillene utenfor ligaen: mest tid siste 28 dager før «til», så lengst siden det var med, så navn.
function venter(l,til){
  const S=new Set;for(const k in store.days)if(k<til)for(const n in store.days[k]?.a)if(catOf(n)==='Spill'&&store.days[k].a[n]>=1&&!l.lag.includes(n))S.add(n);
  const fra=pluss(til,-28);return[...S].map(n=>({n,m:minutter(n,fra,28)})).sort((a,b)=>b.m-a.m||(l.ut[a.n]||'').localeCompare(l.ut[b.n]||'')||a.n.localeCompare(b.n,'en'));
}
function liga(){ // gjør opp ukene som er ferdige, én etter én, og gir null før det finnes tre spill
  const naaU=mandag(Date.now()),imorgen=key(dayAt(-1));let l=store.league,endret=false;
  if(!l||!Array.isArray(l.lag)||!Array.isArray(l.hist)){
    const u=demo?pluss(naaU,-35):naaU;l={uke:u,lag:[],ut:{},hist:[]};l.lag=venter(l,demo?u:imorgen).slice(0,LAG).map(x=>x.n);if(l.lag.length<3)return null;endret=true}
  l.ut||={};
  for(const g of l.lag.filter(g=>catOf(g)!=='Spill')){const i=l.lag.indexOf(g),W=venter(l,imorgen);if(W.length)l.lag[i]=W[0].n;else l.lag.splice(i,1);endret=true}
  while(l.uke<naaU){
    const T=stilling(l,l.uke),spilt=T.some(x=>x.min>=1),slutt=pluss(l.uke,7),W=venter(l,slutt).map(x=>({...x,uke:minutter(x.n,l.uke,7)})),sist=T.at(-1)?.n;
    l.hist.push({u:l.uke,L:T.map(x=>x.n),m:spilt?T[0].n:'',h:lHva(l),R:T.map(x=>[x.v,x.u,x.t,x.p,x.val])});l.lag=T.map(x=>x.n);
    if(l.lag.length<LAG)l.lag.push(...W.slice(0,LAG-l.lag.length).map(x=>x.n));
    else{const inn=spilt?W[0]:[...W].sort((a,b)=>b.uke-a.uke).find(x=>x.uke>=1);if(inn){l.ut[sist]=l.uke;l.lag[l.lag.indexOf(sist)]=inn.n}}
    l.uke=slutt;endret=true}
  store.league=l;if(endret&&loaded)save();return l;
}
// Uke for uke: plassene som bånd som er tykkere når uka var lang, timene som linjer, eller timene dag for dag i uka som vises.
let lgVis='p';
const førsteUke=g=>{let f='';for(const k in store.days)if(store.days[k]?.a?.[g]>=1&&(!f||k<f))f=k;return f&&mandag(from(f))};
function ukeForUke(l,T){
  const H=[...l.hist.slice(-9),{u:l.uke,L:T.map(x=>x.n)}],n=H.length,flere=l.hist.length>=4,v=flere?lgVis:'d',dag=v==='d'?ligaDager(l,T):null;if(!flere&&!dag)return'';
  const valg=flere?`<div class="ss" role="group" aria-label="Show">${[['p','Places'],['t','Hours'],['d','Day by day']].map(([k,t])=>`<button data-do="lgvis" data-id="${k}" aria-pressed="${k===v}">${t}</button>`).join('')}</div>`:'',topp=u=>hdr(flere?'Week by week':'Day by day',u,valg);
  if(v==='d')return`<section class="uu">${topp(lgUke?`Hours, ${pspenn(lgUke,pluss(lgUke,6))}`:'Hours so far this week')}${dag||empty('The lines start when a game has been played on two days.')}</section>`;
  if(v==='t'){
    const F=ulikeFarger(T.map(x=>x.n)),S=T.map((x,i)=>{const f=førsteUke(x.n);return{n:x.n,f:F[i],D:H.map(h=>f&&h.u>=f?minutter(x.n,h.u,7):null)}}).filter(s=>s.D.some(v=>v>=1));
    return`<section class="uu">${topp('Hours each week')}${linjer(S,H.map(h=>({l:`wk ${week(from(h.u))}`,full:h.u===l.uke?'This week':ukeNavn(h.u)})),{ende:true,vis:v=>v>=1?dur(v):'Not played',tom:'Not there yet'})}</section>`;
  }
  const N=[...new Set(H.flatMap(h=>h.L))],R=Math.max(...H.map(h=>h.L.length)),x=i=>i/(n-1)*100,y=p=>p/(R-1)*100,inn=H[0].L,M=new Map(N.map(g=>[g,H.map(h=>minutter(g,h.u,7))])),mest=Math.max(1,...[...M.values()].flat()),b=(g,i)=>.5+M.get(g)[i]/mest*4;
  const band=d=>{const o=d.length>1?d:[[d[0][0]-1,d[0][1],d[0][2]],[d[0][0]+1,d[0][1],d[0][2]]];return curve(o.map(([x,y,t])=>[x,y-t]))+curve([...o].reverse().map(([x,y,t])=>[x,y+t])).replace('M','L')+'Z'};
  return`<section class="uu">${topp('The place of each game. A thicker band means more hours')}<div class="plass" role="img" aria-label="${esc(T.map((x,i)=>`${i+1}. ${x.n}`).join(', '))}">${Array.from({length:R},(_,i)=>`<div class="gl" style="top:${y(i)}%"><em>${i+1}</em></div>`).join('')}
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${N.map(g=>{const D=[];let d=[];H.forEach((h,i)=>{const p=h.L.indexOf(g);if(p<0){if(d.length)D.push(d);d=[]}else d.push([x(i),y(p),b(g,i)])});if(d.length)D.push(d);return D.map(d=>`<path style="fill:${spillfarge(g)}" d="${band(d)}"/>`).join('')}).join('')}</svg>
  ${H.map((h,i)=>`<div class="plk" style="left:${x(i)}%;width:${100/(n-1)}%" data-tip="${esc((h.u===l.uke?'This week':ukeNavn(h.u))+h.L.map(g=>`\n\u0001${g}\t${M.get(g)[i]>=1?dur(M.get(g)[i]):'Not played'}`).join(''))}"></div>`).join('')}${inn.map((g,i)=>`<span class="inn" style="top:${y(i)}%">${ico(g)}</span>`).join('')}${T.map((t,i)=>`<span style="top:${y(i)}%">${ico(t.n)}</span>`).join('')}${H.map((h,i)=>`<s style="left:${x(i)}%">wk ${week(from(h.u))}</s>`).join('')}</div></section>`;
}
// De tre beste på en pall. Vises når minst tre spill er spilt denne uken.
const pall=(T,hva='tid')=>`<div class="pall" aria-hidden="true">${[1,0,2].map(i=>`<div class="p${i+1}">${ico(T[i].n)}<b class="el">${esc(T[i].n)}</b><span class="m">${T[i].min>=1?LHVA[hva][4](T[i].val):'No time yet'}</span><i>${i+1}</i></div>`).join('')}</div>`;
// Uka som vises i tabellen. Tom er uka som spilles nå.
let lgUke='',lgApen=false;
const ukeNavn=u=>{const d=from(u),t=new Date(+dayAt(0));const å=k=>{const x=from(k);return new Date(x.getFullYear(),x.getMonth(),x.getDate()+3).getFullYear()};return`Week ${week(d)}${å(u)===å(mandag(t))?'':` in ${å(u)}`}`};
// Uka i fjor er de sju dagene 52 uker før, så mandag møter mandag. Målte ikke MAYA da, er det ingen.
function ifjor(l){
  const u=pluss(l.uke,-364);if(l.hist.some(h=>h.u===u))return null;
  const S=new Set;for(let i=0,k=u;i<7;i++,k=pluss(k,1))for(const n in store.days[k]?.a||{})if(catOf(n)==='Spill')S.add(n);
  const L=[...S].map(n=>({n,m:minutter(n,u,7)})).filter(x=>x.m>=1).sort((a,b)=>b.m-a.m).slice(0,LAG).map(x=>x.n);return L.length?{u,L,m:L[0],navn:week(from(u))===week(from(l.uke))?ukeNavn(u):pspenn(u,pluss(u,6))}:null;
}
// Hvem som hadde mest tid hver dag i uka. Det er alltid tida som teller, og er to like, vant begge.
function dagerVunnet(L,u){const V=new Map(L.map(n=>[n,0]));for(let i=0,k=u;i<7;i++,k=pluss(k,1)){const D=L.map(n=>[Math.floor(store.days[k]?.a?.[n]||0),n]).sort((a,b)=>b[0]-a[0]);for(const[m,n]of D)if(m>=1&&m===D[0][0])V.set(n,V.get(n)+1)}return V}
// Tida mot snittet av de fire ukene før, i prosent. Bare uker etter at spillet kom inn, og minst to av dem.
function avVanlig(x,u,f=førsteUke(x.n)){const V=[1,2,3,4].map(i=>pluss(u,-7*i)).filter(k=>f&&k>=f).map(k=>minutter(x.n,k,7));if(V.length<2)return null;const s=add(V)/V.length;return s<1?null:Math.round(x.min/s*100)}
let lgTab=null; // tabellen som vises nå, til boksene
function ligaTabell(l,T0,S0,fare0){
  const fjor=ifjor(l),i=l.hist.findIndex(h=>h.u===lgUke),iFjor=i<0&&fjor?.u===lgUke,nå=i<0&&!iFjor,h=iFjor?fjor:l.hist[i];if(nå)lgUke='';const hva=nå?lHva(l):has(LHVA,h.h)?h.h:'tid',T=nå?T0:ferdigUke(h),V=LHVA[hva],S=nå?S0:T.filter(x=>x.min>=1),fare=nå?fare0:null,F=iFjor?null:(nå?l.hist.at(-1):l.hist[i-1])?.L,topp=Math.max(1,...T.map(x=>x.val)),spiller=nå&&playing()?.n,uke=nå?l.uke:lgUke,DV=dagerVunnet(T.map(x=>x.n),uke);
  lgTab={T,hva,uke};
  // Poengene fra alle ukene til og med den som vises. De følger alltid tida, uansett hva som ga plassene.
  const M=new Map(),pl=x=>M.set(x.n,(M.get(x.n)||0)+x.p);if(!iFjor){[...(nå?l.hist:l.hist.slice(0,i+1))].forEach(h=>ferdigUke(h,true).forEach(pl));if(nå)(hva==='tid'?T:stilling(l,l.uke,'tid')).forEach(pl)}
  const pil=(x,j)=>{const f=F?F.indexOf(x.n):-1,d=f<0?0:f-j,t=`${d>0?'Up':'Down'} ${fl(Math.abs(d),'place')} since the week before`;return d?`<i class="lpl ${d>0?'opp':'ned'}" role="img" title="${t}" aria-label="${t}">${ic(d>0?'arrow-up':'arrow-down')}</i>`:'<i class="lpl"></i>'};
  const valgt=lgUke||l.uke,linje=(u,vinner,n=ukeNavn(u))=>`<button data-do="lguke" data-id="${u===l.uke?'':u}" aria-current="${u===valgt}"><span>${u===l.uke?'This week':n}</span>${vinner?ico(vinner):''}</button>`,navn=nå?'This week':iFjor?fjor.navn:ukeNavn(lgUke);
  const tittel=l.hist.length||fjor?`<span class="kalw"><button class="lgb" data-do="lgapne" id="lgb" aria-expanded="${lgApen}">${navn}${ic('chevron-down')}</button>${lgApen?`<span class="kal meny lgm" role="group" aria-label="Choose a week">${linje(l.uke,S0.length?T0[0].n:'')}${[...l.hist].reverse().map(h=>linje(h.u,h.m)).join('')}${fjor?`<hr>${linje(fjor.u,fjor.m,fjor.navn)}`:''}</span>`:''}</span>`:navn;
  const hvem=nå?`<div class="ss" role="group" aria-label="What wins">${Object.entries(LHVA).map(([k,v])=>`<button data-do="lhva" data-id="${k}" aria-pressed="${k===hva}">${v[0]}</button>`).join('')}</div>`:'';
  const K=['Game',V[2],'Of its usual','Days won','Points',...(iFjor?[]:['All weeks'])];
  return hdr(tittel,nå?V[1]:pspenn(lgUke,pluss(lgUke,6))+(hva==='tid'?'':`. ${V[1]}`),hvem)+(S.length>2?pall(T,hva):'')+`<div class="scroll"><table class="lgta"><thead><tr>${K.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${T.map((x,j)=>{const p=avVanlig(x,uke),b=x.val>=1?Math.max(2,x.val/topp*100):0;return`<tr class="${!j&&S.length?'en':fare&&x===fare?'ut':''}" data-lhvem="${esc(x.n)}" tabindex="0" aria-label="${esc(ligaDuell(T,hva,x.n).map(d=>d.t+' '+d.d).join(', '))}"><td><div class="n"><em>${j+1}</em>${pil(x,j)}${ico(x.n)}<b class="el">${esc(x.n)}</b></div></td><td><button class="lgt" data-do="lgokt" data-id="${esc(x.n)}" title="See the sessions" style="--c:${spillfarge(x.n)}">${V[4](x.val)}<i><u style="width:${b}%"></u>${spiller===x.n?`<s style="left:${Math.max(2,b)}%"></s>`:''}</i></button></td><td>${p===null?'<span class="m" title="Too early to say">Too early</span>':`<span class="${p>=125?'opp':p<=75?'ned':''}">${p>999?'Over 999':nf(p)}%</span>`}</td><td>${DV.get(x.n)}</td><td><b>${x.p}</b></td>${iFjor?'':`<td>${nf(M.get(x.n))}</td>`}</tr>`}).join('')}</tbody></table></div>`;
}
// Hvem spillet slo, tapte mot og var likt med, og hvor mye det skilte.
function ligaDuell(T,hva,g){
  const x=T.find(t=>t.n===g);if(!x)return[];const[,,,lik]=LHVA[hva],v=a=>hva==='dager'?fl(a,'day'):dur(a);
  return T.filter(t=>t!==x).map(t=>{const d=(x.val??x.min)-(t.val??t.min),e=Math.abs(d)<lik;return{n:t.n,t:`${e?'Even with':d>0?'Beat':'Lost to'} ${vis(t.n)}`,d:e?Math.abs(d)<1?'':`${v(Math.abs(d))} apart`:`by ${v(Math.abs(d))}`,k:e?'m':d>0?'opp':'ned'}});
}
const ligaHvem=g=>lgTab?ligaDuell(lgTab.T,lgTab.hva,g).map(d=>`<div class="ttr">${ico(d.n)}<span class="el">${esc(d.t)}</span><b class="${d.k}">${d.d}</b></div>`).join(''):'';
function ligaOkter(g){
  const u=lgTab?.uke;if(!u)return'';const a=+from(u),b=+from(pluss(u,7)),O=store.sess.filter(x=>x.n===g&&x.s>=a&&x.s<b&&x.m>=1).reverse(),R=O.slice(0,7);
  return(R.map(x=>`<div class="ttr tto"><span>${fmt(x.s,{weekday:'long'})}</span><span class="m">${klok(x.s)} to ${pagar(x)?'now':klok(x.e)}</span><b>${dur(x.m)}</b></div>`).join('')+(O.length>7?`<p class="m">And ${fl(O.length-7,'more session','more sessions')}</p>`:''))||'<p class="m">No sessions this week.</p>';
}
// Timene dag for dag i uka som vises, lagt sammen.
function ligaDager(l,T0){
  const h=lgUke?lgTab?.T.map(x=>x.n):null,u=lgUke||l.uke,n=h?7:-until(u)+1,S=(h||T0.map(x=>x.n)).map(g=>{let s=0;return{n:g,D:Array.from({length:n},(_,i)=>s+=store.days[pluss(u,i)]?.a?.[g]||0)}}).filter(s=>s.D.at(-1)>=1);if(!S.length||n<2)return'';
  const F=ulikeFarger(S.map(s=>s.n));S.forEach((s,i)=>s.f=F[i]);
  return linjer(S,Array.from({length:n},(_,i)=>{const k=pluss(u,i),idag=!h&&i===n-1;return{l:idag?'Today':WD[i],k,full:idag?'Today':fmt(from(k),{weekday:'long',day:'numeric',month:'long'})}}),{ende:true,vis:v=>v>=1?dur(v):'Not played'});
}
const LIGDO={lgvis:k=>{lgVis=k;draw()},lgokt:g=>{const e=[...document.querySelectorAll('.lgt')].find(e=>e.dataset.id===g);if(!e)return;tittFast&&tittVed==='okt'+g?tittBort():tittVis(e,'okt'+g,ligaOkter(g),true)},lgapne:()=>{lgApen=!lgApen;draw();if(lgApen)document.querySelector('.lgm [aria-current=true]')?.focus();else $('lgb')?.focus()},lguke:u=>{lgUke=u;lgApen=false;draw();$('lgb')?.focus()},lhva:k=>{const l=liga();if(!l||!has(LHVA,k))return;if(k==='tid')delete l.hva;else l.hva=k;if(loaded)save();draw()}};
document.addEventListener('click',e=>{if(lgApen&&e.target.isConnected&&!e.target.closest('.lt .kalw')){lgApen=false;draw()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&lgApen){e.stopImmediatePropagation();lgApen=false;draw();$('lgb')?.focus()}});
addEventListener('hashchange',()=>{lgApen=false});
function ligaside(){
  const l=liga(),under=`Week ${week(new Date)}. Ends Sunday at midnight.`;if(!l||l.lag.length<3)return[under,`<section>${hdr('League','Six games meet every week. The one you play most wins')}${(()=>{const G=[...new Set([...(l?l.lag:[]),...venter({lag:l?l.lag:[],ut:{}},key(dayAt(-1))).map(x=>x.n)])].slice(0,2),u=mandag(Date.now());return G.map((n,i)=>`<div class="hl"><em>${i+1}</em>${ico(n)}<div><b class="el">${esc(n)}</b><span class="m">${dur(minutter(n,pluss(u,-21),28))} in the last four weeks</span></div></div>`).join('')+empty(G.length?`Play ${G.length===1?'two more games':'one more game'} to start the league.`:'League starts when you have three games.')})()}</section>`];
  const T=stilling(l,l.uke),W=venter(l,key(dayAt(-1))),hva=lHva(l),vv=LHVA[hva][4],S=T.filter(x=>x.min>=1),fare=l.lag.length===LAG&&W.length&&S.length>=4?T.at(-1):null;let tett=null;[...S].sort((a,b)=>b.val-a.val).forEach((x,i,L)=>{if(i&&(!tett||L[i-1].val-x.val<tett.d))tett={d:L[i-1].val-x.val,a:L[i-1].n,b:x.n}});
  const M=new Map;for(const h of l.hist)if(h.m)M.set(h.m,(M.get(h.m)||0)+1);const sp=n=>{const k=Object.keys(store.days).filter(k=>store.days[k].a?.[n]>=1).sort().at(-1),d=k?-until(k):0;return d<1?'Played today':d===1?'Played yesterday':`Last played ${fl(d,'day')} ago`};
  return[under,kpi([['trophy','or','Leading',S.length?esc(T[0].n):'–','',S.length?`${vv(T[0].val)} this week`:'No games yet this week'],['zap','bl','Closest fight',tett?esc(tett.b):'–','',tett?`${hva==='dager'?fl(tett.d+1,'more day'):dur(Math.ceil(tett.d+UAVGJORT))} to beat number ${T.findIndex(x=>x.n===tett.a)+1}`:'Needs two games'],...(l.lag.length<LAG||!W.length?[['gamepad-2','ro','Played this week',`${S.length} of ${T.length}`,'','Games in the league'],['calendar','li','Last champion',l.hist.at(-1)?.m?esc(l.hist.at(-1).m):'–','',l.hist.at(-1)?.m?'Won last week':'Crowned on Sunday night']]:[['flame','ro','In danger',fare?esc(fare.n):'–','',fare?'Last if the week ended now':'Too early to tell'],['layers','li','Next in',esc(W[0].n),'','Most played outside the league']])])+
  `<div class="r"><section class="lt">${ligaTabell(l,T,S,fare)}</section>
  <section>${hdr('Waiting to get in',W.length?'Most played first':'')}${W.slice(0,3).map(x=>`<div class="hl">${ico(x.n)}<div><b class="el">${esc(x.n)}</b><span class="m">${sp(x.n)}</span></div></div>`).join('')||empty('Every game you play is already in the league.')}<div class="mt">${hdr('Champions',M.size?'Most weeks on top':'')}${rank(M).slice(0,3).map(([n,k])=>`<div class="hl">${ico(n)}<div><b class="el">${esc(n)}</b></div><b>${fl(k,'week')}</b></div>`).join('')||empty('The first champion is crowned on Sunday night.')}</div></section></div>${ukeForUke(l,T)}`];
}
