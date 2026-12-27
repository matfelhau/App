/* Challenges: League. Seks spill møter hverandre hver uke, mest tid vinner. Settes inn foran app.js av build.py. */
// store.league={uke: mandagen som spilles nå, lag:[spill], ut:{spill: uka det sist var med}, hist:[{u: mandag, L:[spill i rekkefølge], m: mester eller ''}]}
const LAG=6,UAVGJORT=10,mandag=t=>{const d=new Date(t);return key(new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7))},pluss=(k,n)=>{const d=from(k);return key(new Date(d.getFullYear(),d.getMonth(),d.getDate()+n))};
const minutter=(g,fra,n)=>{let s=0;for(let i=0,k=fra;i<n;i++,k=pluss(k,1)){const a=store.days[k]?.a;if(a&&has(a,g))s+=a[g]}return s};
function tabell(L){return L.map(a=>{let v=0,u=0,t=0;for(const b of L)if(b!==a){const d=a.min-b.min;if(Math.abs(d)<UAVGJORT)u++;else d>0?v++:t++}return{...a,v,u,t,p:v*3+u}}).sort((a,b)=>b.p-a.p||b.min-a.min||a.forrige-b.forrige||a.n.localeCompare(b.n,'en'))}
const stilling=(l,uke)=>{const f=l.hist.at(-1)?.L||[];return tabell(l.lag.map(n=>({n,min:minutter(n,uke,7),forrige:f.includes(n)?f.indexOf(n):99})))};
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
    l.hist.push({u:l.uke,L:T.map(x=>x.n),m:spilt?T[0].n:''});l.lag=T.map(x=>x.n);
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
const pall=T=>`<div class="pall" aria-hidden="true">${[1,0,2].map(i=>`<div class="p${i+1}">${ico(T[i].n)}<b class="el">${esc(T[i].n)}</b><span class="m">${T[i].min>=1?dur(T[i].min):'No time yet'}</span><i>${i+1}</i></div>`).join('')}</div>`;
function ligaside(){
  const l=liga(),under=`Week ${week(new Date)}. Ends Sunday at midnight.`;if(!l||l.lag.length<3)return[under,`<section>${hdr('League','Six games meet every week. The one you play most wins')}${(()=>{const G=[...new Set([...(l?l.lag:[]),...venter({lag:l?l.lag:[],ut:{}},key(dayAt(-1))).map(x=>x.n)])].slice(0,2),u=mandag(Date.now());return G.map((n,i)=>`<div class="hl"><em>${i+1}</em>${ico(n)}<div><b class="el">${esc(n)}</b><span class="m">${dur(minutter(n,pluss(u,-21),28))} in the last four weeks</span></div></div>`).join('')+empty(G.length?`Play ${G.length===1?'two more games':'one more game'} to start the league.`:'League starts when you have three games.')})()}</section>`];
  const T=stilling(l,l.uke),W=venter(l,key(dayAt(-1))),S=T.filter(x=>x.min>=1),fare=l.lag.length===LAG&&W.length&&S.length>=4?T.at(-1):null;let tett=null;[...S].sort((a,b)=>b.min-a.min).forEach((x,i,L)=>{if(i&&(!tett||L[i-1].min-x.min<tett.d))tett={d:L[i-1].min-x.min,a:L[i-1].n,b:x.n}});
  const M=new Map;for(const h of l.hist)if(h.m)M.set(h.m,(M.get(h.m)||0)+1);const sp=n=>{const k=Object.keys(store.days).filter(k=>store.days[k].a?.[n]>=1).sort().at(-1),d=k?-until(k):0;return d<1?'Played today':d===1?'Played yesterday':`Last played ${fl(d,'day')} ago`};
  return[under,kpi([['trophy','or','Leading',S.length?esc(T[0].n):'–','',S.length?`${dur(T[0].min)} this week`:'No games yet this week'],['zap','bl','Closest fight',tett?esc(tett.b):'–','',tett?`${dur(Math.ceil(tett.d+UAVGJORT))} to beat number ${T.findIndex(x=>x.n===tett.a)+1}`:'Needs two games'],...(l.lag.length<LAG||!W.length?[['gamepad-2','ro','Played this week',`${S.length} of ${T.length}`,'','Games in the league'],['calendar','li','Last champion',l.hist.at(-1)?.m?esc(l.hist.at(-1).m):'–','',l.hist.at(-1)?.m?'Won last week':'Crowned on Sunday night']]:[['flame','ro','In danger',fare?esc(fare.n):'–','',fare?'Last if the week ended now':'Too early to tell'],['layers','li','Next in',esc(W[0].n),'','Most played outside the league']])])+
  `<div class="r"><section class="lt">${hdr('This week','Every game meets the others. Ten minutes more wins, closer is even.')}${S.length>2?pall(T):''}<div class="scroll"><table><thead><tr>${['Game','Won','Even','Lost','Time','Points'].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${T.map((x,i)=>`<tr class="${!i&&S.length?'en':x===fare?'ut':''}"><td><div class="n"><em>${i+1}</em>${ico(x.n)}<b class="el">${esc(x.n)}</b></div></td><td>${x.v}</td><td>${x.u}</td><td>${x.t}</td><td>${x.min>=1?dur(x.min):'–'}</td><td><b>${x.p}</b></td></tr>`).join('')}</tbody></table></div></section>
  <section>${hdr('Waiting to get in',W.length?'Most played first':'')}${W.slice(0,3).map(x=>`<div class="hl">${ico(x.n)}<div><b class="el">${esc(x.n)}</b><span class="m">${sp(x.n)}</span></div></div>`).join('')||empty('Every game you play is already in the league.')}<div class="mt">${hdr('Champions',M.size?'Most weeks on top':'')}${rank(M).slice(0,3).map(([n,k])=>`<div class="hl">${ico(n)}<div><b class="el">${esc(n)}</b></div><b>${fl(k,'week')}</b></div>`).join('')||empty('The first champion is crowned on Sunday night.')}</div></section></div>${l.hist.length>=4?plasser(l,T):''}`];
}
