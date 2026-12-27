/* Challenges: League. Seks spill møter hverandre hver uke, mest tid vinner. Settes inn foran app.js av build.py. */
// store.league={uke: mandagen som spilles nå, lag:[spill], ut:{spill: uka det sist var med}, hist:[{u: mandag, L:[spill i rekkefølge], m: mester eller ''}]}
const LAG=6,UAVGJORT=10,mandag=t=>{const d=new Date(t);return key(new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7))},pluss=(k,n)=>{const d=from(k);return key(new Date(d.getFullYear(),d.getMonth(),d.getDate()+n))};
const minutter=(g,fra,n)=>{let s=0;for(let i=0,k=fra;i<n;i++,k=pluss(k,1)){const a=store.days[k]?.a;if(a&&has(a,g))s+=a[g]}return s};
// Det som gir seier: [navnet, teksten, kolonnen, forskjellen som er uavgjort, slik vises det]. store.league.hva er valget, og en ferdig uke husker sitt.
const LHVA={tid:['Time','Every game meets the others. Ten minutes more wins, closer is even.','Time',UAVGJORT,v=>v>=1?dur(v):'–'],dager:['Days','The game you play on most days wins.','Days',1,v=>v?fl(v,'day'):'–'],okt:['Longest session','The longest session wins. Ten minutes more wins, closer is even.','Longest session',UAVGJORT,v=>v>=1?dur(v):'–']};
const lHva=l=>has(LHVA,l?.hva)?l.hva:'tid',ligaTall=(n,uke,hva,min)=>{if(hva==='tid')return min;if(hva==='dager'){let d=0;for(let i=0,k=uke;i<7;i++,k=pluss(k,1))if(store.days[k]?.a?.[n]>=1)d++;return d}const a=+from(uke),b=+from(pluss(uke,7));return Math.max(0,...store.sess.filter(x=>x.n===n&&x.s>=a&&x.s<b).map(x=>x.m))};
function tabell(L,lik=UAVGJORT){return L.map(a=>{let v=0,u=0,t=0;for(const b of L)if(b!==a){const d=(a.val??a.min)-(b.val??b.min);if(Math.abs(d)<lik)u++;else d>0?v++:t++}return{...a,v,u,t,p:v*3+u}}).sort((a,b)=>b.p-a.p||(b.val??b.min)-(a.val??a.min)||b.min-a.min||a.forrige-b.forrige||a.n.localeCompare(b.n,'en'))}
const stilling=(l,uke,hva=lHva(l))=>{const f=l.hist.at(-1)?.L||[];return tabell(l.lag.map(n=>{const min=minutter(n,uke,7);return{n,min,val:ligaTall(n,uke,hva,min),forrige:f.includes(n)?f.indexOf(n):99}}),LHVA[hva][3])};
// Tabellen for en ferdig uke, slik den endte. Uker fra før tallene ble lagret, regnes ut av tiden, i samme rekkefølge.
function ferdigUke(h){const hva=has(LHVA,h.h)?h.h:'tid',T=h.L.map((n,i)=>h.R?{n,v:h.R[i][0],u:h.R[i][1],t:h.R[i][2],p:h.R[i][3],val:h.R[i][4],min:minutter(n,h.u,7)}:null);if(h.R)return T;const R=tabell(h.L.map((n,i)=>{const min=minutter(n,h.u,7);return{n,min,val:ligaTall(n,h.u,hva,min),forrige:i}}),LHVA[hva][3]);return h.L.map(n=>R.find(x=>x.n===n))}
// Spillene utenfor ligaen: mest tid siste 28 dager før «til», så lengst siden det var med, så navn.
function venter(l,til){
  const S=new Set;for(const k in store.days)if(k<til)for(const n in store.days[k].a)if(catOf(n)==='Spill'&&store.days[k].a[n]>=1&&!l.lag.includes(n))S.add(n);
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
// Plassene uke for uke, som linjer. Et spill som var ute en uke, får et brudd i linjen.
function plasser(l,T){
  const H=[...l.hist.slice(-9),{u:l.uke,L:T.map(x=>x.n)}],n=H.length,N=[...new Set(H.flatMap(h=>h.L))],R=Math.max(...H.map(h=>h.L.length)),x=i=>i/(n-1)*100,y=p=>p/(R-1)*100,f=g=>spillTone({m:g,n:g,k:[]}),inn=H[0].L;
  return`<section class="uu">${hdr('Week by week','The place of each game')}<div class="plass" role="img" aria-label="${esc(T.map((x,i)=>`${i+1}. ${x.n}`).join(', '))}">${Array.from({length:R},(_,i)=>`<div class="gl" style="top:${y(i)}%"><em>${i+1}</em></div>`).join('')}
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${N.map(g=>{const D=[];let d=[];H.forEach((h,i)=>{const p=h.L.indexOf(g);if(p<0){if(d.length)D.push(d);d=[]}else d.push([x(i),y(p)])});if(d.length)D.push(d);return D.map(d=>`<path style="stroke:${f(g)}" d="${d.length>1?curve(d):`M${d[0][0]-1} ${d[0][1]}h2`}"/>`).join('')}).join('')}</svg>
  ${inn.map((g,i)=>`<span class="inn" style="top:${y(i)}%" data-tip="${esc(g)}">${ico(g)}</span>`).join('')}${T.map((t,i)=>`<span style="top:${y(i)}%" data-tip="${esc(t.n)}">${ico(t.n)}</span>`).join('')}${H.map((h,i)=>`<s style="left:${x(i)}%">wk ${week(from(h.u))}</s>`).join('')}</div></section>`;
}
// De tre beste på en pall. Vises når minst tre spill er spilt denne uken.
const pall=(T,hva='tid')=>`<div class="pall" aria-hidden="true">${[1,0,2].map(i=>`<div class="p${i+1}">${ico(T[i].n)}<b class="el">${esc(T[i].n)}</b><span class="m">${T[i].min>=1?LHVA[hva][4](T[i].val):'No time yet'}</span><i>${i+1}</i></div>`).join('')}</div>`;
// Uka som vises i tabellen. Tom er uka som spilles nå.
let lgUke='',lgApen=false;
const ukeNavn=u=>{const d=from(u),t=new Date(+dayAt(0));const å=k=>{const x=from(k);return new Date(x.getFullYear(),x.getMonth(),x.getDate()+3).getFullYear()};return`Week ${week(d)}${å(u)===å(mandag(t))?'':`, ${å(u)}`}`};
function ligaTabell(l,T0,S0,fare0){
  const i=l.hist.findIndex(h=>h.u===lgUke),nå=i<0,h=l.hist[i];if(nå)lgUke='';const hva=nå?lHva(l):has(LHVA,h.h)?h.h:'tid',T=nå?T0:ferdigUke(h),V=LHVA[hva],S=nå?S0:T.filter(x=>x.min>=1),fare=nå?fare0:null,F=(nå?l.hist.at(-1):l.hist[i-1])?.L,topp=Math.max(1,...T.map(x=>x.val)),spiller=nå&&playing()?.n;
  // Poengene fra alle ukene til og med den som vises.
  const M=new Map(),pl=x=>M.set(x.n,(M.get(x.n)||0)+x.p);(nå?l.hist:l.hist.slice(0,i)).forEach(h=>ferdigUke(h).forEach(pl));T.forEach(pl);
  const pil=(x,j)=>{const f=F?F.indexOf(x.n):-1;if(f<0)return'<i class="lpl"></i>';const d=f-j,t=d?`${d>0?'Up':'Down'} ${fl(Math.abs(d),'place')} since the week before`:'Same place as the week before';return`<i class="lpl ${d>0?'opp':d<0?'ned':''}" data-tip="${t}" role="img" aria-label="${t}">${ic(d>0?'arrow-up':d<0?'arrow-down':'minus')}</i>`};
  const velg=`<span class="kalw"><button class="bt" data-do="lgapne" id="lgb" aria-expanded="${lgApen}">${ukeNavn(nå?l.uke:lgUke)}${ic('chevron-down')}</button>${lgApen?`<div class="kal meny lgm" role="group" aria-label="Choose a week">${[{u:l.uke},...[...l.hist].reverse()].map(h=>`<button data-do="lguke" data-id="${h.u===l.uke?'':h.u}" aria-current="${h.u===(lgUke||l.uke)}"><span>${ukeNavn(h.u)}</span>${h.u===l.uke?'<span class="m">Now</span>':h.m?ico(h.m):''}</button>`).join('')}</div>`:''}</span>`;
  const hvem=nå?`<div class="ss" role="group" aria-label="What wins">${Object.entries(LHVA).map(([k,v])=>`<button data-do="lhva" data-id="${k}" aria-pressed="${k===hva}">${v[0]}</button>`).join('')}</div>`:'';
  return hdr(nå?'This week':ukeNavn(lgUke),nå?V[1]:pspenn(lgUke,pluss(lgUke,6))+(hva==='tid'?'':`. ${V[1]}`),`<div class="ctl lgc">${hvem}${l.hist.length?velg:''}</div>`)+(S.length>2?pall(T,hva):'')+`<div class="scroll"><table><thead><tr>${['Game','Won','Even','Lost',V[2],'Points','All weeks'].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${T.map((x,j)=>`<tr class="${!j&&S.length?'en':fare&&x===fare?'ut':''}"><td><div class="n"><em>${j+1}</em>${pil(x,j)}${ico(x.n)}<b class="el">${esc(x.n)}</b></div></td><td>${x.v}</td><td>${x.u}</td><td>${x.t}</td><td><span class="lgt" style="--c:${spillfarge(x.n)}">${V[4](x.val)}<i><u style="width:${x.val>=1?Math.max(2,x.val/topp*100):0}%"></u>${spiller===x.n?`<s style="left:${Math.max(2,x.val/topp*100)}%"></s>`:''}</i></span></td><td><b>${x.p}</b></td><td>${nf(M.get(x.n))}</td></tr>`).join('')}</tbody></table></div>`;
}
// Timene dag for dag i uka som vises, lagt sammen.
function ligaDager(l,T0){
  const h=l.hist.find(h=>h.u===lgUke),u=h?h.u:l.uke,n=h?7:-until(u)+1,S=(h?h.L:T0.map(x=>x.n)).map(g=>{let s=0;return{n:g,D:Array.from({length:n},(_,i)=>s+=store.days[pluss(u,i)]?.a?.[g]||0)}}).filter(s=>s.D.at(-1)>=1);if(!S.length||n<2)return'';
  const F=ulikeFarger(S.map(s=>s.n));S.forEach((s,i)=>s.f=F[i]);
  return`<section>${hdr('Day by day',h?`Hours in ${ukeNavn(u).toLowerCase()}`:'Hours so far this week')}${linjer(S,Array.from({length:n},(_,i)=>{const k=pluss(u,i),idag=!h&&i===n-1;return{l:idag?'Today':WD[i],full:idag?'Today':fmt(from(k),{weekday:'long',day:'numeric',month:'long'})}}),{ende:true,vis:v=>v>=1?dur(v):'Not played'})}</section>`;
}
const LIGDO={lgapne:()=>{lgApen=!lgApen;draw();if(lgApen)document.querySelector('.lgm [aria-current=true]')?.focus();else $('lgb')?.focus()},lguke:u=>{lgUke=u;lgApen=false;draw();$('lgb')?.focus()},lhva:k=>{const l=liga();if(!l||!has(LHVA,k))return;if(k==='tid')delete l.hva;else l.hva=k;if(loaded)save();draw()}};
document.addEventListener('click',e=>{if(lgApen&&e.target.isConnected&&!e.target.closest('.lgc')){lgApen=false;draw()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&lgApen){e.stopImmediatePropagation();lgApen=false;draw();$('lgb')?.focus()}});
addEventListener('hashchange',()=>{lgApen=false});
function ligaside(){
  const l=liga(),under=`Week ${week(new Date)}. Ends Sunday at midnight.`;if(!l||l.lag.length<3)return[under,`<section>${hdr('League','Six games meet every week. The one you play most wins')}${(()=>{const G=[...new Set([...(l?l.lag:[]),...venter({lag:l?l.lag:[],ut:{}},key(dayAt(-1))).map(x=>x.n)])].slice(0,2),u=mandag(Date.now());return G.map((n,i)=>`<div class="hl"><em>${i+1}</em>${ico(n)}<div><b class="el">${esc(n)}</b><span class="m">${dur(minutter(n,pluss(u,-21),28))} in the last four weeks</span></div></div>`).join('')+empty(G.length?`Play ${G.length===1?'two more games':'one more game'} to start the league.`:'League starts when you have three games.')})()}</section>`];
  const T=stilling(l,l.uke),W=venter(l,key(dayAt(-1))),hva=lHva(l),vv=LHVA[hva][4],S=T.filter(x=>x.min>=1),fare=l.lag.length===LAG&&W.length&&S.length>=4?T.at(-1):null;let tett=null;[...S].sort((a,b)=>b.val-a.val).forEach((x,i,L)=>{if(i&&(!tett||L[i-1].val-x.val<tett.d))tett={d:L[i-1].val-x.val,a:L[i-1].n,b:x.n}});
  const M=new Map;for(const h of l.hist)if(h.m)M.set(h.m,(M.get(h.m)||0)+1);const sp=n=>{const k=Object.keys(store.days).filter(k=>store.days[k].a?.[n]>=1).sort().at(-1),d=k?-until(k):0;return d<1?'Played today':d===1?'Played yesterday':`Last played ${fl(d,'day')} ago`};
  return[under,kpi([['trophy','or','Leading',S.length?esc(T[0].n):'–','',S.length?`${vv(T[0].val)} this week`:'No games yet this week'],['zap','bl','Closest fight',tett?esc(tett.b):'–','',tett?`${hva==='dager'?fl(tett.d+1,'more day'):dur(Math.ceil(tett.d+UAVGJORT))} to beat number ${T.findIndex(x=>x.n===tett.a)+1}`:'Needs two games'],...(l.lag.length<LAG||!W.length?[['gamepad-2','ro','Played this week',`${S.length} of ${T.length}`,'','Games in the league'],['calendar','li','Last champion',l.hist.at(-1)?.m?esc(l.hist.at(-1).m):'–','',l.hist.at(-1)?.m?'Won last week':'Crowned on Sunday night']]:[['flame','ro','In danger',fare?esc(fare.n):'–','',fare?'Last if the week ended now':'Too early to tell'],['layers','li','Next in',esc(W[0].n),'','Most played outside the league']])])+
  `<div class="r"><section class="lt">${ligaTabell(l,T,S,fare)}</section>
  <section>${hdr('Waiting to get in',W.length?'Most played first':'')}${W.slice(0,3).map(x=>`<div class="hl">${ico(x.n)}<div><b class="el">${esc(x.n)}</b><span class="m">${sp(x.n)}</span></div></div>`).join('')||empty('Every game you play is already in the league.')}<div class="mt">${hdr('Champions',M.size?'Most weeks on top':'')}${rank(M).slice(0,3).map(([n,k])=>`<div class="hl">${ico(n)}<div><b class="el">${esc(n)}</b></div><b>${fl(k,'week')}</b></div>`).join('')||empty('The first champion is crowned on Sunday night.')}</div></section></div>${ligaDager(l,T)}${l.hist.length>=4?plasser(l,T):''}`];
}
