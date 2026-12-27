/* Time and stats: Year. Hovedspillet per måned, alle spillene måned for måned, dagene, timene og rekordene. Settes inn foran start.js av build.py. */
// haAar er året som vises ('' er den vanlige siden), og haV er det du har trykket på: {s: 'mnd'|'spill'|'dag'|'time', v}. Alt på siden følger valget.
let haAar='',haV=null,haRek='';
// Året kan velges når det er målt i to måneder. Da er det noe å se.
const haAarene=()=>yAarene().filter(y=>new Set(Object.keys(store.days).filter(k=>k.startsWith(y)&&Object.values(store.days[k].a).some(m=>m>=1)).map(k=>k.slice(0,7))).size>=2);
const haMed=v=>x=>!v||(v.s==='mnd'?x[0].slice(0,7)===v.v:v.s==='spill'?x[1]===v.v:v.s==='dag'?(from(x[0]).getDay()+6)%7===+v.v:x[2]===+v.v);
// Månedens vinner: flest timer, så flest dager, så den som ble spilt sist.
const haVinner=R=>{const G=new Map;for(const[k,n,,m]of R){const g=G.get(n)||G.set(n,{n,m:0,D:new Set,sist:''}).get(n);g.m+=m;g.D.add(k);if(k>g.sist)g.sist=k}return[...G.values()].filter(g=>g.m>=1).sort((a,b)=>b.m-a.m||b.D.size-a.D.size||b.sist.localeCompare(a.sist))[0]};
function haaret(){
  const y=haAar,fra=y+'-01-01',til=y===iAar()?key(Date.now()):y+'-12-31',alt=timeData(fra,til),R=alt.filter(haMed(haV)),RB=/dag|time/.test(haV?.s)?R:alt,sum=add(R.map(x=>x[3])),MM=YMND(y),maalt=new Set(Object.keys(store.days).filter(k=>k.startsWith(y)&&Object.values(store.days[k].a).some(m=>m>=1)).map(k=>k.slice(0,7))),mn=(m,k='short')=>k==='short'?fmt(from(m+'-01'),{month:'short'}).slice(0,3):fmt(from(m+'-01'),{month:'long'});
  const per=new Map(MM.map(m=>[m,[]]));for(const x of RB)per.get(x[0].slice(0,7))?.push(x);const V=MM.map(m=>haVinner(per.get(m))),seire=new Map;for(const v of V)if(v)seire.set(v.n,(seire.get(v.n)||0)+1);const mest=[...seire].sort((a,b)=>b[1]-a[1]),G=new Map;for(const x of RB){const g=G.get(x[1])||G.set(x[1],{n:x[1],m:0,M:{}}).get(x[1]);g.m+=x[3];const q=x[0].slice(0,7);g.M[q]=(g.M[q]||0)+x[3]}
  const L=[...G.values()].filter(g=>g.m>=1).sort((a,b)=>b.m-a.m),F=Object.fromEntries(ulikeFarger(L.slice(0,8).map(g=>g.n)).map((f,i)=>[L[i].n,f])),fa=n=>F[n]||spillfarge(n),på=(s,v)=>haV?.s===s&&String(haV.v)===String(v),t=v=>v>=60?nf(Math.round(v/60)):'<1',antM=V.filter(Boolean).length;
  const valg=haV&&{mnd:()=>mn(haV.v,'long'),spill:()=>vis(haV.v),dag:()=>SGDAG[haV.v]+'s',time:()=>`${p2(haV.v)}:00 to ${p2((+haV.v+1)%24)}:00`}[haV.s](),linje=haV?`<section class="hav"><span>${ic('eye')}Only <b class="el">${esc(valg)}</b><span class="m">${dur(sum)}</span></span><div class="ctl">${/mnd|spill/.test(haV.s)?'<button class="bt" data-do="haokter">Open in Sessions</button>':''}<button class="bt" data-do="hanull">${ic('x')}Show all of ${y}</button></div></section>`:'';
  const band=`<section>${hdr('Your main game',mest.length?`${esc(vis(mest[0][0]))} won ${mest[0][1]} of ${fl(antM,'month')}`:'No games here',baKan()?`<button class="bt" data-do="habilder">${ic('image')}See it in pictures</button>`:'')}<div class="hab">${MM.map((m,i)=>{const v=V[i];return`<button data-do="havelg" data-id="mnd|${m}" aria-pressed="${på('mnd',m)}" ${maalt.has(m)?'':'disabled'} aria-label="${mn(m,'long')}${v?`, ${esc(vis(v.n))}, ${dur(v.m)}`:''}"><span class="habb">${v?lgBilde({app:false},v.n)+`<b>${t(v.m)} h</b>`:`<i class="m">${maalt.has(m)?'–':''}</i>`}</span><span class="m">${mn(m)}</span></button>`}).join('')}</div></section>`;
  const mx=Math.max(1,...L.flatMap(g=>Object.values(g.M))),vis10=haAlle?L:L.slice(0,8),tot=MM.map(m=>add(per.get(m).map(x=>x[3])));
  const rutenett=`<section>${hdr('Month by month','Press a month or a game, and everything below shows only that',L.length>8?`<button class="bt" data-do="haalle">${haAlle?'Show fewer':`Show all ${L.length}`}</button>`:'')}<div class="scroll"><div class="ham ${/spill|mnd/.test(haV?.s)?'hamd':''}">${vis10.map(g=>`<button class="han" data-do="havelg" data-id="spill|${esc(g.n)}" aria-pressed="${på('spill',g.n)}">${ico(g.n)}<b class="el">${esc(vis(g.n))}</b></button>${MM.map(m=>{const v=g.M[m]||0;return maalt.has(m)?`<i class="${v>=1?'':'hamn'}${på('spill',g.n)||på('mnd',m)?' hamv':''}" style="--k:${fa(g.n)};--m:${v>=1?Math.round(16+Math.sqrt(v/mx)*72):0}%" data-tip="${esc(`${mn(m,'long')}\n\u0001${g.n}\t${v>=1?dur(v):'Nothing'}`)}">${v>=1?t(v):''}</i>`:'<i class="hamt"></i>'}).join('')}<b class="has">${t(g.m)} h</b>`).join('')}<span class="m">All games</span>${MM.map((m,i)=>`<button class="hamm" data-do="havelg" data-id="mnd|${m}" aria-pressed="${på('mnd',m)}" ${maalt.has(m)?'':'disabled'}><span>${maalt.has(m)?tot[i]>=1?t(tot[i]):'0':''}</span><span>${mn(m)}</span></button>`).join('')}<b class="has">${t(add(tot))} h</b></div></div></section>`;
  // Dagene er snittet for hver ukedag, og timene er summen. Begge følger valget.
  const D=Array(7).fill(0),nD=Array(7).fill(0),H=Array(24).fill(0);for(const x of R){D[(from(x[0]).getDay()+6)%7]+=x[3];if(x[2]>=0)H[x[2]]+=x[3]}const først=key(dayAt(Math.max(0,age())));for(let k=fra<først?først:fra;k<=til;k=pluss(k,1))if(haV?.s!=='mnd'||k.startsWith(haV.v))nD[(from(k).getDay()+6)%7]++;
  const S=D.map((s,i)=>nD[i]?s/nD[i]:0),dm=Math.max(1,...S),hm=Math.max(1,...H),dager=`<section>${hdr('Your days','Average per day')}<div class="ukg had">${S.map((m,i)=>`<button data-do="havelg" data-id="dag|${i}" aria-pressed="${på('dag',i)}"><span>${SGDAG[i]}</span>${bar(m/dm*100)}<b>${dur(m)}</b></button>`).join('')}</div></section>`,timer=`<section>${hdr('Time of day',add(H)>=1?`Most around ${p2(H.indexOf(hm))}`:'Not noted for these days')}<div class="hat">${H.map((m,h)=>`<button data-do="havelg" data-id="time|${h}" aria-pressed="${på('time',h)}" aria-label="${p2(h)}:00, ${dur(m)}" data-tip="${esc(`${p2(h)}:00 to ${p2((h+1)%24)}:00\n${m>=1?dur(m):'Nothing'}`)}"><i style="height:${m>=1?Math.max(2,m/hm*100):0}%"></i></button>`).join('')}</div><div class="hak" aria-hidden="true">${[0,6,12,18,24].map(x=>`<span>${p2(x)}</span>`).join('')}</div></section>`;
  return linje+band+rutenett+`<div class="r lik">${dager}${timer}</div>`+haRekDel();
}
let haAlle=false;
/* ---------- Rekordene ---------- */
// Alle rekordene fra den eldste dagen, og hver gang de ble slått. De første 30 dagene er alt rekord, så de settes bare som noe å slå.
let haRMin=null;
function haRekorder(){
  const id=[key(Date.now()),store.sess.length,Object.keys(store.days).length,Math.floor(Date.now()/6e4),(store.skjulte||[]).length].join('|');if(haRMin?.id===id&&haRMin.d===store.days)return haRMin.R;
  const ok=ySynlig(),K=Object.keys(store.days).filter(k=>until(k)<=0).sort(),først=K.find(k=>Object.values(store.days[k].a).some(m=>m>=1));if(!først)return[];const grense=pluss(først,30),S=gameSess().filter(s=>ok(s.n)),sp=k=>Object.entries(store.days[k]?.a||{}).filter(([n,m])=>m>=1&&ok(n)),R=[];
  // P er [dag, verdi, tekst under], eldst først.
  const reg=(id,navn,i,farge,P,vis,ekstra)=>{let b=null;const H=[];for(const p of P){if(b&&p[1]<=b[1])continue;if(!b&&!(p[1]>0))continue;if(b&&p[0]>grense)H.push({k:p[0],v:p[1],t:p[2],slo:b[1]});b=p}if(b)R.push({id,navn,i,farge,v:b[1],t:b[2],H,vis,slo:H.at(-1)?.slo,ekstra})};
  const dag=k=>pspenn(k,k),uk=u=>pspenn(u,pluss(u,6)),okter=[...S].sort((a,b)=>a.s-b.s),D=K.map(k=>[k,add(sp(k).map(x=>x[1])),fmt(from(k),{weekday:'long',day:'numeric',month:'long'})]),U=new Map;for(const k of K){const u=mandag(from(k)),q=U.get(u)||U.set(u,{m:0,G:new Set}).get(u);for(const[n,m]of sp(k)){q.m+=m;q.G.add(n)}}
  const A=new Map;for(const s of okter)if(s.m>=1)A.set(key(s.s),(A.get(key(s.s))||0)+1);
  reg('okt','Longest session','timer','ro',okter.map(s=>[key(s.s),s.m,`${vis(s.n)}, ${dag(key(s.s))}`]),dur,'Open the session');
  reg('dag','Longest day','calendar','li',D,dur);
  // Uka som går kan ta rekorden, men ikke før den faktisk er foran.
  reg('uke','Best week','trending-up','gr',[...U].map(([u,q])=>[u,q.m,uk(u)]),dur);
  const P=[];let r=0,a='';for(let i=-until(først);i>=0;i--){const k=key(dayAt(i));if(sp(k).length){if(!r)a=k;r++;P.push([k,r,pspenn(a,k),a])}else if(!pausedag(i)&&i)r=0}
  // En rekke som vokser, er én rekord og ikke én for hver dag.
  {const T=new Map;for(const p of P)T.set(p[3],p);reg('rekke','Most days in a row','flame','or',[...T.values()].map(p=>[p[0],p[1],p[2]]),v=>fl(v,'day'))}
  reg('antall','Most sessions in a day','history','bl',[...A].map(([k,n])=>[k,n,fmt(from(k),{weekday:'long',day:'numeric',month:'long'})]),v=>nf(v));
  reg('spill','Most games in a week','gamepad-2','tu',[...U].map(([u,q])=>[u,q.G.size,uk(u)]),v=>nf(v));
  haRMin={id,d:store.days,R};return R;
}
function haRekDel(){
  const R=haRekorder();if(!R.length)return'';
  return`<section id="harek">${hdr('Records',`From all your time with MAYA${age()<30?'. New ones count after the first month':''}`)}<div class="harl">${R.map(r=>{const åp=haRek===r.id,kan=r.H.length>1;return`<div class="harr"><${kan?`button data-do="harekv" data-id="${r.id}" aria-expanded="${åp}"`:'div'} class="hah"><i class="chip ${r.farge}">${ic(r.i)}</i><span><b>${r.navn}</b><span class="m">${esc(r.t)}</span></span><span><b class="hav2">${r.vis(r.v)}</b><span class="m">${r.slo!==undefined?`Beat ${r.vis(r.slo)}`:'Not beaten yet'}</span></span></${kan?'button':'div'}>${åp&&kan?`<ol>${[...r.H].reverse().map(h=>`<li><span class="m">${pspenn(h.k,h.k)}</span><span class="el">${esc(r.id==='okt'?h.t.replace(/, [^,]*$/,''):h.t)}</span><b>${r.vis(h.v)}</b></li>`).join('')}</ol>`:''}</div>`}).join('')}</div></section>`;
}
const haPeriode=()=>haAarene().map(y=>`<button data-do="haaar" data-id="${y}" aria-pressed="${haAar===y}" class="psi">All of ${y}</button>`).join('');
const baKan=()=>BIB.length>0||demo;
const HADO={haaar:y=>{haAar=y;haV=null;haRek='';perApen='';draw();$('main').scrollTo(0,0)},haut:()=>{haAar='';haV=null;draw()},
  havelg:x=>{const i=x.indexOf('|'),v={s:x.slice(0,i),v:x.slice(i+1)};haV=haV&&haV.s===v.s&&haV.v===v.v?null:v;const f=document.activeElement?.dataset?.id;draw();if(f)[...document.querySelectorAll('[data-do=havelg]')].find(b=>b.dataset.id===f)?.focus({preventScroll:true})},hanull:()=>{haV=null;draw()},haalle:()=>{haAlle=!haAlle;draw()},harekv:k=>{haRek=haRek===k?'':k;draw()},
  haokter:()=>{const v=haV;if(v.s==='mnd'){mnd=v.v;oktV='mnd';valgteS=[]}else{mnd='';oktV='';ukeBare('');valgteS=[v.v]}apen='';delV='';oktMrk='';shown=30;location.hash='okter'},
  habilder:()=>{bform='aar';sfane='bib';tsHusk('bibform','aar');draw();$('main').scrollTo(0,0)},
  harekorder:()=>{const y=haAarene()[0];if(!y)return;haAar=y;haV=null;draw();$('harek')?.scrollIntoView({block:'start'})}};
addEventListener('hashchange',()=>{if(location.hash!=='#spill'){haAar='';haV=null}});
