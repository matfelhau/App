/* League: de tre andre visningene. Own record er hvert spill mot sin egen beste uke, Cup er ukas utslagskamp, og Year er kampen om årets spill. Settes inn foran start.js av build.py. */
let lgSide='u',lgRekAlle=false;
// Today (d), Own record (r) og Rating (s) er skjult etter ønske fra Mathias 28.12.2026. Koden og dataene er der, og en side som ikke står her, åpner den første.
const LGSIDER={u:'This week',c:'Cup',y:'Year'},lgSpenn=u=>pspenn(u,pluss(u,6));
const lgOk=app=>{const SK=skjulteNavn();return n=>(app?lgErProg(n):catOf(n)==='Spill')&&!SK.has(likt(n))};
// Hver uke som er målt, eldst først, med minuttene til hvert spill. Den siste er uka som går.
function lgUker(ok){
  let f='';for(const k of maalteDager())if((!f||k<f)&&Object.values(store.days[k]?.a||{}).some(m=>m>0))f=k;if(!f)return[];
  const U=[],nå=mandag(Date.now());for(let u=mandag(from(f));u<=nå;u=pluss(u,7))U.push({u,M:lgUkeSum(u,ok)});return U;
}
/* ---------- Own record ---------- */
// Hvor langt et spill var kommet i uka u, på samme ukedag og klokkeslett som nå.
function lgTilNaa(n,u){const nå=new Date,d=(nå.getDay()+6)%7,k=pluss(u,d),D=from(k);return minutter(n,u,d)+dagBit(n,k)(+new Date(D.getFullYear(),D.getMonth(),D.getDate(),nå.getHours(),nå.getMinutes()))}
function lgRekord(app){
  const U=lgUker(lgOk(app)),nå=U.at(-1),F=U.slice(0,-1),sum=x=>add([...x.M.values()]);if(!F.some(x=>sum(x)>=1))return`<section>${tomSide('trophy','No record yet','When this week is over, it is the one to beat.')}</section>`;
  const B=F.reduce((a,x)=>sum(x)>sum(a)?x:a),bm=Math.floor(sum(B)),m=Math.floor(sum(nå)),der=Math.min(bm,add([...B.M.keys()].map(n=>lgTilNaa(n,B.u)))),slått=m>bm,topp=Math.max(bm,m,1),igjen=Math.max(0,until(pluss(nå.u,6)));
  const N=[...new Set(U.flatMap(x=>[...x.M.keys()]))].map(n=>{const best=F.reduce((a,x)=>(x.M.get(n)||0)>a.m?{m:x.M.get(n),u:x.u}:a,{m:0,u:''});return{n,best,m:Math.floor(nå.M.get(n)||0)}}).filter(x=>x.best.m>=1).sort((a,b)=>b.m/b.best.m-a.m/a.best.m||b.best.m-a.best.m);
  // Nærmest er det spillet som mangler færrest timer, blant dem du har spilt denne uka og som har en uke på minst en time.
  const nær=N.filter(x=>x.m>=1&&x.best.m>=60&&x.m<=x.best.m).sort((a,b)=>a.best.m-a.m-b.best.m+b.m)[0],l={app},hva=app?'programs':'games';
  const hode=`<section>${hdr(`All ${hva} together`,`${dur(m)} of ${dur(bm)}, your best week`)}<div class="lgq1"><div><div class="lgq2"><i style="width:${m/topp*100}%"></i>${slått?'':`<s style="left:${der/topp*100}%"></s>`}</div><p class="m lgq3"><span>Mon</span>${slått?'':`<em style="--l:${Math.max(16,Math.min(70,der/topp*100))}%">You were here in the record week</em>`}<span>${dur(topp)}</span></p></div><div><b>${slått?'New record':`${dur(bm-m+1)} to go`}</b><span class="m">${slått?`${dur(m-bm)} more than ${lgSpenn(B.u)}`:`${lgSpenn(B.u)}, with ${igjen?fl(igjen,'day')+' left now':'the last day left now'}`}</span></div></div></section>`;
  const felt=nær?`<section class="lgq4"><div class="lgq5" style="--k:${spillfarge(nær.n)}">${lgBilde(l,nær.n)}<div><span>Closest to its record</span><h2>${esc(vis(nær.n))}</h2><p><b>${dur(nær.m)}</b> of ${dur(nær.best.m)}</p><u><i style="width:${nær.m/nær.best.m*100}%"></i></u></div><p><b>${dur(nær.best.m-nær.m+1)} to go</b>Best week, ${lgSpenn(nær.best.u)}</p></div></section>`:'';
  const L=lgRekAlle?N:N.slice(0,6),W=U.slice(-11);
  return hode+felt+`<section>${hdr(`All your ${hva}`,`The first bar is the record, then ${W.length===1?'this week':`the last ${W.length} weeks`}`,N.length>6?`<button class="lnk" data-do="lgrekalle">${lgRekAlle?'Show fewer':`Show all ${N.length}`}</button>`:'')}<div class="lgq6">${L.map(x=>{const t=Math.max(x.best.m,x.m),s=v=>`height:${v>=1?Math.max(3,v/t*100):0}%`;return`<article style="--c:${spillfarge(x.n)}">${lgBilde(l,x.n)}<div><p><b class="el">${esc(vis(x.n))}</b><span class="m">${x.m>x.best.m?'<span class="opp">New record</span>':nf(Math.floor(x.m/x.best.m*100))+'%'}</span></p><strong>${x.m?dur(x.m):`Not ${app?'used':'played'} this week`}</strong><span class="m">Best ${dur(x.best.m)}, ${lgSpenn(x.best.u)}</span><div class="lgq7" aria-hidden="true"><i class="na" style="${s(x.best.m)}"></i>${W.map((w,i)=>`<i ${i===W.length-1?'class="na"':''} style="${s(w.M.get(x.n)||0)}" title="${i===W.length-1?'This week':ukeNavn(w.u)}: ${dur(w.M.get(x.n)||0)}"></i>`).join('')}</div><p class="m"><span>Record</span><span>This week</span></p></div></article>`}).join('')}</div></section>`;
}
/* ---------- Cup ---------- */
// store.cup={uke, n: 4 eller 8, neste: antallet fra mandag, L: spillene slik de ble trukket, best først, par og nestepar: hvem som møter hvem når du har trukket på nytt, hist:[{u, m: vinneren, eller tom når tiden for spillet er slettet}]}. En tom plass i L er et spill som er borte.
const CUPRUNDER={4:[['Semi-final',0,3],['Final',4,6]],8:[['Quarter-final',0,1],['Semi-final',2,3],['Final',4,6]]},CUPPAR={4:[[0,3],[1,2]],8:[[0,7],[3,4],[1,6],[2,5]]};
// Fire eller åtte forskjellige plasser, to og to.
const cupParOk=(P,n)=>Array.isArray(P)&&[2,4].includes(P.length)&&(!n||P.length*2===n)&&P.every(p=>Array.isArray(p)&&p.length===2)&&[...P.flat()].sort().every((v,i)=>v===i);
function renskCup(s){renskSyv(s);
  const c=s.cup,navn=L=>(Array.isArray(L)?L:[]).map(n=>typeof n==='string'?n:'');if(c===undefined)return;const dag=u=>typeof u==='string'&&/^\d{4}-\d\d-\d\d$/.test(u);if(!c||typeof c!=='object'||!dag(c.uke)){delete s.cup;return}
  c.n=c.n===8?8:4;if(!cupParOk(c.par,c.n))delete c.par;if(!cupParOk(c.nestepar))delete c.nestepar;if(![4,8].includes(c.neste))delete c.neste;c.L=navn(c.L);if(c.L.length!==c.n)c.L=[];c.hist=(Array.isArray(c.hist)?c.hist:[]).filter(h=>h&&dag(h.u)&&typeof h.m==='string').map(h=>({u:h.u,m:h.m}));
}
// Slås to av spillene sammen, står det ene igjen, og den andre plassen er tom.
function cupNavn(s,g,n){syvNavn(s,g,n);const c=s.cup;if(!c||!Array.isArray(c.L))return;const V=new Set;c.L=c.L.map(x=>{const y=x===g?n:x;if(!y||V.has(y))return'';V.add(y);return y});for(const h of Array.isArray(c.hist)?c.hist:[])if(h?.m===g)h.m=n}
// De du spilte mest uka før, og så de siste fire ukene hvis det er for få.
function cupTrekk(u,n){const ok=lgOk(false),A=rank(lgUkeSum(pluss(u,-7),ok)).filter(x=>x[1]>=1).map(x=>x[0]),M=new Map;for(let i=-28;i<0;i++)for(const[g,m]of Object.entries(store.days[pluss(u,i)]?.a||{}))if(ok(g))M.set(g,(M.get(g)||0)+m);const L=[...new Set([...A,...rank(M).filter(x=>x[1]>=1).map(x=>x[0])])];return L.length>=n?L.slice(0,n):L.length>=4?L.slice(0,4):[]}
function cup(){
  const u=mandag(Date.now());let c=store.cup;if(c&&c.uke>=u)return c.uke>u?cupNy(u,c):c;
  // Også ukene der siden ikke ble åpnet, får sin cup.
  while(c&&c.uke<u){
    const v=c.L.length&&cupBane(c).at(-1).K[0].v;if(v&&minutter(v,c.uke,7)>=1)c={...c,hist:[...c.hist,{u:c.uke,m:v}].slice(-104)};
    c=cupLag(pluss(c.uke,7),c);
  }
  if(!c)return cupNy(u,c);
  store.cup=c;if(loaded)save();return c;
}
function cupLag(u,c){const L=cupTrekk(u,c?.neste||c?.n||4);return{uke:u,n:L.length===8?8:4,...(c&&(c.neste||c.n)===8&&L.length<8?{neste:8}:{}),...(L.length&&cupParOk(c?.nestepar,L.length)?{par:c.nestepar}:{}),L,hist:c?.hist||[]}}
function cupNy(u,c){store.cup=cupLag(u,c);if(loaded)save();return store.cup}
// Rundene. Mest tid vinner, så den lengste økta, så den som var best trukket. Et spill som er borte, taper.
function cupBane(c){
  const ok=lgOk(false),borte=n=>!n||has(store.apps,n)&&!ok(n),i=-until(c.uke),R=[];let par=(c.par||CUPPAR[c.n]).map(p=>p.map(j=>({n:c.L[j],s:j})));
  for(const[navn,a,b]of CUPRUNDER[c.n]){
    const fra=pluss(c.uke,a),t0=+from(fra),t1=+from(pluss(c.uke,b+1)),lengst=n=>Math.max(0,...maalteOkter().filter(x=>x.n===n&&x.s>=t0&&x.s<t1).map(x=>x.m)),over=i>b;
    const K=par.map(([x,y])=>{if(!x||!y)return{x,y,mx:0,my:0,v:null,over:false};const mx=Math.floor(minutter(x.n,fra,b-a+1)+1e-6),my=Math.floor(minutter(y.n,fra,b-a+1)+1e-6),bx=borte(x.n),by=borte(y.n),l=mx===my&&mx?Math.floor(lengst(x.n))-Math.floor(lengst(y.n)):0,f=bx!==by?(bx?y:x):mx!==my?(mx>my?x:y):l?(l>0?x:y):x.s<y.s?x:y;return{x,y,mx,my,v:over?f.n:null,vs:f,leder:mx!==my?f.n:'',over}});
    R.push({navn,a,b,K,naa:i>=a&&i<=b});par=[];for(let q=0;q<K.length;q+=2)par.push([K[q].over?K[q].vs:null,K[q+1]?.over?K[q+1].vs:null]);
  }return R;
}
// Neste ukes cup, slik den ville blitt trukket nå. Kampene kan trekkes på nytt til uka begynner, og da følger de plassene.
const cupNestePar=(c,n)=>cupParOk(c.nestepar,n)?c.nestepar:CUPPAR[n];
function cupNesteDel(c){
  const u=pluss(c.uke,7),L=cupTrekk(u,c.neste||c.n);if(!L.length)return'';const n=L.length;
  return`<section>${hdr('Next week’s cup',`Starts on ${fmt(from(u),{weekday:'long',day:'numeric',month:'long'}).replace(',','')}`,`<button class="bt" data-do="cuptrekk">${ic('shuffle')}Draw again</button>`)}<div class="cun">${cupNestePar(c,n).map((p,i)=>`<div><p class="m">${CUPRUNDER[n][0][0]} ${i+1}</p>${p.map(s=>`<div class="cul">${lgBilde({app:false},L[s])}<b class="el">${esc(vis(L[s]))}</b><span></span></div>`).join('')}</div>`).join('')}</div></section>`;
}
function lgCup(){
  const c=cup(),D=[...'Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(' ')],n=c.neste||c.n,nå=playing()?.n||aapentSpill()?.n,T=c.hist,l={app:false};
  const valg=`<div class="ss" role="group" aria-label="Games in the cup">${[4,8].map(k=>`<button data-do="cupant" data-id="${k}" aria-pressed="${n===k}">${k} games</button>`).join('')}</div>`,bytt=c.neste&&c.neste!==c.n?`. ${c.neste} games from Monday${c.neste===8?', if you have played eight':''}`:'';
  const tid=(k,s,m)=>{const r=!k.x||!k.y;return r?'':dur(m)},lag=(k,s,m)=>s?`<div class="cul ${k.v&&k.v!==s.n?'ute':''}">${s.n?lgBilde(l,s.n):'<span class="bi uten"></span>'}<b class="el">${s.n?esc(vis(s.n)):'No longer here'}</b><span>${tid(k,s,m)}</span></div>`:'<div class="cul ute"><span class="bi uten"></span><b class="el">Not decided yet</b><span></span></div>';
  const kamp=(r,k)=>`<div class="cuk ${r.naa?'na':''}"><p class="m"><span>${r.navn}, ${D[r.a]} to ${D[r.b]}</span>${r.naa&&[k.x?.n,k.y?.n].includes(nå)?'<em>Counting now</em>':''}</p>${lag(k,k.x,k.mx)}${lag(k,k.y,k.my)}</div>`;
  let h='';if(!c.L.length)h=`<section>${tomSide('trophy','The cup needs four games','Play four games in four weeks, and the next cup starts on Monday.')}</section>`;
  else{const R=cupBane(c),F=R.at(-1).K[0],r=R.find(r=>r.naa),lede=r&&r.K.length===1?F.leder?`${esc(vis(F.leder))} leads by ${dur(Math.abs(F.mx-F.my))}. Ends Sunday at midnight`:'Level so far. Ends Sunday at midnight':r?`The final starts on Friday`:'';
    h=`<section><div class="cup" style="--n:${R.length}">${R.map((r,i)=>`<div class="cuc">${i<R.length-1?Array.from({length:r.K.length/2},(_,q)=>`<div class="cup2">${kamp(r,r.K[q*2])}${kamp(r,r.K[q*2+1])}</div>`).join(''):`<div class="cup1">${kamp(r,r.K[0])}<p class="m">${lede}</p></div>`}</div>`).join('')}</div></section>
    <section>${hdr('Who gets in',`The ${c.n===8?'eight':'four'} you played most the week before${bytt}`,valg)}<div class="cui">${c.L.map((g,i)=>`<div><em>${i+1}</em>${g?lgIko(g):''}<b class="el">${g?esc(vis(g)):'No longer here'}</b><span class="m">${g?(m=>m>=1?dur(m):'–')(minutter(g,pluss(c.uke,-7),7)):''}</span></div>`).join('')}</div></section>`}
  h+=cupNesteDel(c);
  const M=new Map;for(const x of T)if(x.m)M.set(x.m,(M.get(x.m)||0)+1);
  return h+(T.length?`<section>${hdr('Earlier cups',rank(M).slice(0,3).map(([g,k],i)=>`${i?nf(k):fl(k,'win')} for ${esc(vis(g))}`).join(', '))}<div class="cut">${T.slice(-8).map(x=>`<div title="${x.m?esc(vis(x.m)):'No longer here'}">${x.m?lgBilde(l,x.m):`<span class="bi uten" style="background:color-mix(in srgb,#888 15%,var(--card));color:var(--mut)">${ic('trophy')}</span>`}<span class="m">wk ${week(from(x.u))}</span></div>`).join('')}</div></section>`:'');
}
/* ---------- Year ---------- */
// Det nyeste året med to hele uker står først. Er det mer enn ett år å velge i, står de til høyre, og valget gjelder til du går til en annen visning.
let lgAarValg=0;
const lgAarene=l=>[...new Set([...lgUker(lgOk(!!l.app)).filter(x=>[...x.M.values()].some(m=>m>=1)).map(x=>lgAar(x.u)),lgAar(l.uke)])];
const lgAarKnapper=l=>{const A=lgAarene(l);return A.length>1?ssg('lgaarv',String(lgAarVist(l)),A.map(a=>[String(a),a]),'Year'):''};
function lgAarVist(l){const A=lgUker(lgOk(!!l.app)).filter(x=>[...x.M.values()].some(m=>m>=1)),n=(a,til='9')=>A.filter(x=>lgAar(x.u)===a&&x.u<til).length,aar=lgAar(l.uke);if(lgAarValg&&(lgAarValg===aar||n(lgAarValg)))return lgAarValg;return n(aar,l.uke)<2&&n(aar-1)>1?aar-1:aar}
// Spillene som vant, flest uker først. Har noen vunnet mer enn én uke, ligger de med bare én bak de tre punktene.
let lgVinn='',lgVinnAlle=false;
function lgVinnValg(M){
  const R=rank(M);if(R.length<2)return'';const mest=R.filter(r=>r[1]>1),bak=mest.length?R.filter(r=>r[1]<2):[],ut=lgVinnAlle||bak.length<2||bak.some(r=>r[0]===lgVinn),V=ut?R:mest;
  return`<div class="lyv" role="group" aria-label="Show the weeks of one">${V.map(([n,k])=>`<button data-do="lgvinn" data-id="${esc(n)}" aria-pressed="${n===lgVinn}" aria-label="${esc(vis(n))}, ${fl(k,'week')}">${ico(n)}${esc(vis(n))}<span>${nf(k)}</span></button>`).join('')}${ut?'':`<button class="lyvm" data-do="lgvinnalle" aria-label="Show ${bak.length} more" title="Show ${bak.length} more">…</button>`}</div>`;
}
function lgAaret(l,aar=lgAar(l.uke)){
  const app=!!l.app,ok=lgOk(app),ferdig=aar<lgAar(l.uke),U=lgUker(ok).filter(x=>lgAar(x.u)===aar),hel=lgHelUke(),S=new Map;for(const x of U)for(const[n,m]of x.M)S.set(n,(S.get(n)||0)+m);const T=rank(S).filter(x=>x[1]>=1).slice(0,3).map(x=>x[0]);
  if(U.length<2||T.length<2)return`<section>${tomSide('trophy',ferdig?`Not enough from ${aar}`:`The race for ${aar} is just starting`,`It needs two ${app?'programs':'games'} and two weeks.`)}</section>`;
  const F=ulikeFarger(T),R=T.map((n,i)=>{let s=0;return{n,f:F[i],D:U.map(x=>s+=x.M.get(n)||0)}}),d=Math.floor(R[0].D.at(-1)-R[1].D.at(-1)),L=ledelse(T,U[0].u),b=L.bytter.filter(x=>x.i-until(U[0].u)-L.k0<U.length*7),[,Y]=linjeAkse(Math.max(20,...R.flatMap(s=>s.D)),true);
  const merker=b.map(x=>{const w=Math.min(U.length-1,(-until(U[0].u)-L.k0+x.i)/7),v=R[x.j].D,q=Math.floor(w),y=v[q]+((v[q+1]??v[q])-v[q])*(w-q);return`<i class="lyb" style="left:${w/(U.length-1)*100}%;top:${100-y/Y*100}%" title="${esc(vis(T[x.j]))} took the lead"></i>`}).join('');
  let mnd='';const graf=linjer(R,U.map(x=>({l:fmt(from(pluss(x.u,3)),{month:'short'}),full:x.u===l.uke?'This week':ukeNavn(x.u)})),{ende:true,vis:v=>v>=1?dur(v):'–'}).replace('</svg>','</svg>'+merker).replace(/<s>([^<]*)<\/s>/g,(h,t)=>t===mnd?'':(mnd=t,h));
  const W=new Map(lgVinnere(l,aar).map(v=>[v.u,v])),første=(()=>{let u=mandag(new Date(aar,0,4));return u})(),antall=lgAar(pluss(første,364))===aar?53:52,M=new Map;for(const v of W.values())M.set(v.m,(M.get(v.m)||0)+1);
  const ruter=Array.from({length:antall},(_,i)=>{const u=pluss(første,i*7),v=W.get(u),t=`Week ${i+1}${v?`, ${esc(vis(v.m))}`:u===l.uke?', now':''}`;return v?`<${v.h?`button data-do="lguke" data-id="${u}"`:'div'} class="lyr${v.m===lgVinn?' lypd':''}" title="${t}" style="--k:${spillfarge(v.m)}">${lgBilde(l,v.m)}<em>${i+1}</em></${v.h?'button':'div'}>`:`<div class="lyr ${u===l.uke?'na':'tom'}" title="${t}"><em>${i+1}</em></div>`}).join('');
  const rek=lgRekorder(U.filter(x=>x.u>=hel&&x.u<l.uke));
  return`<section class="uu lya">${hdr(`${app?'Race for program of the year':'Race for game of the year'}${ferdig?' '+aar:''}`,`${d<1?ferdig?'Level':'Level so far':`${esc(vis(T[0]))} ${ferdig?'won':'leads'} by ${dur(d)}`}${b.length?`. The lead changed hands ${b.length===1?'once':b.length===2?'twice':nf(b.length)+' times'}`:d<1?'':ferdig?'. It led all the way':'. It has led all the way'}`)}${graf}</section><section>${hdr('Every week’s winner',W.size?'':'The first one is crowned on Sunday night')}${lgVinnValg(M)}<div class="lyg${M.has(lgVinn)?' lyf':''}">${ruter}</div></section>${rek.length?`<section>${hdr('League records',`From the whole weeks of ${aar}`)}<div class="lyk">${rek.map(([t,s,v,n])=>`<div class="hl">${ico(n)}<div><b>${t}</b><span class="m">${s}</span></div><b>${v}</b></div>`).join('')}</div></section>`:''}`;
}
// Lengst på topp, største seier, jevneste uke, og den som gikk fra sist til først på søndagen.
function lgRekorder(U){
  const P=U.map(x=>({u:x.u,R:rank(x.M).filter(r=>r[1]>=1)})),nr=u=>week(from(u)),ut=[];let r=null,best=null,seier=null,jevn=null,snu=null;
  for(const x of P){const v=x.R[0]?.[0];r=v&&r?.n===v&&pluss(r.til,7)===x.u?{...r,til:x.u,k:r.k+1}:v?{n:v,fra:x.u,til:x.u,k:1}:null;if(r&&(!best||r.k>best.k))best=r;
    if(x.R.length>1){const d=Math.floor(x.R[0][1]-x.R[1][1]),o={u:x.u,n:v,m:x.R[1][0],d};if(!seier||d>seier.d)seier=o;if(!jevn||d<jevn.d)jevn=o}
    const L=x.R.slice(0,LAG);if(L.length>2){const f=L.map(([n])=>minutter(n,x.u,6)),s=L[0][1]-f[0];if(f[0]<Math.min(...f.slice(1))&&(!snu||s>snu.s))snu={u:x.u,n:v,s}}}
  if(best?.k>1)ut.push(['Longest on top',`Weeks ${nr(best.fra)} to ${nr(best.til)}`,fl(best.k,'week'),best.n]);if(seier&&P.length>1){ut.push(['Biggest win',`Week ${nr(seier.u)}, over ${esc(vis(seier.m))}`,dur(seier.d),seier.n]);ut.push(['Closest week',`Week ${nr(jevn.u)}, over ${esc(vis(jevn.m))}`,jevn.d?dur(jevn.d):'Level',jevn.n])}
  if(snu)ut.push(['From last to first',`${dur(snu.s)} on the Sunday`,`Week ${nr(snu.u)}`,snu.n]);return ut;
}
const LGMDO={lgvinn:n=>{lgVinn=lgVinn===n?'':n;draw()},lgvinnalle:()=>{const i=document.querySelectorAll('.lyv button').length-1;lgVinnAlle=true;draw();document.querySelectorAll('.lyv button')[i]?.focus({preventScroll:true})},lgaarv:a=>{lgVinn='';lgAarValg=+a;draw()},lgside:k=>{lgVinn='';lgVinnAlle=false;lgSide=has(LGSIDER,k)?k:'u';lgAarValg=0;lgKamp=lgValgtRt='';lgUke='';lgDag=0;lgApen=false;draw()},lgrekalle:()=>{lgRekAlle=!lgRekAlle;draw()},cuptrekk:()=>{const c=cup(),L=cupTrekk(pluss(c.uke,7),c.neste||c.n),n=L.length;if(!n)return;const nå=cupNestePar(c,n),lik=P=>JSON.stringify(P.map(p=>[...p].sort()).sort());let P=nå;for(let i=0;i<50&&lik(P)===lik(nå);i++){const I=[...Array(n).keys()];for(let a=n-1;a>0;a--){const b=Math.floor(Math.random()*(a+1));[I[a],I[b]]=[I[b],I[a]]}P=Array.from({length:n/2},(_,q)=>[I[q*2],I[q*2+1]])}c.nestepar=P;if(loaded)save();draw()},cupant:k=>{const c=cup();delete c.nestepar;if(+k===c.n)delete c.neste;else c.neste=+k;if(loaded)save();draw()}};
