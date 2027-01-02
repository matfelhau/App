/* Time and stats: Year. Hovedspillet per måned, alle spillene måned for måned, dagene, timene og rekordene. Settes inn foran start.js av build.py. */
// haAar er året som vises ('' er den vanlige siden), og haV er det du har trykket på, høyst ett av hvert slag, i den rekkefølgen du valgte: {dag, time, mnd, spill}. Alt på siden følger valgene.
let haAar='',haV=null,haRek='';
// Året kan velges når det er målt i to måneder. Da er det noe å se.
// Skjulte spill teller med her, som ellers i Time and stats. Navnet kommer fra vis(), og blir «Hidden game».
const haSpill=n=>catOf(n)==='Spill';
const haAarene=()=>yAarene(haSpill).filter(y=>new Set(maalteDager().filter(k=>k.startsWith(y)&&Object.values(store.days[k].a).some(m=>m>=1)).map(k=>k.slice(0,7))).size>=2);
const HAPASS={mnd:(x,v)=>x[0].slice(0,7)===v,spill:(x,v)=>x[1]===v,dag:(x,v)=>(from(x[0]).getDay()+6)%7===+v,time:(x,v)=>x[2]===+v};
// Bare det som passer til valgene. U er valg som ikke skal telle med, så en graf kan vise hva de andre søylene ville gitt.
const haMed=(U=[])=>x=>Object.keys(haV||{}).every(s=>U.includes(s)||HAPASS[s](x,haV[s])),haUt=s=>{const n={...haV};delete n[s];haV=Object.keys(n).length?n:null};
const haTimen=h=>`${p2(h)}:00 to ${p2((+h+1)%24)}:00`,haMnd=m=>fmt(from(m+'-01'),{month:'long'}),haNavn=(s,v)=>s==='mnd'?haMnd(v):s==='spill'?vis(v):s==='dag'?SGDAG[v]+'s':haTimen(v);
// Øktene som passer, etter dagen de startet. En økt er med i hver time den gikk.
const haOkter=()=>{const{time,...a}=haV,P=Object.entries(a);return gameSess().filter(s=>{if(!key(s.s).startsWith(haAar))return false;const x=[key(s.s),s.n];if(!P.every(([k,v])=>HAPASS[k](x,v)))return false;if(time===undefined)return true;for(let t=+s.s;t<+s.e;t=+new Date(t).setMinutes(60,0,0))if(new Date(t).getHours()===+time)return true;return false}).length};
// Ingenting passer: si det, vis det nærmeste, og la det siste valget kunne tas bort.
function haIngen(alt){
  const K=Object.keys(haV),siste=K.at(-1),f=K.find(s=>s!=='time')||K[0],T=new Map;for(const x of alt.filter(haMed([f]))){const v=f==='mnd'?x[0].slice(0,7):f==='spill'?x[1]:f==='dag'?(from(x[0]).getDay()+6)%7:x[2];if(v!==-1)T.set(v,(T.get(v)||0)+x[3])}
  const n=[...T].sort((a,b)=>b[1]-a[1])[0],v=haV,hva=[v.spill!==undefined?vis(v.spill):'',v.dag!==undefined?`on a ${SGDAG[v.dag]}`:'',v.time!==undefined?`from ${p2(v.time)} to ${p2((+v.time+1)%24)}`:'',v.mnd?`in ${haMnd(v.mnd)}`:''].filter(Boolean).join(' '),nn=n&&(f==='dag'?SGDAG[n[0]]:f==='time'?haTimen(n[0]):haNavn(f,n[0]));
  return`<section class="hai"><i class="chip">${ic('search')}</i><div><h2>You have not played ${esc(hva)}${v.mnd?'':` in ${haAar}`}</h2><p class="m">${n&&n[1]>=1?`The closest is ${esc(nn)}, with ${dur(n[1])}.`:'Take one away to see more.'}</p></div><button class="bt" data-do="haut1" data-id="${siste}">Take away the ${{dag:'day',time:'hour',mnd:'month',spill:'game'}[siste]}</button></section>`;
}
// Månedens vinner: flest timer, så flest dager, så den som ble spilt sist.
const haVinner=R=>{const G=new Map;for(const[k,n,,m]of R){const g=G.get(n)||G.set(n,{n,m:0,D:new Set,sist:''}).get(n);g.m+=m;g.D.add(k);if(k>g.sist)g.sist=k}return[...G.values()].filter(g=>g.m>=1).sort((a,b)=>b.m-a.m||b.D.size-a.D.size||b.sist.localeCompare(a.sist))[0]};
function haaret(){
  const y=haAar,fra=y+'-01-01',til=y===iAar()?key(Date.now()):y+'-12-31',alt=timeData(fra,til),R=alt.filter(haMed()),RB=alt.filter(haMed(['mnd','spill'])),sum=add(R.map(x=>x[3])),maalt=new Set(maalteDager().filter(k=>k.startsWith(y)&&Object.values(store.days[k].a).some(m=>m>=1)).map(k=>k.slice(0,7))),MM=maalt.size===2?[...maalt].sort():YMND(y),mn=(m,k='short')=>k==='short'?fmt(from(m+'-01'),{month:'short'}).slice(0,3):fmt(from(m+'-01'),{month:'long'});
  const per=new Map(MM.map(m=>[m,[]]));for(const x of RB)per.get(x[0].slice(0,7))?.push(x);const V=MM.map(m=>haVinner(per.get(m))),seire=new Map;for(const v of V)if(v)seire.set(v.n,(seire.get(v.n)||0)+1);const mest=[...seire].sort((a,b)=>b[1]-a[1]),G=new Map;for(const x of RB){const g=G.get(x[1])||G.set(x[1],{n:x[1],m:0,M:{}}).get(x[1]);g.m+=x[3];const q=x[0].slice(0,7);g.M[q]=(g.M[q]||0)+x[3]}
  const L=[...G.values()].filter(g=>g.m>=1).sort((a,b)=>b.m-a.m),F=Object.fromEntries(ulikeFarger(L.slice(0,8).map(g=>g.n)).map((f,i)=>[L[i].n,f])),fa=n=>F[n]||spillfarge(n),på=(s,v)=>haV?.[s]!==undefined&&String(haV[s])===String(v),t=v=>v>=60?nf(Math.floor(v/60)):'<1',antM=V.filter(Boolean).length;
  const linje=haV?`<section class="hav"><div class="ctl">${Object.entries(haV).map(([s,v])=>`<button class="bt hac" data-do="haut1" data-id="${s}" aria-label="Take away ${esc(haNavn(s,v))}">${s==='spill'?ico(v):''}<span class="el">${esc(haNavn(s,v))}</span>${ic('x')}</button>`).join('')}<span class="m">${sum>=1?`${dur(sum)} in ${fl(haOkter(),'session')}`:''}</span></div><div class="ctl">${haV.dag===undefined&&sum>=1?'<button class="bt" data-do="haokter">Open in Sessions</button>':''}<button class="bt" data-do="hanull">Clear</button></div></section>${sum<1?haIngen(alt):''}`:'';
  const F0=n=>fa(n),N0=MM.length;
  const band=`<section>${hdr('Your main game',mest.length?`${esc(vis(mest[0][0]))} won ${mest[0][1]} of ${fl(antM,'month')}`:'No games here',baKan()?`<button class="bt" data-do="habilder">${ic('image')}See it in pictures</button>`:'')}<div class="hab ${N0===2?'hato':''}">${MM.map((m,i)=>{const v=V[i];return`<button data-do="havelg" data-id="mnd|${m}" aria-pressed="${på('mnd',m)}" ${maalt.has(m)?'':'disabled'} aria-label="${mn(m,'long')}${v?`, ${esc(vis(v.n))}, ${dur(v.m)}`:''}"><span class="habb">${v?lgBilde({app:false},v.n)+`<b>${t(v.m)} h</b>`:`<i class="m">${maalt.has(m)?'–':''}</i>`}</span><span class="m">${mn(m)}</span></button>`}).join('')}</div>${haV?.mnd&&haV.spill===undefined&&sum>=1?haMaaned(R,F0):''}</section>`;
  const mx=Math.max(1,...L.flatMap(g=>Object.values(g.M))),vis10=haAlle?L:L.slice(0,8),tot=MM.map(m=>add(per.get(m).map(x=>x[3])));
  const rutenett=`<section>${hdr('Month by month','',L.length>8?`<button class="bt" data-do="haalle">${haAlle?'Show fewer':`Show all ${L.length}`}</button>`:'')}<div class="scroll"><div class="ham ${haV?.spill!==undefined||haV?.mnd?'hamd':''}" style="--n:${N0}">${vis10.map(g=>`<button class="han" data-do="havelg" data-id="spill|${esc(g.n)}" aria-pressed="${på('spill',g.n)}">${ico(g.n)}<b class="el">${esc(vis(g.n))}</b></button>${MM.map(m=>{const v=g.M[m]||0;return maalt.has(m)?`<i class="${v>=1?'':'hamn'}${(haV?.spill===undefined||på('spill',g.n))&&(!haV?.mnd||på('mnd',m))?' hamv':''}" style="--k:${fa(g.n)};--m:${v>=1?Math.round(16+Math.sqrt(v/mx)*72):0}%" data-tip="${esc(`${mn(m,'long')}\n\u0001${g.n}\t${v>=1?dur(v):'Nothing'}`)}">${v>=1?t(v):''}</i>`:'<i class="hamt"></i>'}).join('')}<b class="has">${t(g.m)} h</b>`).join('')}<span class="m">All games</span>${MM.map((m,i)=>`<button class="hamm" data-do="havelg" data-id="mnd|${m}" aria-pressed="${på('mnd',m)}" ${maalt.has(m)?'':'disabled'}><span>${maalt.has(m)?tot[i]>=1?t(tot[i]):'0':''}</span><span>${mn(m)}</span></button>`).join('')}<b class="has">${add(tot)>=1?t(add(tot)):'0'} h</b></div></div></section>`;
  // Dagene er snittet for hver ukedag, og timene er summen. Grått er alt, blått er det du valgte. Grafen du trykket i, beholder tallene på de andre søylene.
  const nD=Array(7).fill(0),først=key(dayAt(Math.max(0,age())));for(let k=fra<først?først:fra;k<=til;k=pluss(k,1))if(!haV?.mnd||k.startsWith(haV.mnd))nD[(from(k).getDay()+6)%7]++;
  const dagS=R=>{const D=Array(7).fill(0);for(const x of R)D[(from(x[0]).getDay()+6)%7]+=x[3];return D.map((s,i)=>nD[i]?s/nD[i]:0)},timS=R=>{const H=Array(24).fill(0);for(const x of R)if(x[2]>=0)H[x[2]]+=x[3];return H},grunn=alt.filter(x=>!haV?.mnd||HAPASS.mnd(x,haV.mnd)),S0=dagS(grunn),H0=timS(grunn),S=dagS(R),H=timS(R),S1=dagS(alt.filter(haMed(['dag']))),H1=timS(alt.filter(haMed(['time']))),dm=Math.max(1,...S0),hm=Math.max(1,...H0),topp=H.indexOf(Math.max(...H));
  const dager=`<section>${hdr('Your days','Average per day')}<div class="ukg had">${S0.map((m,i)=>`<button data-do="havelg" data-id="dag|${i}" aria-pressed="${på('dag',i)}" class="${haV?.dag!==undefined&&!på('dag',i)?'hal':''}"><span>${SGDAG[i]}</span><u class="bar"><i class="hag" style="width:${m/dm*100}%"></i><i style="width:${S[i]/dm*100}%"></i></u><b>${dur(S1[i])}</b></button>`).join('')}</div></section>`,timer=`<section>${hdr('Time of day',add(H)>=1?haV?.time!==undefined?`${dur(H[haV.time])} from ${haTimen(haV.time)}`:`Most around ${p2(topp)}:00`:haV&&add(H0)>=1?'Nothing here':'Not noted for these days')}<div class="hat">${H0.map((m,h)=>`<button data-do="havelg" data-id="time|${h}" aria-pressed="${på('time',h)}" aria-label="${p2(h)}:00, ${dur(H1[h])}" data-tip="${esc(`${haTimen(h)}\n${H1[h]>=1?dur(H1[h]):'Nothing'}`)}"><i class="hag" style="height:${m>=1?Math.max(2,m/hm*100):0}%"></i><i style="height:${H[h]>=1?Math.max(2,H[h]/hm*100):0}%"></i></button>`).join('')}</div><div class="hak" aria-hidden="true">${[0,6,12,18,24].map(x=>`<span>${p2(x)}</span>`).join('')}</div></section>`;
  return linje+band+rutenett+`<div class="r lik">${dager}${timer}</div>`+haRekDel();
}
// Måneden du trykket på, åpen under båndet: vinneren, og de tre som fikk mest.
function haMaaned(R,fa){
  const v=haVinner(R),G=new Map;for(const x of R)G.set(x[1],(G.get(x[1])||0)+x[3]);const L=[...G].filter(g=>g[1]>=1).sort((a,b)=>b[1]-a[1]),alle=add(L.map(g=>g[1])),t=m=>m>=60?fl(Math.floor(m/60),'hour'):dur(m);
  return v?`<div class="hao"><span class="haob">${lgBilde({app:false},v.n)}</span><div><h2>${haMnd(haV.mnd)} was ${esc(vis(v.n))}</h2><p class="m">${L.length>1?`${t(v.m)} of ${nf(Math.floor(alle/60))}`:t(v.m)}, on ${fl(v.D.size,'day')}</p>${L.slice(0,3).map(([n,m])=>`<div class="haor">${ico(n)}<span class="el">${tilSpill(n)}</span><u class="bar"><i style="width:${m/L[0][1]*100}%;background:${fa(n)}"></i></u><b>${m>=60?nf(Math.floor(m/60))+' h':dur(m)}</b></div>`).join('')}</div></div>`:'';
}
let haAlle=false;
/* ---------- Rekordene ---------- */
// Alle rekordene fra den eldste dagen, og hver gang de ble slått. De første 30 dagene er alt rekord, så de settes bare som noe å slå.
let haRMin=null;
function haRekorder(){
  const id=[key(Date.now()),store.sess.length,Object.keys(store.days).length,Math.floor(Date.now()/6e4),(store.skjulte||[]).length,tdTyper()].join('|');if(haRMin?.id===id&&haRMin.d===store.days)return haRMin.R;
  const ok=haSpill,K=Object.keys(store.days).filter(k=>until(k)<=0).sort(),først=K.find(k=>Object.values(store.days[k].a).some(m=>m>=1));if(!først)return[];const grense=pluss(først,30),S=gameSess(),sp=k=>Object.entries(store.days[k]?.a||{}).filter(([n,m])=>m>=1&&ok(n)),R=[];
  // P er [dag, verdi, tekst under], eldst først.
  const reg=(id,navn,i,farge,P,vis,ekstra)=>{let b=null;const H=[];for(const p of P){if(b&&p[1]<=b[1])continue;if(!b&&!(p[1]>0))continue;if(b&&p[0]>grense)H.push({k:p[0],v:p[1],t:p[2],slo:b[1]});b=p}if(b)R.push({id,navn,i,farge,v:b[1],t:b[2],H,vis,slo:H.at(-1)?.slo,ekstra})};
  const dag=k=>pspenn(k,k),lang=k=>fmt(from(k),{weekday:'long',day:'numeric',month:'long',...medAar(from(k))}),uk=u=>pspenn(u,pluss(u,6)),okter=[...S].sort((a,b)=>a.s-b.s),D=K.map(k=>[k,add(sp(k).map(x=>x[1])),lang(k)]),U=new Map;for(const k of K){const u=mandag(from(k)),q=U.get(u)||U.set(u,{m:0,G:new Set}).get(u);for(const[n,m]of sp(k)){q.m+=m;q.G.add(n)}}
  const A=new Map;for(const s of okter)if(s.m>=1)A.set(key(s.s),(A.get(key(s.s))||0)+1);
  reg('okt','Longest session','timer','ro',okter.map(s=>[key(s.s),s.m,`${vis(s.n)}, ${dag(key(s.s))}`]),dur,'Open the session');
  reg('dag','Longest day','calendar','li',D,dur);
  // Uka som går kan ta rekorden, men ikke før den faktisk er foran.
  reg('uke','Best week','trending-up','gr',[...U].map(([u,q])=>[u,q.m,uk(u)]),dur);
  const P=[];let r=0,a='';for(let i=-until(først);i>=0;i--){const k=key(dayAt(i));if(sp(k).length){if(!r)a=k;r++;P.push([k,r,pspenn(a,k),a])}else if(!pausedag(i)&&i)r=0}
  // En rekke som vokser, er én rekord og ikke én for hver dag.
  {const T=new Map;for(const p of P)T.set(p[3],p);reg('rekke','Most days in a row','flame','or',[...T.values()].map(p=>[p[0],p[1],p[2]]),v=>fl(v,'day'))}
  reg('antall','Most sessions in a day','history','bl',[...A].map(([k,n])=>[k,n,lang(k)]),v=>nf(v));
  reg('spill','Most games in a week','gamepad-2','tu',[...U].map(([u,q])=>[u,q.G.size,uk(u)]),v=>nf(v));
  haRMin={id,d:store.days,R};return R;
}
function haRekDel(){
  const R=haRekorder();if(!R.length)return'';if(age()<30)return`<section id="harek">${tomSide('trophy',`Your records begin on ${fmt(dayAt(age()-30),{day:'numeric',month:'long'})}`,'MAYA needs 30 days to know what is usual for you.')}</section>`;
  return`<section id="harek">${hdr('Records',`From all your time with MAYA`)}<div class="harl">${R.map(r=>{const åp=haRek===r.id,kan=r.H.length>1;return`<div class="harr"><${kan?`button data-do="harekv" data-id="${r.id}" aria-expanded="${åp}"`:'div'} class="hah"><i class="chip ${r.farge}">${ic(r.i)}</i><span><b>${r.navn}</b><span class="m">${esc(r.t)}</span></span><span><b class="hav2">${r.vis(r.v)}</b><span class="m">${r.slo!==undefined?`Beat ${r.vis(r.slo)}`:'Not beaten yet'}</span></span></${kan?'button':'div'}>${åp&&kan?`<ol>${[...r.H].reverse().map(h=>`<li><span class="m">${pspenn(h.k,h.k)}</span><span class="el">${esc(r.id==='okt'?h.t.replace(/, [^,]*$/,''):h.t)}</span><b>${r.vis(h.v)}</b></li>`).join('')}</ol>`:''}</div>`}).join('')}</div></section>`;
}
const haPeriode=()=>haAarene().map(y=>`<button data-do="haaar" data-id="${y}" aria-pressed="${haAar===y}" class="psi">All of ${y}</button>`).join('');
const baKan=()=>BIB.length>0||demo;
const HADO={haaar:y=>{if(!haAar)perSteg();haAar=y;haV=null;haRek='';perApen='';draw();$('main').scrollTo(0,0)},haut:()=>{haAar='';haV=null;draw()},
  havelg:x=>{const i=x.indexOf('|'),s=x.slice(0,i),v=x.slice(i+1);if(haV?.[s]===v)haUt(s);else{const n={...haV};delete n[s];haV={...n,[s]:v}}const f=document.activeElement?.dataset?.id;draw();document.querySelector('.hai')?.scrollIntoView({block:'center'});if(f)[...document.querySelectorAll('[data-do=havelg]')].find(b=>b.dataset.id===f)?.focus({preventScroll:true})},hanull:()=>{haV=null;draw()},haut1:s=>{haUt(s);draw();document.querySelector('.hac,.hab>button:enabled')?.focus({preventScroll:true})},haalle:()=>{haAlle=!haAlle;draw()},harekv:k=>{haRek=haRek===k?'':k;draw()},
  haokter:()=>{const v=haV;mnd=v.mnd||'';oktV=v.mnd?'mnd':'';if(!v.mnd)ukeBare('');valgteS=v.spill!==undefined?[v.spill]:[];delV=v.time!==undefined?`${+v.time*60}-${(+v.time+1)*60}`:'';apen='';oktMrk='';shown=30;location.hash='okter'},
  habilder:()=>{bform='aar';sfane='bib';tsHusk('bibform','aar');draw();$('main').scrollTo(0,0)},
  harekorder:()=>{const y=haAarene()[0];if(!y)return;if(!haAar)perSteg();haAar=y;haV=null;draw();$('harek')?.scrollIntoView({block:'start'})}};
addEventListener('hashchange',()=>{if(location.hash!=='#spill'){haAar='';haV=null}});
