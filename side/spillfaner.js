/* Siden for et spill: fanene, øktene og bildene på hver sin fane, uka time for time, og ukeduellen mot et annet spill. Settes inn foran start.js av build.py. */
// store.sider[spill].duell er spillet det møter. Fanen huskes bare så lenge siden er åpen.
let sgFane='',sgAlleOkter=0;
// Går du til et annet spill i menyene ved navnet, står samme fane åpen der. Går du tilbake til spillet, fra en økt for eksempel, åpnes fanen du var på. Har spillet ikke fanen, er det Overview.
let sgFaneTil=null;const sgByttTil=n=>{const h=sideAdr(n);if(!sgDato)sgFaneTil={h,k:sgFane};location.hash=h},sgFaneMerk=()=>{try{history.replaceState({...history.state,sgf:sgFane},'')}catch{}};
const sgFaneInn=()=>{if(!sgFane&&sgFaneTil?.h===location.hash)sgFane=sgFaneTil.k;sgFaneTil=null;if(sideNavn&&sgFane)sgFaneMerk()};
addEventListener('popstate',e=>{if(typeof e.state?.sgf==='string')sgFaneTil={h:location.hash,k:e.state.sgf}});
const SGFANER={'':['Overview','layout-grid'],okter:['Sessions','history'],hist:['History','chart-gantt'],bilder:['Screenshots','image'],prest:['Achievements','trophy'],verden:['Your worlds','pickaxe'],om:['About','info']};
// En fane uten innhold vises ikke. Er det bare Overview igjen, trengs ingen faner.
const sgPrest=()=>prStand(medNavn(sideNavn)),sgFanene=S=>sgDatoInne?sgDatoK.F:['',...(S.length?['okter']:[]),...(sgHarHist(S)?['hist']:[]),...(sgAntBilder()?['bilder']:[]),...(sgPrest()?['prest']:[]),...(mcHer()?['verden']:[]),...((x=>omHar(x)||sgtOmHar(x))(medNavn(sideNavn))?['om']:[])];
const sgFaneRad=(S,ikon=true)=>{const A=sgFanene(S),g=sgPrest(),tall={verden:MC?.t&&mcVerdenene().length?nf(mcVerdenene().filter(w=>w.tall).length):'',okter:nf(S.length),bilder:nf(sgAntBilder()),prest:!g?'':g.m==='har'?`${nf(prAntall(g.g))} of ${nf(g.g.s.length)}`:g.m==='tall'?nf(prTallene(g.g).length):g.m==='henter'?g.n?`${nf(g.n[0])} of ${nf(g.n[1])}`:'&#8199;'.repeat(6):''};return A.length<2?'':A.map(k=>`<button data-do="sgfane" data-id="${k}" aria-pressed="${sgFane===k}"${sgDatoInne&&(k==='verden'||k==='okter'&&!S.length||k==='bilder'&&!sgAntBilder()||k==='prest'&&!g)?' disabled':''}>${ikon?ic(k==='prest'&&g.m==='tall'?'trending-up':SGFANER[k][1]):''}${k==='prest'&&g.m==='tall'?'Stats':SGFANER[k][0]}${ikon&&tall[k]?`<span>${tall[k]}</span>`:''}</button>`).join('')};

/* Bildene fra spillet, måned for måned */
const SGBILDER=60;
function sgBildefane(){
  const vis=SBV.slice(0,SGBILDER*(sgAlleOkter+1)),M=new Map;for(const b of vis){const k=key(b.t).slice(0,7);M.has(k)||M.set(k,[]);M.get(k).push(b)}
  return[...M].map(([k,L])=>`<section>${hdr(fmt(from(k+'-01'),{month:'long',...(k.startsWith(iAar())?{}:{year:'numeric'})}),fl(SBV.filter(b=>key(b.t).startsWith(k)).length,'picture'))}<div class="sbg sgbg">${L.map(b=>`<div class="sbt">${sbRute({id:'g'+b.id,L:[b]},{ring:false,klokke:true})}</div>`).join('')}</div></section>`).join('')+`<section class="sgmer">${vis.length<SBV.length?`<button class="bt" data-do="sgflere">Show more</button>`:''}<button class="bt" data-do="sgalle">Open in Screenshots</button></section>`;
}

/* Ruter for uke ganger timer. R er radene, [navn, langt navn, 24 tall i minutter]. Brukes også av andre sider. */
// trykk er [rad for rad, valgt '<rad>|<time>'] når rutene kan trykkes på. Da er det én rute i tabulatorrekken, og piltastene flytter mellom dem.
// hoyre er det som står til høyre for hver rad.
// Bare timene fra den første til den siste du har spilt, rundet til hele tre timer. Har du spilt om natten, er de timene med. Minst ni timer, så rutene ikke blir for brede.
function tkTimer(F){const T=[...Array(24).keys()].filter(F);if(!T.length)return[0,24];let a=Math.floor(T[0]/3)*3,b=Math.ceil((T.at(-1)+1)/3)*3;while(b-a<9)if(b<24)b+=3;else a-=3;return[a,b]}
const tkEm=([a,b])=>Array.from({length:(b-a)/3},(_,i)=>`<em>${p2(a+i*3)}</em>`).join('');
function timekart(R,trykk,hoyre){
  const ut=tkTimer(h=>R.some(r=>r[2][h]>=1)),[t0,t1]=ut,inne=(_,h)=>h>=t0&&h<t1;
  const maks=Math.max(1,...R.flatMap(r=>r[2])),H=Array.from({length:24},(_,h)=>add(R.map(r=>r[2][h]))),T=Math.max(1,...H),sum=add(H)||1,ID=trykk&&R.flatMap((r,i)=>r[2].map((m,h)=>m>=1?`${trykk[0][i]}|${h}`:'')).filter(Boolean),tab=trykk&&(ID.includes(trykk[1])?trykk[1]:ID[0]);
  return`<div class="tkart${hoyre?' tkhr':''}" style="--t:${t1-t0}" role="${trykk?'group':'img'}" aria-label="Hours of the day">${R.map(([kort,langt,L],i)=>`<span class="m">${kort}</span>${L.map((m,h)=>!inne(m,h)?'':trykk&&m>=1?`<button data-do="sgrute" data-id="${trykk[0][i]}|${h}" tabindex="${tab===`${trykk[0][i]}|${h}`?0:-1}" aria-pressed="${trykk[1]===`${trykk[0][i]}|${h}`}" style="--m:${Math.round(15+Math.sqrt(m/maks)*85)}%" data-tip="${esc(langt)}, ${p2(h)} to ${p2(h+1)}\n${dur(m)}"></button>`:`<i${m>=1?` style="--m:${Math.round(15+Math.sqrt(m/maks)*85)}%"`:''} data-tip="${esc(langt)}, ${p2(h)} to ${p2(h+1)}\n${m>=1?dur(m):'Nothing'}"></i>`).join('')}${hoyre?hoyre[i]:''}`).join('')}<span></span>${H.map((m,h)=>!inne(m,h)?'':`<u data-tip="${p2(h)} to ${p2(h+1)}\n${Math.round(m/sum*100)}% of the time"><s style="height:${m/T*100}%"></s></u>`).join('')}${hoyre?'<span></span>':''}<span></span>${tkEm(ut)}</div>`;
}
// Minuttene i hver time for et spill, dag for dag. Dager fra før timene ble lagret, og dagen lagringen begynte midt i, regnes ut av øktene.
function sgTimene(n,S,rad,ok=()=>true){
  const R={},inn=(k,h,m)=>{if(!ok(k))return;const r=R[rad(k)]||=Array(24).fill(0);r[h]+=m},har=new Set,oktdag=new Set(S.flatMap(o=>[key(o.s),key(o.e-1)]));
  for(const k of maalteDager()){const t=store.days[k].t;if(!t||!has(t,n)||oktdag.has(k)&&add(Object.values(t[n]))+1<(store.days[k].a?.[n]||0))continue;har.add(k);for(const h in t[n])if(+h>=0&&+h<24)inn(k,+h,t[n][h])}
  for(const o of S)for(let t=o.s;t<o.e;){const neste=Math.min(o.e,new Date(t).setMinutes(60,0,0)),k=key(t);if(!har.has(k))inn(k,new Date(t).getHours(),(neste-t)/6e4*Math.min(1,o.m*6e4/Math.max(1,o.e-o.s)));t=neste}
  return R;
}
const SGDAG=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];let sgKart='uke',sgTrykt=null;
// Øktene bak ruta som er trykket på, nyeste først. En økt er med når den var i gang i den timen.
function sgBak(){
  if(!sgTrykt)return null;const uke=sgKart==='uke',{r,h}=sgTrykt,n=sgHvem(),t=`${uke?SGDAG[r]+'s':fmt(new Date(2026,r,1),{month:'long'})} from ${p2(h)} to ${p2((h+1)%24)}`;
  return{t,L:maalteOkter().filter(s=>{if(s.n!==n||s.m<1)return false;for(let q=new Date(s.s).setMinutes(0,0,0);q<s.e;q+=36e5){const d=new Date(q);if(d.getHours()===h&&(uke?(d.getDay()+6)%7:d.getMonth())===r)return true}return false}).sort((a,b)=>b.s-a.s)};
}
function sgBakFelt(sum){
  const B=sgBak();if(!B)return'';const år=iAar();return`<div class="sgbk"><div class="sgbh"><b>${B.t}</b><span class="m">${dur(sum)} in all</span><button class="bt ikon" data-do="sgrutel" aria-label="Close" title="Close">${ic('x')}</button></div>${B.L.slice(0,3).map(s=>`<button class="sgbr" data-do="eogaa" data-id="${mid(s)}"><b>${fmt(s.s,{weekday:'long',day:'numeric',month:'long',...(key(s.s).startsWith(år)?{}:{year:'numeric'})}).replace(',','')}</b><span class="m">${klok(s.s)} to ${pagar(s)?'now':klokE(s)}</span><span>${dur(s.m)}</span></button>`).join('')||'<p class="m">These hours are from before MAYA saved each session.</p>'}${B.L.length>3?`<button class="bt" data-do="sgrutes">Show all ${B.L.length} in Sessions</button>`:''}</div>`;
}
document.addEventListener('keydown',e=>{
  const b=e.target.closest?.('.tkart button');if(!b||!/^Arrow/.test(e.key))return;e.preventDefault();const[r,h]=b.dataset.id.split('|').map(Number),B=[...b.parentElement.querySelectorAll('button')].map(x=>({x,p:x.dataset.id.split('|').map(Number)})),v=/Left|Right/.test(e.key),f=/Right|Down/.test(e.key)?1:-1;
  const m=B.filter(({p})=>v?p[0]===r&&(p[1]-h)*f>0:(p[0]-r)*f>0).sort((x,y)=>v?(x.p[1]-y.p[1])*f:(x.p[0]-y.p[0])*f||Math.abs(x.p[1]-h)-Math.abs(y.p[1]-h))[0];if(m){b.tabIndex=-1;m.x.tabIndex=0;m.x.focus()}
});
addEventListener('hashchange',()=>{sgTrykt=null});
function sgTime(n,S){
  const uke=sgKart==='uke',kan=uke&&sgForst(n)>=58,vis30=kan&&sgKartV==='30',endr=kan&&sgKartV==='endr',g30=key(dayAt(29)),R=sgTimene(n,S,uke?k=>(from(k).getDay()+6)%7:k=>+k.slice(5,7)-1,vis30?k=>k>=g30:undefined),MN=i=>fmt(new Date(2026,i,1),{month:'long'}),navn=i=>uke?SGDAG[i]:MN(i),I=Array.from({length:uke?7:12},(_,i)=>i).filter(i=>uke||R[i]),rader=I.map(i=>[navn(i).slice(0,3),navn(i),R[i]||Array(24).fill(0)]),sum=add(rader.flatMap(r=>r[2]));if(sum<60&&!vis30)return'';
  let b=[0,0,-1];for(const i of I)(R[i]||[]).forEach((m,h)=>{if(m>b[2])b=[i,h,m]});
  return`<section class="sgth">${hdr('The week, hour by hour',endr?'The last 30 days against the time before':sum<1?'Not played the last 30 days':`Most ${uke?`on ${navn(b[0])}s`:`in ${navn(b[0])}`} around ${p2(b[1])}:00${vis30?' these days':''}`,`<div class="ctl">${kan?ssg('sgkartv',vis30?'30':endr?'endr':'',[['','All time'],['30','Last 30 days'],['endr','Change']],'Which days'):''}${ssg('sgkart',sgKart,[['uke','Weekdays'],['mnd','Months']],'Rows')}</div>`)}${endr?sgEndring(n,S):timekart(rader,vis30?null:[I,sgTrykt?`${sgTrykt.r}|${sgTrykt.h}`:''],uke&&sgUkedager(n,vis30?29:undefined))}${!endr&&!vis30&&sgTrykt&&R[sgTrykt.r]?.[sgTrykt.h]>=1?sgBakFelt(R[sgTrykt.r][sgTrykt.h]):''}</section>`;
}

/* Duellen, dag for dag, uke for uke eller måned for måned. Ukene har samme tid som i ligaen, fra mandag til nå. Et skjult spill er aldri med. */
const sgKanMot=()=>{const S=nSkjult();return k=>catOf(k)==='Spill'&&!S(k)&&!S(medNavn(k).n)};
// De siste elleve hele ukene og denne. Bare uker MAYA har målt hele av.
const SGDUKER=12,SGDV={dag:['day',14,'Day'],uke:['week',SGDUKER,'Week'],mnd:['month',12,'Month']},sgDV=n=>has(SGDV,sgInfo(n).duellv||'')?sgInfo(n).duellv:'uke';
function sgDuellUker(n,d,v='uke'){
  const m0=key(Date.now()).slice(0,7),nå=mandag(Date.now()),F=age()<0?'9':key(dayAt(age())),U=[];
  for(let i=SGDV[v][1]-1;i>=0;i--){const u=v==='uke'?pluss(nå,-7*i):v==='dag'?key(dayAt(i)):mndFlytt(m0,-i)+'-01',L=v==='uke'?7:v==='dag'?1:-until(u)+until(mndFlytt(u.slice(0,7),1)+'-01');if(!i||u>=F){const a=minutter(n,u,L),b=minutter(d,u,L);U.push({u,L,a,b,v:Math.abs(a-b)<UAVGJORT?'':a>b?n:d,nå:!i})}}return U;
}
// De siste 90 dagene telles én gang for alle spillene, ikke én gang for hvert.
const sgMotNavn=n=>{const l=store.league?.lag||[],kan=sgKanMot(),T=group(89,0,'c:Spill','a'),m=k=>T.get(k)||0;return Object.keys(store.apps).filter(k=>k!==n&&(m(k)>=1||l.includes(k))&&kan(k)).map(k=>[k,m(k)])};
const sgMotKan=n=>{const u=mandag(Date.now());return sgMotNavn(n).map(([k,m])=>[k,minutter(k,u,7),m])};
function sgDuell(n){
  const d=sgInfo(n).duell;if(!sgKanMot()(n))return'';
  if(!d||d===n||!has(store.apps,d)||!sgKanMot()(d)){const A=sgMotKan(n).filter(q=>q[2]>=1).sort((a,b)=>b[2]-a[2]);return A.length?`<section class="sgdt">${ic('versus')}<div><b>Week against week</b><span class="m">Choose a game to measure ${esc(vis(n))} against</span></div><span class="sgdf">${A.slice(0,2).map(([k])=>`<button class="bt" data-do="sgmot" data-id="${esc(k)}">${ico(k)}<span class="el">${esc(vis(k))}</span></button>`).join('')}${A.length>2?`<button class="bt ikon" data-do="sgduell" id="sgduell" aria-haspopup="menu" aria-label="More games" title="More games">${ic('ellipsis')}</button>`:''}</span></section>`:''}
  const V=sgDV(n),E=SGDV[V][0],U=sgDuellUker(n,d,V),H=U.filter(w=>!w.nå),nå=U.at(-1),l=store.league,lik=l&&lHva(l)==='tid'&&Array.isArray(l.lag)&&l.lag.includes(n)&&l.lag.includes(d),S=[n,d].map(k=>H.filter(w=>w.v===k).length),M=Math.max(1,...U.map(w=>Math.max(w.a,w.b))),F=ulikeFarger([n,d]);
  const sum=k=>H.length?`${dur(add(U.map(w=>k===n?w.a:w.b)))} in ${fl(U.length,E)}`:`${dur(k===n?nå.a:nå.b)} ${V==='dag'?'today':'this '+E}`,side=(k,g)=>`<div>${spillIko(g)}<div><b class="el">${k===n?esc(vis(k)):tilSpill(k)}</b><span class="m">${sum(k)}</span></div></div>`,dato=k=>fmt(from(k),V==='mnd'?{month:'short'}:SH),helt=w=>V==='uke'?pspenn(w.u,pluss(w.u,6)):fmt(from(w.u),V==='mnd'?{month:'long',year:'numeric'}:{weekday:'long',...SH});
  const uke=w=>`<div class="${w.nå?'nå':''}" tabindex="0" role="img" data-tip="${esc(`${w.nå?V==='dag'?'Today so far':`This ${E} so far`:helt(w)}\n\u0001${vis(n)}\t${dur(w.a)}\n\u0001${vis(d)}\t${dur(w.b)}`)}"><span class="sgdv">${w.nå?'Now':w.v?ico(w.v):w.a+w.b<1?'–':'Even'}</span><span class="sgds">${[w.a,w.b].map((m,i)=>`<i class="${w.v&&w.v!==[n,d][i]&&!w.nå?'tapt':''}" style="--c:${F[i]};height:${m<1?0:Math.max(2,m/M*100).toFixed(1)}%"></i>`).join('')}</span><span class="m">${dato(w.u)}</span></div>`;
  const fot=nå.a+nå.b<1?V==='uke'?'Neither has been played since Monday':`Neither has been played ${V==='dag'?'today':'this month'}`:nå.v?`${esc(vis(nå.v))} leads ${V==='dag'?'today':'this '+E} by ${dur(Math.abs(nå.a-nå.b))}`:`It is even so far ${V==='dag'?'today':'this '+E}`,neste=pluss(nå.u,7),først=V==='dag'?'A new day starts at midnight':V==='mnd'?`A new month starts on ${fmt(from(mndFlytt(nå.u.slice(0,7),1)+'-01'),{weekday:'long',...SH}).replace(',','')}`:U.length>1?'A new week starts on Monday':`The first score comes on Monday ${fmt(from(age()>=0&&key(dayAt(age()))<=nå.u?neste:pluss(neste,7)),{day:'numeric',month:'long'})}`;
  return`<section>${hdr(`${SGDV[V][2]} against ${E}`,`Ten minutes more wins the ${E}${lik&&V==='uke'?'. The same hours as in the league':''}`,`<div class="ctl">${ssg('sgduellv',V,[['dag','Days'],['uke','Weeks'],['mnd','Months']],'What each round is')}<button class="bt sgdk" data-do="sgduell" id="sgduell" aria-haspopup="menu" aria-label="Against ${esc(vis(d))}. Change game">Against ${ico(d)}<span class="el">${esc(vis(d))}</span>${ic('chevron-down')}</button></div>`)}<div class="sgdu">${side(n,medNavn(n))}<div class="sgdp"><b>${H.length?S.join(' – '):'–'}</b><span class="m">${H.length?`${E}s won`:`no whole ${E} yet`}</span></div>${side(d,medNavn(d))}</div>${H.length?`<div class="sgdg" style="--n:${U.length}">${U.map(uke).join('')}</div>`:''}<p class="sgdn">${nå.v?ico(nå.v):''}<b>${fot}</b><span class="m">${først}</span></p></section>`;
}
function sgDuellMeny(fra){
  const n=sgHvem(),d=sgInfo(n).duell,A=sgMotKan(n).sort((a,b)=>b[1]-a[1]||b[2]-a[2]);
  sgMenySok(fra,A.map(([k,m])=>[ico(k),vis(k),()=>sgSett(n,{duell:k}),{h:m>=1?dur(m):'',valgt:k===d}]),d?[['x','Remove from the page',()=>sgSett(n,{duell:undefined})]]:[]);
}
const FANEDO={sgfane:k=>{sgFane=k;sgFaneMerk();sgUtvalg='';sgAlleOkter=0;sgListe=sgTrykt=null;const m=$('main'),r=document.querySelector('.sgfa')?.getBoundingClientRect().top,sm=$('sgfl')?.classList.contains('paa');draw();if(sm&&r!==undefined){const e=document.querySelector('.sgfa');if(e)m.scrollTop+=e.getBoundingClientRect().top-m.getBoundingClientRect().top-56}},
  sgflere:()=>{sgAlleOkter++;draw()},sgkart:k=>{sgKart=k;sgTrykt=null;draw()},sgmot:k=>sgSett(sgHvem(),{duell:k}),sgrute:id=>{const[r,h]=id.split('|');sgTrykt=sgTrykt?.r===+r&&sgTrykt.h===+h?null:{r:+r,h:+h};draw();[...document.querySelectorAll('.tkart button')].find(b=>b.dataset.id===id)?.focus({preventScroll:true})},sgrutel:()=>{sgTrykt=null;draw()},sgrutes:()=>{const R=sgBak();if(R)svVis(R)},sgduell:()=>sgDuellMeny('sgduell')};
