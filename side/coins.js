/* Game Market: siden Your coins, med andelene, kurven mot hele børsen, kampen mot MAYA og nivåene. Settes inn foran start.js av build.py. */
let cnDel='s',cnMot='b'; // cnMot: hvem forspranget måles mot, b er hele børsen og m er MAYA
try{const v=localStorage.getItem('altmulig-coinsdel');if('saluj'.includes(v||'-'))cnDel=v}catch{}
const CNDEL={s:'Shares',j:'Pay',u:'Dividends',a:'Against the market',l:'Levels'},fmynt=v=>`${v>=.5?'+':v<=-.5?'−':''}${mtal(Math.abs(v))}`,fkl=v=>v>=.5?'opp':v<=-.5?'ned':'';
/* ---------- Nivåene ---------- */
// store.borstopp er det meste du har hatt. Nivået regnes av det, så det går aldri ned. Det endrer bare fargen på kurven din og merket.
const CNIVA=[['Beginner',COINS,'light-dark(#3f7df6,#6b9bff)','Blue','#2f62d9'],['Trader',1250,'light-dark(#1b9a90,#3fc7bb)','Teal','#148a7b'],['Broker',1600,'light-dark(#8a63e8,#ab8cf5)','Purple','#6d2fd0'],['Legend',2500,'light-dark(#d08a12,#f0b445)','Gold','#b8791a'],['Tycoon',1e4,'light-dark(#cf4a18,#ff8f63)','Orange','#c22f14'],['Magnate',1e5,'light-dark(#c23a7e,#f07fb4)','Pink','#c21f56'],['Millionaire',1e6,'light-dark(#24809f,#7fd3ee)','Ice blue','#3a8fb0'],['Billionaire',1e9,'light-dark(#2c2618,#f3dc9a)','Black and gold','#5a4413']];
const cnDager=()=>{const t=Math.min(handler()[0]?.[0]??Infinity,store.maya?.t??Infinity);return Number.isFinite(t)?Math.max(1,-until(key(t))+1):1};
const cnTopp=K=>Math.max(COINS,store.borstopp||0,...(store.borstopp?[verdi(K)]:verdiRekke(K,cnDager())));
const cnNiva=K=>{const t=cnTopp(K);return Math.max(0,CNIVA.findLastIndex(n=>t>=n[1]-1e-6))},cnMerke=i=>`<span class="cnm" style="--nf:${CNIVA[i][2]}">${CNIVA[i][0]}</span>`;
/* ---------- Hele børsen ---------- */
// 1000 coins delt likt på hvert spill som hadde en pris i det øyeblikket du begynte, og så rørt aldri mer. n dager, eldst først.
function cnBors(K,n){
  const t=Math.min(handler()[0]?.[0]??Infinity,store.maya?.t??Infinity),G=[...K.keys()].filter(g=>catOf(g)==='Spill'&&ntSpilt(K)(g)),pr=(g,k)=>k?K.get(g).at(-1-k)??10:naa(K,g);if(!Number.isFinite(t))return Array(n).fill(COINS);
  const L=G.map(g=>{const f=prisBane(K,g,key(t),store.sess.filter(x=>x.n===g));return[g,!f.okter&&!nyKurs(key(t))&&key(t)===key(Date.now())?naa(K,g):f(t),nyKurs(key(t))?paaBors(K,g,dgSiden(key(t))+1)||f.m(t)>0:true]}).filter(x=>x[2]&&(x[1]>10||nyKurs(key(t))));if(!L.length)return Array(n).fill(COINS);
  // Coins fra spilling deles likt på de samme spillene, og utbyttet kjøper mer av hvert.
  const E=L.map(([g,p])=>[g,COINS/L.length/p]);return Array.from({length:n},(_,i)=>{const d=n-1-i,k=key(dayAt(d));cnFyll(K,E,d,k);const lev=E.filter(e=>{const v=!knVed(K,e[0],K.get(e[0]).length-1-d);if(!v)e[1]=0;return v}),inn=myPaa(k)?myDagen(k):0;if(inn)for(const e of lev)e[1]+=inn/lev.length/pr(e[0],d);return add(E.map(([g,a])=>a*pr(g,d)))});
}
// Mandagen er her når utbyttet er kommet: E er [spill, andeler], og hvert får sin sats på det som var der hele uken.
function cnFyll(K,E,d,k){if(from(k).getDay()!==1||!myPaa(pluss(k,-1))||!d&&Date.now()<utbKl(k))return;const u=pluss(k,-7),del=Math.min(1,(dgSiden(store.mynt.d)-1-d)/7);for(const e of E)e[1]*=1+del*utbSats(K,e[0],u)}
/* ---------- MAYA ---------- */
// En kamp mot MAYA som er i gang fra før, går til den er ferdig. Nye startes ikke, for alle spiller mot alle på Leaderboard (spillere.js).
// store.maya={t: startet, v: myntene begge begynte med, mot: hvem, slutt: siste dag, f: [spill, andeler, pris] kjøpt med en gang}. Resten av handlene regnes ut av prisene, så ingen dag kan handles to ganger.
const CNMOT={folger:['The follower','trending-up','gr','Every night it moves everything to the game that rose most that day.'],billig:['The bargain hunter','coins','or','Buys the cheapest game you have played lately, and holds on to it.'],falt:['The Monday buyer','calendar','bl','Every Monday it puts a tenth of its coins in the game that fell most.']};
// Det MAYA kjøper når dag d (dager siden) er over. d er 0 mens dagen går.
function cnPlukk(K,mot,d){
  const G=[...K.keys()].filter(g=>catOf(g)==='Spill'&&ntSpilt(K)(g)&&!knBorte(K,g)),pr=(g,k)=>K.get(g).at(-1-k)??10;let best=null;
  if(mot==='billig'){for(const g of G)if(Array.from({length:30},(_,i)=>store.days[key(dayAt(d+i))]?.a?.[g]||0).some(m=>m>=1)&&paaBors(K,g,d)&&(!best||pr(g,d)<pr(best,d)))best=g;return best}
  const l=mot==='falt'?7:1,v=g=>pr(g,d)/pr(g,d+l)-1;for(const g of G){if(!(paaBors(K,g,d+l)||mot==='folger'&&paaBors(K,g,d)))continue;const x=v(g);if(mot==='falt'?x<-.0005&&(!best||x<v(best)):x>.0005&&(!best||x>v(best)))best=g}return best;
}
function cnMaya(K,m,til=0){
  const a=Math.max(til,-until(key(m.t))),E=new Map,N=[],V=[],pr=(g,k)=>k?K.get(g)?.at(-1-k)??10:naa(K,g);let c=m.v;
  const kjop=(k,g,n,p,t)=>{if(n<1||!g)return;c-=n*p;E.set(g,(E.get(g)||0)+n);N.push({t,g,n,p})},selg=(k,g,t)=>{const n=E.get(g),p=pr(g,k);c+=n*p;E.delete(g);N.push({t,g,n:-n,p})};
  if(m.f)kjop(a,m.f[0],m.f[1],m.f[2],m.t);
  const sum=k=>c+add([...E].map(([g,n])=>n*pr(g,k)));
  for(let k=a;k>=til;k--){
    const dk=key(dayAt(k));{const L=[...E];cnFyll(K,L,k,dk);for(const[g,n]of L)E.set(g,n)}if(myPaa(dk))c+=myDagen(dk);
    if(m.mot==='falt'&&k<a&&dayAt(k).getDay()===1){const g=cnPlukk(K,'falt',k+1);if(g){const p=pr(g,k+1),s=sum(k+1);kjop(k,g,Math.floor(Math.min(c,Math.max(s*.1,p))/p+1e-9),p,+dayAt(k))}}
    V.push(sum(k));
    if(m.mot==='folger'&&k>0){const g=cnPlukk(K,'folger',k);if(g&&!E.has(g)){const t=+dayAt(k-1);for(const x of[...E.keys()])selg(k,x,t);const p=pr(g,k);kjop(k,g,Math.floor(c/p+1e-9),p,t)}}
  }
  return{V,E,c,N};
}
// Kampen gjøres opp til prisene da siste dag var over. Så lagres resultatet, og det endres ikke mer.
function cnOppgjor(K,nå){
  const m=store.maya;if(!m||key(nå)<=m.slutt)return;const til=-until(m.slutt),du=Math.round(verdiRekke(K,til+1)[0]),ma=Math.round(cnMaya(K,m,til).V.at(-1));
  store.mayahist=[...(store.mayahist||[]),{fra:key(m.t),til:m.slutt,mot:m.mot,du,ma}].slice(-1000);delete store.maya;
  varsle('utfordring',{id:'maya'+m.slutt,T:du===ma?'You and MAYA finished even':du>ma?'You beat MAYA':'MAYA won this one',s:`${nf(du)} against ${nf(ma)} coins`,k:['Show','cnmaya']});save();
}
// Nivået og kampen, sammen med de andre varslene. Første gang sies ingenting om nivåer du alt har.
let cnSist=0;
function coinsSjekk(nå=Date.now()){
  if(demo||!loaded||nå-cnSist<3e4&&nå>=cnSist)return;cnSist=nå;if(!handler().length&&!store.maya){if(!store.ldr&&age()>=0){store.ldr={t:key(dayAt(ldrFra())),r:nå,p:0,m:key(nå).slice(0,7)};save()}return}
  const K=kurser();cnOppgjor(K,nå);ldrSjekk(K,nå);const før=store.borstopp,t=Math.round(cnTopp(K)*100)/100;if(t<=(før||0))return;store.borstopp=t;dirty=true;
  const i=CNIVA.findLastIndex(n=>t>=n[1]);if(før&&i>0&&før<CNIVA[i][1]){varsle('utfordring',{id:'niva'+i,T:`You are now a ${CNIVA[i][0]}`,s:`You reached ${mtal(CNIVA[i][1])} coins`,k:['Show','cnniva']});save()}
}
function renskCoins(s){
  const tall=Number.isFinite,obj=o=>o&&typeof o==='object'&&!Array.isArray(o),dag=u=>typeof u==='string'&&/^\d{4}-\d\d-\d\d$/.test(u),m=s.maya;
  if(s.borstopp!==undefined&&!(tall(s.borstopp)&&s.borstopp>0))delete s.borstopp;
  if(m!==undefined){if(!obj(m)||!tall(m.t)||!(m.v>0)||!tall(m.v)||!has(CNMOT,m.mot)||!dag(m.slutt)||m.t>Date.now()+864e5)delete s.maya;else if(!(Array.isArray(m.f)&&typeof m.f[0]==='string'&&m.f[1]>=1&&tall(m.f[1])&&m.f[2]>0&&tall(m.f[2])))m.f=null}
  if(s.mayahist!==undefined)s.mayahist=(Array.isArray(s.mayahist)?s.mayahist:[]).filter(h=>obj(h)&&dag(h.fra)&&dag(h.til)&&has(CNMOT,h.mot)&&tall(h.du)&&tall(h.ma));
}
/* ---------- Kurven ---------- */
// Feltet du peker på, midt over dagen i av n. Den første og den siste har bare den halvdelen som er i grafen, ellers dekker de knappene ved siden av når det er få dager.
const cnFelt=(i,n,w=100/(n-1))=>i&&i<n-1?`style="left:${nf2(i/(n-1)*100)}%;width:${nf2(w)}%"`:`data-kant="${i?'h':'v'}" style="${i?'right':'left'}:0;width:${nf2(w/2)}%"`;
// L er [navn, farge, verdier, stil], verdiene eldst først, der den siste er i dag. Er det mange dager, vises hver andre eller tredje.
function cnLinjer(L,d=0,smal=false){
  const N=Math.max(...L.map(l=>l[2].length)),ut=Math.max(1,Math.ceil(N/120)),I=[];for(let k=0;k<N;k+=ut)I.unshift(k);if(I.length<2)I.unshift(1);const n=I.length,V=L.map(l=>I.map(k=>l[2].at(-1-k)??null)),E=V.flat().filter(v=>v!==null),mi=(Math.min(...E)+Math.max(...E))/2,[st,A0,Y]=bsSkala(Math.min(...E,mi*.98),Math.max(...E,mi*1.02)),A=Math.min(...E)>=0?Math.max(0,A0):A0,x=i=>i/(n-1)*100,y=v=>100-(v-A)/(Y-A)*100,t=v=>d?ett(v):mtal(v);
  const S=L.map((l,i)=>({l,v:V[i].at(-1)})).filter(o=>o.v!==null).map(o=>({...o,t:y(o.v),p:y(o.v)})).sort((a,b)=>a.t-b.t);for(let i=1;i<S.length;i++)if(S[i].t-S[i-1].t<8)S[i].t=S[i-1].t+8;const over=S.length?S.at(-1).t-100:0;if(over>0)for(let i=S.length-1;i>=0;i--)S[i].t=Math.min(S[i].t,100-(S.length-1-i)*8);
  return`<div class="bsg to cng">${Array.from({length:Math.round((Y-A)/st)+1},(_,i)=>`<div class="gl" style="bottom:${nf2(i*st/(Y-A)*100)}%"><em>${A+i*st<1e4?nf(A+i*st,st<1?1:0):mtal(A+i*st)}</em></div>`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${L.map((l,j)=>{let på=false;return`<path class="c ${l[3]||''}" style="stroke:${l[1]}" d="${V[j].map((v,i)=>{if(v===null){på=false;return''}const s=`${på?'L':'M'}${nf2(x(i))} ${nf2(y(v))}`;på=true;return s}).join('')}"/>`}).join('')}</svg>${S.map(o=>`<i class="cnpr" style="top:${nf2(o.p)}%;background:${o.l[1]}"></i><span class="bse" style="top:${nf2(o.t)}%"><b style="color:color-mix(in srgb,${o.l[1]} 62%,var(--ink))">${t(o.v)}</b></span>`).join('')}${I.map((k,i)=>V.every(q=>q[i]===null)?'':`<div class="col" role="img" tabindex="${n>60?-1:0}" ${cnFelt(i,n)} data-tip="${esc(near(k)+L.map((l,j)=>V[j][i]===null?'':`\n${l[0]}\t${t(V[j][i])}`).join(''))}"></div>`).join('')}${I.map((k,i)=>(n-1-i)%Math.max(1,Math.ceil(n/(smal||($('main').clientWidth||900)<620?4:7)))?'':`<s style="left:${nf2(x(i))}%">${k?fmt(dayAt(k),SH):'Today'}</s>`).join('')}</div>`;
}
const cnTegn=L=>`<div class="bsf cnt">${L.map(l=>`<span><i class="${l[3]||''}" style="background:${l[1]}"></i>${l[0]}</span>`).join('')}</div>`;
// Forspranget dag for dag. Over streken leder du.
function cnForsprang(A,B,navn){
  const n=Math.min(A.length,B.length,60),D=Array.from({length:n},(_,i)=>A.at(i-n)-B.at(i-n)),t=Math.max(1,...D.map(Math.abs)),st=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000,1e4].find(s=>t/s<=2)||myTrinn(t/2),Y=Math.ceil(t/st)*st,ev=Math.max(1,Math.ceil(n/6));
  return`<div class="cnf">${[Y,0,-Y].map(v=>`<div class="gl ${v?'':'null'}" style="bottom:${(v+Y)/Y*50}%"><em>${v?(v>0?'+':'−')+mtal(Math.abs(v)):'0'}</em></div>`).join('')}${D.map((v,i)=>{const k=n-1-i,h=Math.abs(v)/Y*50;return`<div class="col" role="img" tabindex="0" style="left:${nf2((i+.5)/n*100)}%;width:${nf2(100/n)}%" data-tip="${esc(`${near(k)}\n${Math.abs(v)<.5?'Even':v>0?'You are ahead by':`${navn} is ahead by`}\t${Math.abs(v)<.5?'':fl(Math.round(Math.abs(v)),'coin')}`)}"><i class="${v<0?'n':'o'}${k?'':' na'}" style="${v<0?'top':'bottom'}:50%;height:max(2px,${nf2(h)}%)"></i>${k%ev?'':`<s>${k?fmt(dayAt(k),SH):'Today'}</s>`}</div>`}).join('')}</div>`;
}
/* ---------- Delene av siden ---------- */
// Et spill du har skjult, nevnes ikke med navn, ikon eller bilde. Tiden og andelene teller som før. Listen lages én gang for hver tegning.
let mkSkL=null;const mkSkjult=g=>{if(mxEr(g))return false;if(!mkSkL){mkSkL=skjulteNavn();queueMicrotask(()=>mkSkL=null)}return mkSkL.has(likt(g))||mkSkL.has(likt(navnEkte(g)))},mkVis=g=>mkSkjult(g)?'Hidden game':mxEr(g)?mxVis(g):vis(g),mkIko=g=>mkSkjult(g)?`<span class="app cnfi">${ic('eye-off')}</span>`:mxEr(g)?mxIko(g):ico(g),mkName=g=>mkSkjult(g)?`<div class="n">${mkIko(g)}<b class="el">Hidden game</b></div>`:mxEr(g)?`<div class="n">${mkIko(g)}<b class="el">${esc(mxVis(g))}</b></div>`:name(g);
const cnNavn=g=>inEr(g)?inNavn(inFinn(g)):fnEr(g)?fnFinn(g)?.n||'Fund':mkVis(g),cnIko=g=>inEr(g)?`<span class="app cnfi" style="color:${inFarge(inFinn(g)||{})}">${ic('layers')}</span>`:fnEr(g)?`<span class="app cnfi" style="color:${fsFarge(g)}">${ic('layers')}</span>`:mkIko(g);
/* ---------- Det du har ---------- */
// Coins du kan bruke nå, det andelene er verdt, og summen. g er det du ville tjent på å selge alt nå. Andeler fra utbytte har ikke kostet noe. f er det Company teller med.
function cnHar(K){
  const S=new Map;for(const h of handler()){const[,g,n,p]=h;if(!n)continue;const o=S.get(g)||{n:0,k:0};if(n>0){o.n+=n;if(!utbRad(h))o.k+=n*p}else{o.k*=Math.max(0,1+n/o.n);o.n+=n}if(o.n<1e-6)S.delete(g);else S.set(g,o)}
  const L=[...S.keys()].map(g=>[eier(g)*naa(K,g),S.get(g).k]),f=fiVerdi(K),a=add(L.map(x=>x[0]));return{u:Math.max(0,ubrukt()),a,g:a-add(L.map(x=>x[1])),n:L.length,f,l:bnkGjeld(),alt:verdi(K)};
}
// Boksen i midten er resten av summen, så de to første alltid blir den tredje.
// De samme tre boksene for deg og for de andre: To spend, In shares og In all.
const cnUsolgt=o=>o.n?Math.abs(o.g)<.5?'Worth what they cost':`<span class="${fkl(o.g)}">${fmynt(o.g)}</span> if sold now`:o.tom,
  cnBokser=(o,bruk,merke,dag)=>[['coins','bl','To spend',mtal(Math.floor(o.u+1e-6)),'',bruk],['layers','li',o.f>0?'In shares and Company':'In shares',mtal(Math.max(0,Math.round(o.alt+(o.l||0))-Math.floor(o.u+1e-6))),'',cnUsolgt(o)],['trending-up','gr','In all',mtal(o.alt),o.alt<1e4&&Math.round((o.alt/COINS-1)*100)?delta(o.alt,COINS).replace('<span',`<span data-tip="Since the start with ${nf(COINS)} coins"`):'',`${merke}<span class="${fkl(dag)}">${Math.abs(dag)<.5?'0':fmynt(dag)}</span> today${o.l?`, and you owe ${mtal(o.l)}`:''}`]];
// «2 games, 1 program and 1 fund»
function cnHva(L){const D=[['game',g=>catOf(g)==='Spill'],['artist',g=>mxSlag(g)==='art'],['song',g=>mxSlag(g)==='sang'],['program',g=>!mxEr(g)&&!fnEr(g)&&!inEr(g)&&catOf(g)!=='Spill'],['fund',g=>fnEr(g)||inEr(g)]].map(([t,f])=>{const n=L.filter(f).length;return n?fl(n,t):''}).filter(Boolean);return D.length>1?`${D.slice(0,-1).join(', ')} and ${D.at(-1)}`:D[0]||''}
// Andelene i ett spill som kort i vifte. Mer er en linje til under det de er verdt.
function cnKort(K,g,n,mer=''){
  const plass=($('main').clientWidth||900)<620?6:12,ind=inEr(g),v=ind?1:Math.max(1,Math.min(Math.floor(n),plass)),skj=!ind&&!fnEr(g)&&mkSkjult(g),mus=mxEr(g),x=fnEr(g)||ind||skj||mus?null:medNavn(g);if(x)VIST.set(x.id,x);const k=x?osBilde(x):mus?`<span class="bi mxk">${mxBilde(g)}</span>`:skj?`<span class="bi uten" style="--t:var(--mut)">${ic('eye-off')}</span>`:`<span class="bi uten" style="--t:${ind?inFarge(inFinn(g)):fsFarge(g)}">${ic('layers')}</span>`;
  return`<button class="cna" data-do="${x||skj||mus?'maksje':'invelg'}" data-id="${esc(ind?g.slice(4):g)}" aria-label="${esc(cnNavn(g))}, ${krAnt(n)} worth ${nf(n*naa(K,g))} coins"><span class="cnk" style="--ant:${v}">${Array.from({length:v},(_,i)=>`<i>${k}${i===v-1&&Math.floor(n)>v&&!ind?`<em>+${nf(Math.floor(n)-v)}</em>`:''}</i>`).join('')}</span><span class="cnb"><b class="el">${n%1?inTall(n):nf(n)} ${esc(cnNavn(g))}</b><span class="m">${mtFl(n*naa(K,g))}</span>${mer}</span></button>`;
}
// Alt du eier i én tabell: én rad for hver, og øverst hvor stor del hver av dem er. Det du har solgt, ligger under, og åpnes med knappen.
// Andeler fra utbytte har ikke kostet noe, som i boksen øverst (cnHar). De er med i det du har og det du solgte, men ikke i kjøpsprisen.
// k er det andelene du har nå, kostet, og kp det du ga for hver. s er det du har solgt: {n, k, kp, inn, x: gikk det siste konkurs}.
const cnRegn=g=>{
  let n=0,kj=0,k=0;const s={n:0,kj:0,k:0,inn:0,x:false};for(const h of[...hrRad(g)].sort((a,b)=>a[0]-b[0])){const[,,a,p]=h;if(a>0){n+=a;if(!utbRad(h)){k+=a*p;kj+=a}}else if(a<0&&n>0){const d=Math.min(1,-a/n);s.n+=n*d;s.kj+=kj*d;s.k+=k*d;s.inn+=n*d*p;s.x=h[4]?.[0]==='x';n*=1-d;kj*=1-d;k*=1-d}if(n<1e-6)n=kj=k=0}
  s.x&&=!n;s.kp=s.kj?s.k/s.kj:0;return{k,kp:kj?k/kj:0,s};
};
// Hvit tekst har minst 4,5 mot fargen i stripen, så de lyse blir mørkere.
const cnMork=c=>{if(!/^#[\da-f]{6}$/i.test(c))return'#5d6470';let v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const lys=()=>v.map(x=>(x/=255)<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);while(lys()>.18)v=v.map(x=>x*.96);return`rgb(${v.map(Math.round).join()})`};
const CNFARGER=10;
function cnEide(K){
  const G=[...new Set(handler().map(h=>h[1]))],L=G.map(g=>({g,n:eier(g)})).filter(o=>o.n>0).map(o=>({...o,p:naa(K,o.g),v:o.n*naa(K,o.g),...cnRegn(o.g)})).sort((a,b)=>b.v-a.v),S=G.map(g=>({g,...cnRegn(g).s})).filter(o=>o.n>1e-6).sort((a,b)=>b.inn-b.k-a.inn+a.k);
  const sum=add(L.map(o=>o.v)),egne=L.slice(0,L.length>CNFARGER?CNFARGER-1:CNFARGER),F=ulikeFarger(egne.map(o=>o.g)).map(cnMork),rest=L.slice(egne.length),farge=i=>F[i]||'#5d6470',ant=n=>n%1?inTall(n):nf(n),pst=v=>v/sum<.005?'<1%':Math.round(v/sum*100)+'%';
  const del=(v,f,navn)=>`<i style="flex:${nf2(Math.max(.01,v/(sum||1)*1e3))};background:${f}" data-tip="${esc(`${navn}\n${pst(v)}`)}"><span>${pst(v)}</span></i>`,navn=(g,f='')=>`<td><button class="cnev" data-do="${fnEr(g)||inEr(g)?'invelg':'maksje'}" data-id="${esc(inEr(g)?g.slice(4):g)}">${f?`<i style="background:${f}"></i>`:''}${cnIko(g)}<b>${esc(cnNavn(g))}</b></button></td>`,hode=(T,t='',k='td')=>`<tr>${t?`<th scope="colgroup">${t}</th>`:'<th><span class="skjul">Name</span></th>'}${T.map(x=>x?`<th>${x}</th>`:'<th aria-hidden="true"></th>').join('')}</tr>`,tall=(t,v,x='')=>`<td data-t="${t}" ${x}>${v}</td>`,tjent=v=>`<td data-t="Gain"><b class="${fkl(v)}">${fmynt(v)}</b></td>`;
  const vis=S.length&&(cnAlle||!L.length);
  return hdr('What you own','',L.length&&fiVerdi(K)>0?`<b class="cnes">${mtFl(sum)}</b>`:'')+(L.length?`<div class="cne" role="group" aria-label="Part of what you own">${egne.map((o,i)=>del(o.v,F[i],cnNavn(o.g))).join('')}${rest.length?del(add(rest.map(o=>o.v)),farge(99),`${rest.length} others`):''}</div>`:tomSide('layers','No shares yet','Buy a game, and it lands here.',`<button class="bt bk" data-do="mvis" data-id="t">See the prices</button>`))+
    (L.length||vis?`<table class="cnet">${L.length?`<thead>${hode(['Shares','Bought at','Price now','Worth','Gain'])}</thead><tbody>${L.map((o,i)=>`<tr>${navn(o.g,farge(i))}${tall('Shares',ant(o.n))}${tall('Bought at',ett(o.kp))}${tall('Price now',ett(o.p))}${tall('Worth',`<b>${mtal(o.v)}</b>`)}${tjent(o.v-o.k)}</tr>`).join('')}</tbody>`:''}${vis?`<tbody class="cnso">${hode(['Shares','Bought at','Sold at','','Gain'],'Sold')}${S.map(o=>`<tr>${navn(o.g)}${tall('Shares',ant(o.n))}${tall('Bought at',ett(o.kp))}${tall('Sold at',o.x?'Bankrupt':ett(o.inn/o.n))}<td></td>${tjent(o.inn-o.k)}</tr>`).join('')}</tbody>`:''}</table>`:'')+
    (S.length&&L.length?`<button class="lnk cnal" data-do="cnalle" aria-expanded="${cnAlle}">${cnAlle?'Hide what you sold':`Show what you sold, ${S.length}`}</button>`:'');
}
let cnAlle=false;
const cnRegel=mot=>CNMOT[mot][3];
// Hvorfor den som leder, leder: på dette spillet har den fått a, og den andre b. Står en av dem på null, har den ikke hatt spillet, og da nevnes bare den andre.
const cnHvorfor=(n,d,a,b,maya)=>{const[L,T]=maya?['MAYA','You have']:['you','MAYA has'],m=v=>fl(Math.round(Math.abs(v)),'coin');return Math.abs(a)<.5&&b<0?`${T} lost ${m(b)} on ${esc(n)}.`:Math.abs(b)<.5&&a>0?`${esc(n)} has given ${L} ${m(a)}.`:`${esc(n)} has given ${L} ${m(d)} more than ${maya?'you':'MAYA'}.`};
function cnKamp(K,m,M,V){
  const du=V.at(-1),ma=M.V.at(-1),a=-until(key(m.t)),fra=+dayAt(a),nå=Date.now(),pr=g=>naa(K,g),gev=(g,min)=>{const T=min?handler().filter(h=>h[1]===g&&h[0]>=m.t).map(h=>[h[2],h[3]]):M.N.filter(x=>x.g===g).map(x=>[x.n,x.p]),e0=min?eier(g,m.t):0;return(min?eier(g):M.E.get(g)||0)*pr(g)-e0*(K.get(g)?.at(-1-a)??10)-add(T.map(([n,p])=>n*p))};
  const G=[...new Set([...handler().map(h=>h[1]),...M.N.map(x=>x.g)])],E=G.filter(g=>eier(g)>0||M.E.get(g)>0).sort((x,y)=>Math.max(eier(y),M.E.get(y)||0)*pr(y)-Math.max(eier(x),M.E.get(x)||0)*pr(x)).slice(0,6),s=ma>du?1:-1,W=G.map(g=>({g,d:s*(gev(g,false)-gev(g,true))})).sort((x,y)=>y.d-x.d)[0],leder=Math.abs(ma-du)<.5?'':s>0?'MAYA':'You',sist=M.N.at(-1),igjen=until(m.slutt);
  const hvorfor=!leder?'You have the same number of coins.':W&&W.d>=1?cnHvorfor(cnNavn(W.g),W.d,gev(W.g,s<0),gev(W.g,s>0),s>0):`${s>0?'MAYA has':'You have'} lost less.`;
  return hdr('You against MAYA',`${igjen>0?`${fl(igjen,'day')} left. Richest on ${fmt(from(m.slutt),{day:'numeric',month:'long'})} wins`:'Ends tonight. The richest wins'}`)+
    `<div class="cnv"><div><span class="m">You</span><b>${nf(du)}</b></div><span class="m">against</span><div><span class="m">MAYA</span><b>${nf(ma)}</b></div></div><div class="now cnr">${ic(CNMOT[m.mot][1])}<div><b>${CNMOT[m.mot][0]}</b><span class="m">${cnRegel(m.mot)}</span></div></div>`+
    `<table class="cnd"><thead><tr><th>Shares</th><th>You</th><th>MAYA</th></tr></thead><tbody>${E.map(g=>`<tr><td>${fnEr(g)?`<span class="vg1">${cnIko(g)}<b class="el">${esc(cnNavn(g))}</b></span>`:mkName(g)}</td><td>${eier(g)?inTall(eier(g)).replace(/\.0+$/,''):'–'}</td><td>${M.E.get(g)||'–'}</td></tr>`).join('')}<tr><td class="m">To spend</td><td>${nf(Math.max(0,ubrukt()))}</td><td>${nf(Math.max(0,M.c))}</td></tr></tbody></table>`+
    `<p class="cnh"><b>${leder?`Why ${leder==='You'?'you lead':'MAYA leads'}`:'Even'}</b><span class="m">${hvorfor}${sist?` MAYA last ${sist.n>0?'bought':'sold'} ${fl(Math.abs(sist.n),'share')} of ${esc(mkVis(sist.g))} ${(d=>d===0?'today':d===1?'yesterday':'on '+near(d))(-until(key(sist.t)))}.`:' MAYA hasn’t bought anything yet.'}</span></p><button class="bt" data-do="cnslutt">End the match</button>`;
}
function cnMotDel(K,V,B,M,niv){
  const F=CNIVA[niv][2],m=store.maya,L=[['You',F,V],['The whole market','var(--mut)',B,'st'],...(M?[['MAYA','var(--ink)',M.V,'cnmv']]:[])],mot=cnMot==='m'&&M?M.V:B,navn=cnMot==='m'&&M?'MAYA':'The market',d=V.at(-1)-mot.at(-1);
  const H=(store.mayahist||[]).slice(-4).reverse(),kurve=`${hdr('Your coins',cnDager()>1?`Since ${near(V.length-1)==='Yesterday'?'yesterday':near(V.length-1)}`:'You started today',`<b class="pris">${mtal(V.at(-1))}</b>`)}${cnTegn(L)}${cnLinjer(L)}`,led=`${hdr('Your lead',Math.abs(d)<.5?'Even right now':d>0?`You are ${fl(Math.round(d),'coin')} ahead of ${navn==='MAYA'?navn:'the market'}`:`${navn} is ${fl(Math.round(-d),'coin')} ahead`,M?`<div class="ss" role="group" aria-label="Compare with">${[['b','The market'],['m','MAYA']].map(([k,t])=>`<button data-do="cnmot" data-id="${k}" aria-pressed="${k===cnMot}">${t}</button>`).join('')}</div>`:'')}${cnForsprang(V,mot,navn)}`,før=H.length?`<h3 class="cnhh">Matches before</h3>${H.map(h=>`<div class="tr"><span>${h.du===h.ma?'Even':h.du>h.ma?'You won':'MAYA won'} <span class="m">${CNMOT[h.mot][0]}, ${pspenn(h.fra,h.til)}</span></span><b>${nf(h.du)} to ${nf(h.ma)}</b></div>`).join('')}`:'';
  return`<div class="r cnr2">${m&&M?`<section>${kurve+led}</section><section>${cnKamp(K,m,M,V)}</section>`:`<section>${kurve}</section><section>${led+før}</section>`}</div>`;
}
function cnNivaer(K,niv){
  const t=cnTopp(K),n=CNIVA[niv+1],del=n?Math.min(1,Math.max(0,(t-CNIVA[niv][1])/(n[1]-CNIVA[niv][1]))):1,rad=r=>`<div class="cnl"><div class="cnl0"><u style="width:${nf2(Math.max(0,Math.min(4,niv+del-r))/4*100)}%;background:${CNIVA[niv][2]}"></u></div>${CNIVA.slice(r,r+4).map(([navn,v],q)=>(i=>`<div class="${i<=niv?'tatt':''}">${oyMerke(i,i<=niv?'':'igjen')}<b>${navn}</b><span>${mtal(v)} coins</span>${i===niv?'<span class="m">You are here</span>':''}</div>`)(r+q)).join('')}</div>`;
  return`<section>${hdr('Levels',n?`${mtFl(Math.ceil(n[1]-t-1e-6))} more to ${n[0]}`:'You are at the top',cnMerke(niv))}${rad(0)}${rad(4)}<div class="now">${ic('trophy')}<div><b>The most you have had is ${mtFl(t)}</b></div></div></section>`;
}
function coinside(K,niv){
  const n=cnDager(),først=n===1?[COINS]:[],V=[...først,...verdiRekke(K,n)],m=store.maya,M=m?cnMaya(K,m):null;
  return{topp:`<section class="lgv"><div class="ss" role="group" aria-label="Your coins">${Object.entries(CNDEL).map(([k,t])=>`<button data-do="cndel" data-id="${k}" aria-pressed="${k===cnDel}">${t}</button>`).join('')}</div></section>`,V,B:[...først,...cnBors(K,n)],M,
    html(){return cnDel==='s'?`<section class="cnei">${cnEide(K)}</section>`:cnDel==='j'?loSide(K):cnDel==='u'?utbSide(K):cnDel==='l'?cnNivaer(K,niv):cnMotDel(K,V,this.B,M,niv)}};
}
const CNDO={cndel:k=>{cnDel=k;bsHusk('coinsdel',k);draw()},cnalle:()=>{cnAlle=!cnAlle;draw()},cnmot:k=>{cnMot=k;draw()},
  cnslutt:()=>{const m=store.maya;if(!m)return;delete store.maya;if(loaded)save();draw();undone=tilFør({maya:m});say('Match ended. It doesn’t count.',true)}};
const cnAapne=d=>{fane='market';mvis='c';cnDel=d;if(page==='challenges')draw();else location.hash='challenges'};
/* Kjøper eller selger du, ruller sifrene i To spend til det nye tallet: på knappen øverst og på Your coins. */
// Bare når det var du som gjorde det. Kursen går av seg selv hele dagen, og da byttes tallene stille. De andre boksene på Your coins følger To spend, for de rører seg ellers med kursen.
const cnKnapp=()=>{const e=document.querySelector('#main .gmsv');return e&&{e,b:e.querySelector('b'),w:e.getBoundingClientRect().width}},cnEgen=()=>page==='challenges'&&fane==='market'&&mvis==='c',
  cnFor=()=>{const k=cnKnapp();return k&&{t:k.b.textContent,w:k.w}};
// Svarer om boksene på Your coins skal rulle.
function cnRull(f){
  const k=f&&glFersk()&&cnKnapp();if(!k)return false;const w=k.w,bredde=()=>Math.abs(w-f.w)>=.5&&glSpill(k.e,[{width:f.w+'px',boxSizing:'border-box'},{width:w+'px',boxSizing:'border-box'}],{duration:420});
  // Tegnes siden på nytt mens bredden glir, fortsetter den derfra.
  if(k.b.textContent===f.t){bredde();return false}
  // Blir tallet kortere eller lengre, glir bredden på knappen like lenge som sifrene ruller, så den ikke hopper.
  if(glRull(k.b,f.t,k.b.textContent))bredde();return true;
}
