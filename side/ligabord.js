/* League: siden. Tabellen dag for dag, pallen, tronen, hvem som får slippe inn, mestrene, og den samme ligaen for programmer. Reglene ligger i liga.js. Settes inn foran start.js av build.py. */
// Seks spill er med av seg selv. Slipper du inn flere, er det plass til åtte.
const LGMAKS=8;
// lgDag er hvor mange av dagene i uka tabellen viser, og 0 er alt som er spilt. lgTit er mesteren som er åpen i listen.
let lgApp=false,lgDag=0,lgAppHva='tid',lgTit='',lgTitAlle=false,lgMester=false,lgVent=false,lgRest=false;
const lgErProg=n=>!['Spill','Annet',HIDE].includes(catOf(n)),lgIko=n=>has(store.apps,n)?ico(n):spillIko(medNavn(n));
// Året til en uke er året torsdagen ligger i, så uka over nyttår hører til ett år.
const lgAar=u=>from(pluss(u,3)).getFullYear();
// Den første uka som er målt fra mandag til søndag.
function lgHelUke(){let f='';for(const k of maalteDager()){const a=store.days[k]?.a;if(a&&(!f||k<f)&&Object.values(a).some(m=>m>0))f=k}if(!f)return'';const u=mandag(from(f));return u===f?u:pluss(u,7)}
function lgUkeSum(u,ok){const M=new Map;for(let i=0,k=u,idag=key(Date.now());i<7&&k<=idag;i++,k=pluss(k,1))for(const[n,m]of Object.entries(store.days[k]?.a||{}))if(ok(n))M.set(n,(M.get(n)||0)+m);return M}
// Programmene møtes som spillene gjør. Ingenting lagres: hver uke er de seks du brukte mest.
function appLiga(){
  const SK=skjulteNavn(),ok=n=>lgErProg(n)&&!SK.has(likt(n)),uke=mandag(Date.now()),hist=[],mest=(M,min=1)=>rank(M).filter(x=>x[1]>=min).slice(0,LAG);
  const F=new Map;for(let i=0,k=key(dayAt(27));i<28;i++,k=pluss(k,1))for(const[n,m]of Object.entries(store.days[k]?.a||{}))if(ok(n))F.set(n,(F.get(n)||0)+m);const lag=mest(F).map(x=>x[0]);
  for(let u=lgHelUke();u&&u<uke;u=pluss(u,7)){const L=mest(lgUkeSum(u,ok));if(L.length>1)hist.push({u,L:tabell(L.map(([n,min],i)=>({n,min,forrige:i}))).map(x=>x.n),m:L[0][0]})}
  return{uke,lag,hist,hva:lgAppHva,app:true};
}
// Hvem som vant hver uke det året. Uker fra før ligaen begynte, regnes ut fra timene.
function lgVinnere(l,aar){
  const SK=skjulteNavn(),ut=[];for(let u=lgHelUke();u&&u<l.uke;u=pluss(u,7)){if(lgAar(u)!==aar)continue;const h=l.hist.find(h=>h.u===u),m=h?h.m:l.app?'':rank(lgUkeSum(u,n=>catOf(n)==='Spill'&&!SK.has(likt(n)))).filter(x=>x[1]>=1)[0]?.[0];if(m)ut.push({u,m,h:!!h})}return ut;
}
// Den som har mest tid de siste sju dagene, dag for dag. Er to like, blir den som sitter der, sittende.
function lgTrone(app){
  const SK=skjulteNavn(),ok=n=>(app?lgErProg(n):catOf(n)==='Spill')&&!SK.has(likt(n)),n=Math.min(400,Math.max(0,age())),M=new Map,L=[];let sitter='';
  const legg=(k,f)=>{for(const[g,m]of Object.entries(store.days[k]?.a||{}))if(ok(g))M.set(g,(M.get(g)||0)+m*f)};
  for(let d=n;d>=0;d--){legg(key(dayAt(d)),1);legg(key(dayAt(d+7)),-1);const T=g=>Math.floor((M.get(g)||0)+1e-6);let b=sitter;for(const g of M.keys())if(T(g)>(b?T(b):0))b=g;sitter=b&&T(b)>=1?b:'';L.push(sitter)}
  if(!sitter)return null;let dager=0;while(L.at(-1-dager)===sitter)dager++;return{n:sitter,dager,L:L.slice(-30),S:rank(M).map(([g,m])=>[g,Math.floor(m+1e-6)]).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]||(b[0]===sitter)-(a[0]===sitter)).slice(0,3)};
}
function lgTroneBoks(){
  const t=lgTrone(lgApp);if(!t)return'';const R=[];for(const g of t.L)R.at(-1)?.g===g?R.at(-1).d++:R.push({g,d:1});
  return`<h6>Most ${lgApp?'used':'played'}, last 7 days</h6>${t.S.map(([g,m],i)=>`<div class="ttr">${ico(g)}<span class="el">${esc(vis(g))}</span><b>${dur(m)}</b></div>${i?`<p class="m lgto">${dur(t.S[0][1]-m+1)} takes the throne</p>`:''}`).join('')}<h6 class="lgtd">On the throne, last ${t.L.length===1?'day':t.L.length+' days'}</h6><div class="lgts">${R.map(x=>`<i style="flex:${x.d};background:${x.g?spillfarge(x.g):'var(--fill)'}" title="${x.g?esc(vis(x.g)):'Nobody'}, ${fl(x.d,'day')}"></i>`).join('')}</div><p class="m lgte"><span>${pspenn(key(dayAt(t.L.length-1)),key(dayAt(t.L.length-1)))}</span><span>Today</span></p>`;
}
// Uker på rad med det samme: vunnet, samme plass, eller slått den nest beste. Bare ferdige uker der begge er spilt.
function lgRekke(H){
  const F=h=>new Set(h.L.filter(n=>minutter(n,h.u,7)>=1)),s=H.at(-1);if(!s)return null;const S=H.slice(-60).map(h=>({h,F:F(h)})),antall=f=>{let n=0;while(n<S.length&&f(S.at(-1-n)))n++;return n},pl=s.L.map((n,i)=>({n,i,k:antall(x=>x.h.L[i]===n&&x.F.has(n))})).filter(x=>x.k>=3);
  if(pl[0]?.i===0)return{n:s.L[0],t:`has won the league ${fl(pl[0].k,'week')} in a row`};const b=pl.sort((a,b)=>b.k-a.k)[0];if(b)return{n:b.n,t:`has been ${['first','second','third','fourth','fifth','sixth','seventh','eighth'][b.i]} ${fl(b.k,'week')} in a row`};
  const P=s.L.slice(0,-1).map((n,i)=>({n,m:s.L[i+1],k:antall(x=>x.F.has(n)&&x.F.has(s.L[i+1])&&x.h.L.indexOf(n)<x.h.L.indexOf(s.L[i+1]))})).sort((a,b)=>b.k-a.k)[0];return P?.k>=3?{n:P.n,t:`has beaten ${vis(P.m)} ${fl(P.k,'week')} in a row`}:null;
}
/* ---------- Uka som vises ---------- */
function lgVisning(l){
  const fjor=l.app?null:ifjor(l),i=l.hist.findIndex(h=>h.u===lgUke),iFjor=i<0&&fjor?.u===lgUke,nå=i<0&&!iFjor;if(nå)lgUke='';
  const uke=nå?l.uke:lgUke,h=iFjor?fjor:l.hist[i],hva=nå?lHva(l):has(LHVA,h.h)?h.h:'tid',slutt=nå?1-until(uke):7;if(lgDag>=slutt)lgDag=0;
  const F=(nå?l.hist.at(-1):iFjor?null:l.hist[i-1])?.L,N=lgDag||7,T=lgDag?(nå?førSpill:T=>T)(stillingAv(nå?l.lag:h.L,F||[],uke,hva,N)):nå?stilling(l,uke,hva):ferdigUke(h);
  return{fjor,i,iFjor,nå,uke,h,hva,slutt,F,N,T,S:T.filter(x=>x.min>=1)};
}
const lgBilde=(l,n)=>{if(l.app)return`<span class="bi uten" style="--t:${spillfarge(n)}">${ico(n,'stor')}</span>`;const x=medNavn(n);VIST.set(x.id,x);return spillPynt(x)};
// De tre beste med bildet sitt. En plass ingen har tatt ennå, står tom, så pallen er lik hele uka. Play kommer når du peker på dem, og navnet går til siden for spillet.
function lgPall(l,v){
  const V=LHVA[v.hva][4];
  return`<div class="pll">${[1,0,2].map(i=>{const x=v.T[i];if(!(x?.min>=1))return`<div class="p${i+1} plt"><b class="m">${v.nå&&!lgDag?'Open spot':'Nobody'}</b><span class="m">&nbsp;</span><div class="plb"><em aria-label="Number ${i+1}">${i+1}</em></div></div>`;const g=!l.app&&v.nå&&!lgDag?medNavn(x.n):null;return`<div class="p${i+1}">${lgNavn(l,x.n)}<span class="m">${V(x.val)}</span><div class="plb">${lgBilde(l,x.n)}<em aria-label="Number ${i+1}">${i+1}</em>${g?.s==='ok'&&!kjorer(g)?spillKnapp(g):''}</div></div>`}).join('')}</div>`;
}
const lgNavn=(l,n)=>l.app?`<b class="el">${esc(vis(n))}</b>`:`<a class="lgn el" title="${esc(vis(n))}" href="${sideAdr(sideFor(medNavn(n)))}">${esc(vis(n))}</a>`;
function lgTopp(l,v){
  const{fjor,uke,nå,hva}=v,valgt=lgUke||l.uke,linje=(u,vinner,n=ukeNavn(u))=>`<button data-do="lguke" data-id="${u===l.uke?'':u}" aria-current="${u===valgt}"><span>${u===l.uke?'This week':n}</span>${vinner?ico(vinner):''}</button>`,navn=(nå?'This week':v.iFjor?fjor.navn:ukeNavn(uke))+(lgDag?', '+fmt(from(pluss(uke,lgDag-1)),{weekday:'long'}):''),leder=nå&&!lgDag?v.S.length?v.T[0].n:'':(t=>t[0]?.min>=1?t[0].n:'')(stilling(l,l.uke));
  const hel=lgHelUke(),D=[...WD.slice(0,v.slutt-1).map((t,i)=>[i+1,t]),[0,nå?'Now':WD[6]]],dager=v.slutt>1?`<div class="vk lgdg" role="group" aria-label="How the table stood after each day">${D.map(([k,t])=>`<button data-do="lgdag" data-id="${k}" aria-pressed="${k===lgDag}">${t}</button>`).join('')}</div>`:'',uker=l.hist.length||fjor,tittel=uker||dager?`<span class="kalw lgw"><button class="lgb" data-do="lgapne" id="lgb" aria-expanded="${lgApen}">${navn}${ic('chevron-down')}</button>${lgApen?`<span class="kal meny lgm" role="group" aria-label="Choose a day or a week">${dager}${uker?`${dager?'<hr>':''}${linje(l.uke,leder)}${[...l.hist].reverse().map(h=>linje(h.u,h.u<hel?'':h.m)).join('')}${fjor?`<hr>${linje(fjor.u,fjor.m,fjor.navn)}`:''}`:''}</span>`:''}</span>`:navn;
  const halv=!v.iFjor&&hel&&uke<hel?'. Not a full week':'';
  const tr=nå?lgTrone(l.app):null;
  return hdr(tittel,(lgDag?`As it stood when ${fmt(from(pluss(uke,lgDag-1)),{weekday:'long'})} was over`:nå?(hva==='tid'?'':LHVA[hva][1].replace(/\.$/,'')):pspenn(uke,pluss(uke,6))+(hva==='tid'?'':`. ${LHVA[hva][1]}`))+halv,tr?`<button class="lgt9" data-do="lgtrone" aria-label="On the throne, last 7 days: ${esc(vis(tr.n))}, for ${fl(tr.dager,'day')}">${ico(tr.n)}<span>On the throne, last 7 days: <b>${esc(vis(tr.n))}</b>, ${tr.dager<2?'since today':`for ${fl(tr.dager,'day')}`}</span></button>`:'',tr?'lgtt':'')+lgPall(l,v);
}
// Uka som sju ruter: spillet som vant hver dag, og tida. Den som har mest tid vinner dagen, som i «Days won», uansett hva som gir plassene. Et trykk viser tabellen slik den sto den dagen, og et trykk til viser hele uka.
function lgDager(l,v){
  const idag=key(Date.now()),L=v.T.map(x=>x.n);if(!v.S.length&&!lgDag)return'';
  return`<div class="lgd7" role="group" aria-label="Who won each day">${WD.map((t,i)=>{const k=pluss(v.uke,i);if(k>idag)return`<span class="lgd1 tom"><b>${t}</b><span aria-hidden="true">&nbsp;</span></span>`;
    const D=L.map(n=>[Math.floor(store.days[k]?.a?.[n]||0),n]).sort((a,b)=>b[0]-a[0]),[m,n]=D[0]||[0],V=D.filter(d=>m>=1&&d[0]===m).map(d=>vis(d[1])),nr=i+1,siste=nr===v.slutt,paa=lgDag===nr;
    return`<button class="lgd1${m>=1?'':' tom'}" data-do="lgdagen" data-id="${siste?0:nr}" aria-pressed="${paa}" aria-label="${esc(`${fmt(from(k),{weekday:'long'})}: ${m>=1?`${V.join(' and ')}, ${dur(m)}`:'No winner'}`)}"${m>=1?` data-eget data-tip="${esc(V.join(' and '))}"`:''}>${m>=1?lgBilde(l,n):''}<b>${t}</b><span>${m>=1?dur(m):'No winner'}</span></button>`}).join('')}</div>`}
function ligaTabell(l,v,fare){
  const{T,S,hva,nå,iFjor,uke,F,N,i}=v,V=LHVA[hva],topp=Math.max(1,...T.map(x=>x.val)),spiller=nå&&!lgDag&&(playing()?.n||aapentSpill()?.n),DV=dagerVunnet(T.map(x=>x.n),uke,N),sum=add(T.map(x=>x.min))||1;lgTab={T,hva,uke,dag:lgDag,app:!!l.app};
  // Poengene fra alle ukene til og med den som vises. De følger alltid tida, uansett hva som ga plassene.
  const M=new Map(),pl=x=>M.set(x.n,(M.get(x.n)||0)+x.p),før=nå?l.hist:l.hist.slice(0,Math.max(0,i));if(!iFjor){før.forEach(h=>ferdigUke(h,true).forEach(pl));(nå||lgDag?hva==='tid'?T:(nå?førSpill:T=>T)(stillingAv(T.map(x=>x.n),F||[],uke,'tid',N)):ferdigUke(v.h,true)).forEach(pl)}
  const pil=(x,j)=>{const f=F?F.indexOf(x.n):-1,d=f<0?0:f-j,t=`${d>0?'Up':'Down'} ${fl(Math.abs(d),'place')} since the week before`;return d?`<i class="lpl ${d>0?'opp':'ned'}" role="img" title="${t}" aria-label="${t}">${ic(d>0?'arrow-up':'arrow-down')}</i>`:'<i class="lpl"></i>'};
  // Plassen de siste fem ukene, den nyeste til høyre. En uke uten spilling er en strek.
  const U=iFjor?[]:[...før.slice(-4).map(h=>({u:h.u,L:h.L,N:7})),{u:uke,L:T.map(x=>x.n),N}],ruter=n=>U.length<2?'':`<span class="lgf">${U.map(h=>{const p=h.L.indexOf(n)+1,på=p&&minutter(n,h.u,h.N)>=1;return`<i ${på&&p===1?'class="lgf1"':''} title="${h.u===l.uke?'This week':ukeNavn(h.u)}: ${på?plass(p):p?`not ${l.app?'used':'played'}`:'not in the league'}">${på?p:'–'}</i>`}).join('')}</span>`;
  // Avstanden står bare når det er tida som gir plassene. Den regnes av de hele minuttene som står i Time, så tallene går opp: den øverste mot den neste, de andre mot den øverste.
  const medGap=hva==='tid'&&S.length>1,gap=j=>{if(!medGap||!(T[j].min>=1))return'';const a=visMin(T[j].val),d=a-visMin(T[j?0:T.indexOf(S[1])].val);return d?`<span${d>0&&!j?' class="opp"':''}>${d>0?'+':'−'}${dur(Math.abs(d))}</span>`:'Level'};
  const K=[[l.app?'Program':'Game','gtkn'],[V[2],'gtkv'],...(medGap?[['Gap','gtkg']]:[]),['Of its usual','gtku'],['Days won','gtkd'],['Points','gtkp'],...(iFjor?[]:[['All weeks','gtka']])],farger=ulikeFarger(T.map(x=>x.n));
  const stripe=iFjor?'':lgDager(l,v);
  const kanUt=nå&&!lgDag&&!l.app&&l.lag.length>3,r=iFjor?null:lgRekke(nå?l.hist:l.hist.slice(0,i+1));
  // Spillene uten tid samles i én rad nederst, så lenge noen har spilt. Plassene og poengene er de samme.
  const hvile=T.filter(x=>!(x.min>=1)),samlet=S.length>0&&hvile.length>0,rad0=(x,j)=>{const tom=nå&&!S.length,p=tom?null:avVanlig(x,uke),b=x.val>=1?Math.max(2,x.val/topp*100):0;return`<tr class="${!j&&S.length?'en':fare&&x===fare?'ut':''}" data-lhvem="${esc(x.n)}" tabindex="0" aria-label="${esc(vis(x.n))}, ${j+1} of ${T.length}"><td class="gtkn"><div class="n"><em>${j+1}</em>${pil(x,j)}${lgIko(x.n)}<div>${lgNavn(l,x.n)}${ruter(x.n)}</div>${kanUt?`<button class="lgut" data-do="lgtaut" data-id="${esc(x.n)}" aria-label="Take ${esc(vis(x.n))} out" title="Take out of the league">${ic('x')}</button>`:''}</div></td><td class="gtkv"><button class="lgt" data-do="lgokt" data-id="${esc(x.n)}" title="${l.app?'See the days':'See the sessions'}" aria-label="${esc(vis(x.n))}: ${x.val>=1?esc(String(V[4](x.val)).replace(/<[^>]*>/g,'')):l.app?'not used':'not played'}. ${l.app?'See the days':'See the sessions'}" style="--c:${farger[j]}"><span>${V[4](x.val)}${hva==='tid'&&x.min>=1?`<em>${nf(x.min/sum*100)}%</em>`:''}</span><i><u style="width:${b}%"></u>${spiller===x.n?`<s style="left:${Math.max(2,b)}%"></s>`:''}</i></button></td>${medGap?`<td class="gtkg">${gap(j)}</td>`:''}<td class="gtku">${tom?'':p===null?'<span class="m" title="Too early to say">Too early</span>':`<span class="${p>=125?'opp':p<=75?'ned':''}">${p>999?'Over 999':nf(p)}%</span>`}</td><td class="gtkd">${DV.get(x.n)}</td><td class="gtkp"><b>${x.p}</b></td>${iFjor?'':`<td class="gtka">${nf(M.get(x.n))}</td>`}</tr>`};
  return stripe+`<div class="scroll"><table class="lgta${medGap?' lgmg':''}"><thead><tr>${K.map(([h,c])=>`<th class="${c}">${h}</th>`).join('')}</tr></thead><tbody>${samlet?T.map(rad0).filter((_,j)=>T[j].min>=1).join('')+`<tr class="lgr0"><td><button data-do="lgrest" aria-expanded="${lgRest}"><span>${hvile.slice(0,8).map(x=>lgIko(x.n)).join('')}</span><span>${hvile.length===1?`${esc(vis(hvile[0].n))}, not`:'Not'} ${l.app?'used':'played'} ${lgDag?'yet':nå?'this week':'that week'}</span>${ic('chevron-down')}</button></td></tr>`+(lgRest?T.map(rad0).filter((_,j)=>!(T[j].min>=1)).join(''):''):T.map(rad0).join('')}</tbody></table></div>${r?`<p class="lgrk">${ic('flame')}<span><b>${esc(vis(r.n))}</b> ${esc(r.t)}</span></p>`:''}`;
}
/* ---------- Venter, og mestrene ---------- */
const lgFire=n=>minutter(n,key(dayAt(27)),28),lgSistSpilt=n=>maalteDager().filter(k=>store.days[k]?.a?.[n]>=1).sort().at(-1)||'';
// Den som må ut når ligaen er full: færrest timer de fire siste ukene, og er to like, den som er lengst siden.
const lgUt=l=>l.lag.length<LGMAKS?'':[...l.lag].sort((a,b)=>lgFire(a)-lgFire(b)||lgSistSpilt(a).localeCompare(lgSistSpilt(b)))[0];
function lgVenter(l){
  const SK=skjulteNavn(),W=venter(l,key(dayAt(-1))).filter(x=>!SK.has(likt(x.n))),inne=new Set([...l.lag,...W.map(x=>x.n)].flatMap(n=>navnene(medNavn(n)))),B=BIB.length?synlige().filter(x=>x.s==='ok'&&x.min<1&&!navnene(x).some(n=>inne.has(n))).map(x=>({n:fNavn(x),x})):[],A=[...W,...B],ut=lgUt(l),L=lgVent?A:A.slice(0,3);
  const sp=n=>{const k=lgSistSpilt(n),d=k?-until(k):0;return d<1?'Played today':d===1?'Played yesterday':`Last played ${fl(d,'day')} ago`};
  return hdr('Waiting to get in',A.length?ut?`${vis(ut)} leaves when you let one in`:'':'',A.length>3?`<button class="lnk" data-do="lgvent">${lgVent?'Show fewer':`Show all ${A.length}`}</button>`:'')+(L.map(x=>`<div class="hl lgin">${x.x?spillIko(x.x):ico(x.n)}<div><b class="el">${esc(vis(x.n))}</b><span class="m">${x.x?'Not played yet':sp(x.n)}</span></div><button class="bt" data-do="lgslipp" data-id="${esc(x.n)}" aria-label="Let ${esc(vis(x.n))} in${ut?`, ${esc(vis(ut))} leaves`:''}">Let in</button></div>`).join('')||empty('Every game you play is already in the league.'));
}
function lgMestre(l){
  let aar=lgAar(l.uke),V=lgVinnere(l,aar);const nytt=!V.length&&lgVinnere(l,aar-1).length;if(nytt)V=lgVinnere(l,--aar);
  const M=new Map;for(const v of V)M.set(v.m,(M.get(v.m)||0)+1);const R=rank(M),L=lgMester?R:R.slice(0,3);
  return hdr(`Champions ${aar}`,M.size?nytt?`The first one in ${aar+1} is crowned on Sunday night`:'':'',R.length>3?`<button class="lnk" data-do="lgmester">${lgMester?'Show fewer':'Show all'}</button>`:'')+(L.map(([n,k])=>{const å=lgTit===n,U=V.filter(v=>v.m===n).reverse(),S=lgTitAlle?U:U.slice(0,6);return`<button class="hl lgc" data-do="lgtit" data-id="${esc(n)}" aria-expanded="${å}">${ico(n)}<div><b class="el">${esc(vis(n))}</b></div><b>${fl(k,'week')}</b>${ic('chevron-down')}</button>${å?`<p class="m lgu">${k===1?'Week':'Weeks'} ${S.map(v=>v.h?`<button data-do="lguke" data-id="${v.u}" title="See week ${week(from(v.u))}">${week(from(v.u))}</button>`:week(from(v.u))).join(', ')}${U.length>S.length?` <button data-do="lgtitalle">Show all</button>`:''}</p>`:''}`}).join('')||empty('The first champion is crowned on Sunday night.'));
}
/* ---------- Inn og ut ---------- */
function lgSlipp(n){
  const l=liga();if(!l||l.lag.includes(n))return;const før={uke:l.uke,lag:[...l.lag],ut:{...l.ut}},ut=lgUt(l);if(ut){l.lag[l.lag.indexOf(ut)]=n;l.ut[ut]=l.uke}else l.lag.push(n);
  undone=()=>{const x=store.league;if(x?.uke===før.uke){x.lag=før.lag;x.ut=før.ut}};if(loaded)save();draw();say(`${vis(n)} is in the league${ut?`, and ${vis(ut)} is out`:''}.`,true);
}
// Ligaen trenger tre spill, så de tre siste kan ikke tas ut.
function lgTaUt(n){
  const l=liga();if(!l||l.lag.length<4||!l.lag.includes(n))return;const før={uke:l.uke,lag:[...l.lag],ut:{...l.ut}};l.lag.splice(l.lag.indexOf(n),1);l.ut[n]=l.uke;
  undone=()=>{const x=store.league;if(x?.uke===før.uke){x.lag=før.lag;x.ut=før.ut}};if(loaded)save();draw();say(`${vis(n)} is out of the league.`,true);
}
// Show all og en mester som åpnes, folder seg ut, så det under glir ned i stedet for å hoppe. Radene som forsvinner, blir stående til boksen er lukket.
const lgFold=gjor=>gqFold('.lgo2>div',e=>[...e.parentElement.children].indexOf(e),()=>{gjor();draw()},g=>{const R=[...g.children],i=R.indexOf(glAlle('.hl',g)[3]);return i<0?[]:R.slice(i)});
const lgTitGli=()=>glFold(draw,{sek:'.lgom>section,#view>section',rad:':scope.lgo2>div>:not(.lgu)',panel:'.lgu',hold:()=>lgTit?document.querySelector(`[data-do=lgtit][data-id="${CSS.escape(lgTit)}"]`):null});
const LGBDO={lgdagen:k=>{lgDag=+k===lgDag?0:+k;draw()},lgrest:()=>{lgRest=!lgRest;draw();document.querySelector('[data-do=lgrest]')?.focus({preventScroll:true})},lgdag:k=>{lgDag=+k;lgApen=false;draw();$('lgb')?.focus()},lgtrone:()=>{const e=document.querySelector('.lgt9');if(e)tittFast&&tittVed==='trone'?tittBort():tittVis(e,'trone',lgTroneBoks(),true)},lgslipp:n=>dobbelt()||lgSlipp(n),lgtaut:n=>dobbelt()||lgTaUt(n),lgvent:()=>lgFold(()=>lgVent=!lgVent),lgmester:()=>lgFold(()=>lgMester=!lgMester),lgtit:n=>{lgTit=lgTit===n?'':n;lgTitAlle=false;lgTitGli()},lgtitalle:()=>{lgTitAlle=true;lgTitGli()}};
function ligaside(){
  syvOppgjor();const syv=lgSyvId&&lgSyvSide();if(syv)return['',`<section class="lgv"><button class="bt" data-do="syvtilbake">${ic('arrow-left')}Cup</button></section>`+syv];
  const under=`Week ${week(new Date)}. Ends Sunday at midnight.`,hvem=lgHvem(),l0=lgSide==='u'&&!lgBaade?lgApp?appLiga():liga():null,v0=l0?.lag.length>=3?lgVisning(l0):null,hva=v0?.nå?v0.hva:'',vinner=hva?vmMeny('liga',LHVA[hva][0],'What wins',vmGruppe('lhva','What wins',Object.entries(LHVA).filter(([k])=>!lgApp||k!=='okt').map(([k,x])=>[k,x[0]]),hva),'vmh'):'',valg=`<section class="lgv"><div class="ss" role="group" aria-label="View">${Object.entries(LGSIDER).map(([k,t])=>`<button data-do="lgside" data-id="${k}" aria-pressed="${k===lgSide}">${t}</button>`).join('')}</div><span class="lgv2">${vinner}${lgSide==='y'?lgAarKnapper((lgApp?appLiga():liga())||{uke:mandag(Date.now())}):''}${hvem}</span></section>`;
  if(lgSide==='d')return['',valg+lgIdag()];if(lgSide==='s')return['',valg+lgRatingVis(lgApp)];if(lgSide==='u'&&lgBaade)return['',valg+lgBaadeVis()];
  if(lgSide==='c')return[cup().L.length?`Week ${week(new Date)}. ${cup().n===8?'Eight':'Four'} games, and one winner on Sunday night.`:'Four or eight games, and one winner every Sunday night.',valg+lgCup()+syvDel()];
  if(lgSide==='r')return[`Every ${lgApp?'program':'game'} against its own best week`,valg+lgRekord(lgApp)+(lgApp?'':lgKveldDel())];
  const l=l0||(lgApp?appLiga():liga());
  if(lgSide==='y'){const y=l||{uke:mandag(Date.now()),lag:[],hist:[]};const a=lgAarVist(y);return[a<lgAar(y.uke)?`${a}`:`${a}, week ${week(from(y.uke))}`,valg+lgAaret(y,a)+lgAarMer(y,a)]}
  if(lgApp&&l.lag.length<3)return[under,valg+`<section>${tomSide('trophy','The league needs three programs','Programs with the type Other don’t count. You can change the type in PC time.','<a class="bt bk" href="#pc-tid">Open PC time</a>')}</section>`];
  if(!l||l.lag.length<3)return[under,valg+(()=>{const G=[...new Set([...(l?l.lag:[]),...venter({lag:l?l.lag:[],ut:{}},key(dayAt(-1))).map(x=>x.n)])].slice(0,2),u=mandag(Date.now());return G.length?`<section>${hdr('League','')}${G.map((n,i)=>`<div class="hl"><em>${i+1}</em>${ico(n)}<div><b class="el">${esc(vis(n))}</b><span class="m">${dur(minutter(n,pluss(u,-21),28))} in the last four weeks</span></div></div>`).join('')}${empty(`Play ${G.length===1?'two more games':'one more game'} to start the league.`)}</section>`:`<section>${tomSide('trophy','The league needs three games','It starts when you have played them.',seSpill)}</section>`})()];
  const v=v0,fare=!l.app&&v.nå&&!lgDag&&l.lag.length>=LAG&&venter(l,key(dayAt(-1))).length&&v.S.length>=4?v.T.at(-1):null,topp=lgTopp(l,v),tab=ligaTabell(l,v,fare);
  return[under,valg+`<div class="lgom"><section class="lgo1">${topp}</section><section class="lgo2">${l.app?'':`<div>${lgVenter(l)}</div>`}<div>${lgMestre(l)}</div></section><section class="lt tb lgo3">${tab}</section></div>${ukeForUke(l,v.nå&&!lgDag?v.T:stilling(l,l.uke))}`];
}
/* Bytter du uke, dag eller det som vinner, glir hvert spill til den nye plassen sin i tabellen. */
// Plassen måles fra tabellens topp, ikke fra siden. Da rører ikke radene seg når noe over dem folder seg ut eller inn, for da flytter hele tabellen seg. lgTab er det som står på siden. lgUke er alt byttet når siden skal tegnes.
const lgtRader=()=>{const t=document.querySelector('#view .lgta');if(!t)return null;const o=t.getBoundingClientRect().top;return{t,app:lgTab?.app,hva:[lgTab?.uke,lgTab?.dag,lgTab?.hva].join(),M:new Map(glAlle('tr[data-lhvem]',t).map(e=>[e.dataset.lhvem,e.getBoundingClientRect().top-o]))}};
function lgtGli(f){
  const n=f&&glFersk()&&lgtRader();if(!n||f.hva===n.hva||f.app!==n.app)return;
  // Leses før noe settes i gang. Et spill som ikke var med uka før, toner inn mens de andre gjør plass.
  const B=glAlle('tr[data-lhvem]',n.t).map(e=>[e,f.M.has(e.dataset.lhvem)?f.M.get(e.dataset.lhvem)-n.M.get(e.dataset.lhvem):null]);
  for(const[e,y]of B)if(y===null)glSpill(e,[{opacity:0},{opacity:1}],{duration:240});else if(Math.abs(y)>=1){const c=getComputedStyle(e).backgroundColor,background=/, 0\)$|transparent/.test(c)?'var(--card)':c;glSpill(e,[{transform:`translateY(${y}px)`,background},{transform:'none',background}],{duration:320,easing:GLSTOR})}
}
/* Pallen: spillene glir til den nye plassen sin, og tallene kommer når alle står (Mathias valgte A 2.1.2027, an-pall). */
// Bildet måles for seg, for det er det som endrer høyde. Navnet over følger med det.
const lgpDeler=d=>{const b=d.querySelector('.plb');return[d,b,b.querySelector('em')]},lgpLes=()=>glAlle('#view .pll>div:not(.plt)').map(d=>{const D=lgpDeler(d),r=D[1].getBoundingClientRect();return{D,n:d.querySelector('b,a').textContent,p:d.className,x:r.left,y:r.top,h:r.height}});
const lgpFor=()=>{if(!document.querySelector('#view .pll'))return null;return{app:lgTab?.app,M:new Map(lgpLes().map(x=>[x.n,{...x,o:+getComputedStyle(x.D[0]).opacity,G:x.D.map(glGaar)}]))}};
function lgpGli(f){
  if(!f||f.app!==lgTab?.app)return;const fersk=glFersk(),T={duration:420,easing:GLSTOR};
  // Den høyeste ligger øverst når to går forbi hverandre.
  lgpLes().sort((a,b)=>a.y-b.y).forEach((x,i)=>{
    const[d,b,em]=x.D,g=f.M.get(x.n);if(g?.p===x.p){if(g.D[0]!==d)x.D.forEach((e,j)=>glVidere(e,g.G[j]));return}if(!fersk)return;
    if(!g)return void glSpill(d,[{opacity:0},{opacity:0,offset:.3},{opacity:1}],{duration:380});
    const zIndex=9-i;glSpill(d,[{transform:`translate(${g.x-x.x}px,${g.y-x.y}px)`,zIndex},{transform:'none',zIndex}],T);glSpill(b,[{height:g.h+'px'},{height:x.h+'px'}],T);glSpill(em,[{opacity:0},{opacity:0,offset:.55},{opacity:1}],{duration:420,easing:'linear'});
    if(g.o<1)glSpill(d,[{opacity:g.o},{opacity:1}],{duration:200});
  });
}
