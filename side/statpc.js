/* All stats: områdene The PC og MAYA. Eies av Team Klipp. Bare regning, rammen i allstat.js tegner. Settes inn foran start.js av build.py.
   Formatet for grupper og rader står i samordning/stats-bygging.md. Det som ikke er målt, gir null, og da vises ikke raden.
   Reglene er de samme som på siden for emnet: pcSpenn for når du satte deg og ga deg, store.pc med ti minutters pause, samling for kortene, veVei for World. */
const spIDag=()=>key(Date.now()),spStart=()=>mandag(Date.now()),spMnd=k=>k.slice(0,7),spKm=m=>m>=1e3?`${nf(m/1e3,1)} km`:`${nf(m)} m`,spEn=v=>nf(v,1);
// D er alltid [[dato, tall, spill], …] med den eldste først, bare for dager der tallet er målt.
const spSum=D=>add(D.map(x=>x[1])),spSnitt=D=>D.length?spSum(D)/D.length:null,spUka=D=>{const m=spStart();return D.filter(x=>x[0]>=m)};
const spBest=(D,min)=>{let b=null;for(const x of D)if(!b||(min?x[1]<=b[1]:x[1]>=b[1]))b=x;return b};
// Måned for måned fra den første målte dagen. regn får dagene i måneden, og en måned uten målte dager er null, ikke 0.
function spMaaneder(D,regn,tom=null){
  if(!D.length)return[];const M=new Map,til=spMnd(spIDag());for(const x of D){const m=spMnd(x[0]);M.has(m)?M.get(m).push(x):M.set(m,[x])}
  const ut=[];for(let m=spMnd(D[0][0]);m<=til;m=mndFlytt(m,1)){const r=M.has(m)?regn(M.get(m)):tom;ut.push(Array.isArray(r)?[m,...r]:[m,r])}return ut;
}
const spRad=(id,navn,f,v,D,x={})=>({id,navn,f,v:v??null,siden:D[0]?.[0],...x});
// Et tall som vokser. teller: null i en uke eller måned er målt, for eksempel ingen nye skjermbilder.
function spTall(id,navn,f,D,x={}){const{teller,...r}=x,U=spUka(D);return spRad(id,navn,f,D.length?spSum(D):null,D,{uke:U.length||teller?spSum(U):undefined,pluss:true,mnd:()=>spMaaneder(D,spSum,teller?0:null),...r})}
// En rekord, med dagen den ble satt. Er to dager like, gjelder den siste, som ellers i MAYA.
function spRekord(id,navn,f,D,x={}){const min=x.best==='min',b=spBest(D,min),u=spBest(spUka(D),min),n=q=>({k:q[0],...(q[2]?{n:q[2]}:{})});return spRad(id,navn,f,b?.[1],D,{uke:u?.[1],naar:b&&n(b),mnd:()=>spMaaneder(D,L=>{const q=spBest(L,min);return[q[1],n(q)]}),...x})}
// Andelen i helgen står tom til det er lørdag, ellers sier uka 0% før helgen har vært.
const spAv=(id,navn,f,D,regn,x={})=>{const U=spUka(D);return spRad(id,navn,f,D.length?regn(D):null,D,{uke:U.length&&(regn!==spHelg||spUkedag(key(Date.now()))>4)?regn(U)??undefined:undefined,mnd:()=>spMaaneder(D,regn),...x})};
/* ---------- Dagene ---------- */
// Alle dagene til og med i dag, i rekkefølge, med minuttene ved PC-en. I dag er det samme tallet som på PC time, så det teller videre.
function spDager(){
  const i=spIDag(),T=new Map,vises=n=>{let v=T.get(n);if(v===undefined)T.set(n,v=catOf(n)!==HIDE);return v},ut=[];
  for(const k of Object.keys(store.days).sort()){if(k>i||!pzErDag(k))continue;const d=store.days[k];let m=0;for(const n in d.a)if(d.a[n]>0&&vises(n))m+=d.a[n];if(k===i)m=Math.max(m,iDag(''));ut.push({k,d,m})}
  return ut;
}
const spUkedag=k=>(from(k).getDay()+6)%7,spHelg=D=>{const s=spSum(D);return s>0?spSum(D.filter(x=>spUkedag(x[0])>4))/s*100:null};
/* ---------- The PC ---------- */
// Bitene PC-en var i bruk. Før store.pcti måtte pausen være en halvtime for å dele dem, så de dagene er ikke med.
function spBiter(){
  if(!store.pcti)return[];const fra=+from(pluss(store.pcti,1)),K=[];
  for(const[a,b]of(store.pc||[]).filter(x=>Array.isArray(x)&&x[1]>=x[0]&&x[0]>=fra&&x[0]<=Date.now()).sort((x,y)=>x[0]-y[0])){const s=K.at(-1);if(s&&a-s[1]<GAP)s[1]=Math.max(s[1],b);else K.push([a,b])}return K;
}
function spTid(B){
  const D=B.filter(x=>x.m>=1).map(x=>[x.k,x.m]),H=D.filter(x=>x[0]<spIDag());
  return{id:'time',navn:'Time',rader:[spTall('timer','Hours at the PC','tid',D,{sok:'total time used'}),spTall('dager','Days at the PC','tall',D.map(x=>[x[0],1])),
    spAv('snitt','Average day','tid',H,spSnitt),spRekord('mest','Busiest day','tid',D,{sok:'most longest day record'}),spRekord('minst','Quietest day','tid',H,{best:'min',sok:'least shortest day'}),spAv('helg','On weekends','pst',D,spHelg)]};
}
// Dager på rad ved PC-en. Som ellers i MAYA bryter en dag på pause ikke rekka, og teller ikke. Det gjør heller ikke i dag før dagen er over.
function spRekke(B){
  const D=B.filter(x=>x.m>=1),i=spIDag(),ut=[];let r=0,sist='';for(const{k}of D){let q=sist&&pluss(sist,1);while(q&&q<k&&pausedag(-until(q)))q=pluss(q,1);r=q===k?r+1:1;sist=k;ut.push([k,r])}
  let slutt=ut.at(-1)?.[0];if(slutt){slutt=pluss(slutt,1);while(slutt<i&&pausedag(-until(slutt)))slutt=pluss(slutt,1)}
  const b=spBest(ut),gaar=b&&b[0]===ut.at(-1)[0]&&slutt>=i;return spRekord('rekke','Days in a row','tall',ut,{uke:undefined,naar:b&&!gaar?{k:b[0],slutt:true}:b?.[1]>1?{tekst:'Still going'}:undefined,sok:'streak record'});
}
function spVaner(B){
  const S=[],E=[],nå=Date.now();for(const{k}of B){const s=pcSpenn(-until(k));if(!s||s[1]-s[0]>=864e5)continue;S.push([k,pdKlokke(-until(k),s[0])*60]);if(nå-s[1]>=GAP)E.push([k,pdKlokke(-until(k),s[1])*60])}
  const kl=m=>pdKl(m/60),en=(L,ok)=>L.map(x=>[x[0],ok(x[1])?1:0]),U=UKED.map(()=>0),T=Array(24).fill(0),uU=UKED.map(()=>0),uT=Array(24).fill(0),man=spStart(),D=B.filter(x=>x.m>=1);
  for(const{k,m}of D){const h=hver(-until(k)),j=spUkedag(k);U[j]+=m;h.forEach((v,i)=>T[i]+=v);if(k>=man){uU[j]+=m;h.forEach((v,i)=>uT[i]+=v)}}
  const topp=(L,navn)=>{const m=Math.max(...L);return m>=1?navn(L.indexOf(m)):null},time=i=>`${p2(i)}:00`,nok=D.length>=7;
  return{id:'habits',navn:'Habits',rader:[spRekke(B),spRad('ukedag','Favourite day','tall',nok?topp(U,i=>UKED[i]):null,D.map(x=>[x.k]),{uke:topp(uU,i=>UKED[i])??undefined,sok:'busiest weekday'}),spRad('time','Favourite hour','tall',nok?topp(T,time):null,D.map(x=>[x.k]),{uke:topp(uT,time)??undefined,sok:'busiest hour clock'}),
    spRekord('tidligst','Earliest start',kl,S,{best:'min',sok:'first morning'}),spRekord('senest','Latest finish',kl,E,{sok:'last night'}),spTall('natt','Nights past 02:00','tall',en(E,m=>m>=1560),{sok:'late'}),spTall('morgen','Mornings before 07:00','tall',en(S,m=>m<420),{sok:'early'})]};
}
// En pause er ti minutter eller mer. Er den på tre timer, var kvelden over, som i pcSpenn.
function spPauser(){
  const K=spBiter(),dag=kveldDag,L=K.map(([a,b])=>[dag(a),(b-a)/6e4]).filter(x=>x[1]>=1),P=[];for(let i=1;i<K.length;i++){const m=K[i][0]-K[i-1][1];if(m>=GAP&&m<108e5)P.push([dag(K[i-1][1]),m/6e4])}
  const M=new Map(L.map(x=>[x[0],0]));for(const[k]of P)M.set(k,(M.get(k)||0)+1);const A=[...M].sort((a,b)=>a[0]<b[0]?-1:1);
  return{id:'breaks',navn:'Breaks',rader:[spRekord('strekk','Longest without a break','tid',L,{sok:'stretch pause'}),spTall('pauser','Breaks taken','tall',A,{sok:'pause',tips:'Away for ten minutes or more'}),spAv('pause','Average break','tid',P,spSnitt,{siden:A[0]?.[0],sok:'pause'})]};
}
function spProgrammer(B){
  const sett=new Map,NY=[],BR=[],O=[],P=new Map,skj=nSkjult(),man=spStart(),uke=new Set,pU=new Map,mndO=new Map,MT=new Map,spill=new Map,erSpill=n=>{let v=spill.get(n);if(v===undefined)spill.set(n,v=catOf(n)==='Spill');return v},vises=new Map,ok=n=>{let v=vises.get(n);if(v===undefined)vises.set(n,v=catOf(n)!==HIDE);return v};let først='';
  for(const{k,d}of B){let ny=0,har=false;for(const n in d.a)if(d.a[n]>0&&ok(n)&&!skj(n)&&!erSpill(n))MT.set(n,(MT.get(n)||0)+d.a[n]);for(const n in d.a)if(d.a[n]>=1&&ok(n)){har=true;if(!sett.has(n)){sett.set(n,k);if(først&&k>først)ny++}if(k>=man)uke.add(n)}if(har){først||=k;BR.push([k,0]);NY.push([k,ny])}
    if(!d.o)continue;let s=0;const M=mndO.get(spMnd(k))||mndO.set(spMnd(k),new Map).get(spMnd(k));for(const n in d.o)if(ok(n)){const v=add(Object.values(d.o[n]));s+=v;if(skj(n))continue;P.set(n,(P.get(n)||0)+v);M.set(n,(M.get(n)||0)+v);if(k>=man)pU.set(n,(pU.get(n)||0)+v)}O.push([k,s])}
  const flest=rank(P)[0],flestU=rank(pU)[0],ulike=()=>spMaaneder(BR,L=>{const S=new Set;for(const[k]of L){const a=store.days[k].a;for(const n in a)if(a[n]>=1&&ok(n))S.add(n)}return S.size});
  return{id:'programs',navn:'Programs',rader:[spRad('ulike','Programs used','tall',sett.size||null,BR,{uke:uke.size,mnd:ulike,sok:'apps different'}),spTall('nye','New programs','tall',NY.slice(1),{siden:BR[0]?.[0],sok:'apps first'}),spTall('aapnet','Programs opened','tall',O,{sok:'times opened apps'}),
    ...kryLengst(B),...spInstallert(),spRad('oftest','Most opened program','tall',flest?.[1]>0?vis(flest[0]):null,O,{uke:flestU?.[1]>0?vis(flestU[0]):undefined,mnd:()=>spMaaneder(O,L=>{const q=rank(mndO.get(spMnd(L[0][0])))[0];return q?[q[1],{n:q[0]}]:null}),sok:'times opened apps'})],soyler:rank(MT).filter(x=>x[1]>=1).map(([n,v])=>({n,v,f:'tid',gaa:progAdr(n).slice(1)}))};
}
/* ---------- Windows, nettet, mikrofonen og kameraet ---------- */
// Dagene Windows fortalte om seg selv (days[dato].px). En slik dag uten omstart eller nedlasting er målt til 0. Programbyttene (px.b) sees hvert femte sekund, blir for få og er ikke med.
const spMaalt=B=>B.filter(x=>x.d.px||x.d.mic||x.d.cam);
function spWindows(B){
  const D=B.filter(x=>x.d.px),av=(k,g=1)=>D.filter(x=>x.d.px[k]>0).map(x=>[x.k,x.d.px[k]*g]),skj=nSkjult(),R=D.filter(x=>x.d.px.r&&catOf(x.d.px.r[0])!==HIDE&&!skj(x.d.px.r[0])).map(x=>[x.k,x.d.px.r[1]/1024,x.d.px.r[0]]);
  // Mens Windows teller timene siden omstart, vet MAYA også om den ble startet på nytt.
  const O=D.some(x=>x.d.px.u>0||x.d.px.o>0)?D.map(x=>[x.k,x.d.px.o||0]):[],T=av('t');
  return{id:'windows',navn:'Windows',rader:[spTall('omstart','Restarts','tall',O,{sok:'reboot',tips:'Shutting down doesn’t always count as a restart in Windows'}),spRekord('oppe','Longest without a restart',v=>v<48*60?dur(v):fl(Math.floor(v/1440),'day'),av('u',60),{sok:'uptime reboot'}),spRekord('vinduer','Most programs open at once','tall',av('w'),{sok:'windows apps'}),
    spRekord('pccpu','Processor peak','pst',av('c'),{sok:'cpu highest'}),spRekord('pcgpu','Graphics card peak','pst',av('g'),{sok:'gpu highest'}),spTall('gpufull','Graphics card above 90%','tid',T.length?D.map(x=>[x.k,x.d.px.t||0]):[],{sok:'gpu'}),spRekord('pcminne','Memory peak','pst',av('m'),{sok:'ram highest'}),spRekord('mestminne','Most memory in one program','gb',R,{sok:'ram apps'})]};
}
function spNett(B){
  const D=B.filter(x=>x.d.px),av=k=>D.some(x=>x.d.px[k]>0)?D.map(x=>[x.k,(x.d.px[k]||0)/1024]):[],ned=av('d'),opp=av('s'),f=v=>v<1?`${nf(v*1024)} MB`:alsT(v,'gb');
  return{id:'internet',navn:'Internet',rader:[spTall('ned','Downloaded',f,ned,{sok:'internet network gb'}),spRekord('neddag','Most downloaded in one day',f,ned,{sok:'internet network gb'}),spTall('opp','Uploaded',f,opp,{sok:'internet network gb'}),spRekord('oppdag','Most uploaded in one day',f,opp,{sok:'internet network gb'})]};
}
// To programmer kan bruke mikrofonen samtidig, så minuttene legges aldri sammen på tvers av dem.
function spLytter(B,felt,id,navn){
  const D=spMaalt(B),S=new Map,skj=nSkjult(),E=[];for(const{k,d}of D){let b=null;for(const n in d[felt]||{}){const m=d[felt][n];if(!(m>0)||catOf(n)===HIDE||skj(n))continue;S.set(n,(S.get(n)||0)+m);if(!b||m>b[1])b=[k,m,n]}if(b)E.push(b)}
  return{id,navn,rader:[...rank(S).filter(x=>x[1]>=1).slice(0,5).map(([n])=>spTall(felt+':'+n,`${navn} in ${vis(n)}`,'tid',D.map(x=>[x.k,has(x.d[felt]||{},n)?x.d[felt][n]:0]),{sok:felt==='mic'?'mic voice talking':'webcam video'})),...(add(E.map(x=>x[1]))>=1?[spRekord(felt+'dag',`Longest ${navn.toLowerCase()} day`,'tid',E,{sok:navn})]:[])]};
}
function spInstallert(){
  const i=spIDag(),L=(store.installert||[]).filter(r=>catOf(r[0])!==HIDE),A=L.filter(r=>r[1]&&r[1]<=i).map(r=>[r[1],1]),F=L.filter(r=>r[2]&&r[2]<=i).map(r=>[r[2],1]),s=L=>L.sort((a,b)=>a[0]<b[0]?-1:1);
  return[spTall('installert','Programs installed','tall',s(A),{teller:true,sok:'apps new'}),spTall('fjernet','Programs removed','tall',s(F),{teller:true,sok:'apps uninstalled'})];
}
function spTrykk(B){
  const C=[],G=[],S=new Map,skj=nSkjult();for(const{k,d}of B)for(const n in d.l||{}){const l=d.l[n];if(catOf(n)!=='Spill'||skj(n)||!(l?.[0]>0))continue;C.push([k,l[5],n]);if(l[2]>0){G.push([k,l[6],n]);const s=S.get(n)||[0,0];S.set(n,[s[0]+l[2],s[1]+l[3]])}}
  const tung=rank([...S].filter(x=>x[1][0]>=60).map(([n,s])=>[n,s[1]/s[0]]))[0];
  return{id:'load',navn:'In games',rader:[spRekord('cpu','Highest processor use','pst',C,{sok:'cpu'}),spRekord('gpu','Highest graphics card use','pst',G,{sok:'gpu'}),spRad('tyngst','Heaviest game','tall',tung?vis(tung[0]):null,G,{sok:'gpu graphics card',tips:tung?`${Math.round(tung[1])}% of the graphics card on average`:undefined})]};
}
function spMus(B){
  const D=B.filter(x=>x.d.mus>0).map(x=>[x.k,x.d.mus]),T=new Map(B.map(x=>[x.k,x.m])),tim=L=>{const t=add(L.map(x=>T.get(x[0])||0))/60;return t>=1?spSum(L)/t:null},mar=spSum(D)/42195;
  return{id:'mouse',navn:'Mouse',rader:[spTall('mus','Distance',spKm,D,{sok:'mouse metres km moved'}),spRekord('musdag','Furthest in one day',spKm,D,{sok:'mouse metres km'}),spAv('mustime','Per hour at the PC',spKm,D,tim,{sok:'mouse metres'}),spRad('maraton','Marathons',spEn,mar>=1?mar:null,D,{sok:'mouse km'})]};
}
function spLager(){
  const i=spIDag(),L=Object.entries(store.ledig||{}).filter(([k])=>pzErDag(k)&&k<=i).sort((a,b)=>a[0]<b[0]?-1:1),rader=[],skj=nSkjult();
  for(const d of Object.keys(L.at(-1)?.[1]||{}).sort()){const D=L.filter(x=>Number.isFinite(x[1][d])).map(x=>[x[0],x[1][d]]);rader.push(spRad('ledig'+d[0],`Free on ${d}`,'gb',D.at(-1)[1],D,{mnd:()=>spMaaneder(D,Q=>Q.at(-1)[1]),sok:'disk drive space'}),spRekord('lavest'+d[0],`Lowest on ${d}`,'gb',D,{best:'min',sok:'disk drive space least free'}))}
  // Størrelsen på spillene, bare når den endrer seg. Navnet i butikken kan være et annet enn det i MAYA.
  const N=new Map;for(const x of bibliotek())for(const e of x.k||[])N.set(e.b+':'+e.id,x.n);
  const V=Object.entries(store.vekst||{}).map(([id,r])=>({n:N.get(id)||r[0],P:r.slice(1).filter(p=>p[0]<=i)})).filter(x=>x.P.length&&!skj(x.n)),naa=V.filter(x=>x.P.at(-1)[1]>0),alle=V.flatMap(x=>x.P.map(p=>[p[0]])).sort((a,b)=>a[0]<b[0]?-1:1);
  const paa=(P,k)=>P.findLast(p=>p[0]<=k)?.[1]||0,okt=P=>add(P.map((p,j)=>j&&P[j-1][1]>0&&p[1]>P[j-1][1]?p[1]-P[j-1][1]:0)),st=[...naa].sort((a,b)=>b.P.at(-1)[1]-a.P.at(-1)[1])[0],gr=naa.map(x=>[x,okt(x.P)]).sort((a,b)=>b[1]-a[1])[0],hvem=n=>({n,tekst:vis(n)});
  if(V.length)rader.push(spRad('spillgb','Games installed','gb',spSum(naa.map(x=>[0,x.P.at(-1)[1]])),alle,{mnd:()=>spMaaneder(alle,()=>0,0).map(([m])=>[m,add(V.map(x=>paa(x.P,m+'-31')))]),sok:'size disk'}));
  if(st)rader.push(spRad('storst','Biggest game','gb',st.P.at(-1)[1],alle,{naar:hvem(st.n),sok:'size disk'}));if(gr?.[1]>=.1)rader.push(spRad('vokst','Grown the most','gb',gr[1],alle,{naar:hvem(gr[0].n),sok:'game size updates disk'}));
  return{id:'storage',navn:'Storage',rader};
}
// Det som leses fra disken, er her et øyeblikk etter at siden er åpnet. Da regnes tallene på nytt.
const spNytt=()=>{if(page==='stats'){alsM.t=0;soft()}};
function spBilder(){
  if(own&&!SB&&!sbHenter)hentSkjerm()?.then(()=>SB?.length&&spNytt());const L=sbListe().L.filter(x=>x.t<=Date.now()).map(x=>[key(x.t),x.n]).reverse(),M=new Map,S=new Map,U=new Map,man=spStart(),spill=new Set(gameSess().map(s=>navnEkte(s.n)));
  for(const[k,n]of L){M.set(k,(M.get(k)||0)+1);if(!spill.has(n))continue;S.set(n,(S.get(n)||0)+1);if(k>=man)U.set(n,(U.get(n)||0)+1)}const D=[...M],b=rank(S)[0];
  return{id:'screenshots',navn:'Screenshots',rader:[spTall('bilder','Screenshots taken','tall',D,{teller:true}),spRekord('bilddag','Most in one day','tall',D),spRad('bildspill','Most from one game','tall',b?.[1],D,{naar:b&&{n:b[0],tekst:vis(b[0])},uke:rank(U)[0]?.[1]})]};
}
/* ---------- MAYA ---------- */
// Dagen hvert kort fikk rammene sine, i én runde over dagene. Timene fra før MAYA teller, men rammene de ga, har ingen dato. Samme regel som kvLop.
function spRammer(){
  const S=new Map,R=[],i=spIDag(),C=new Map,spill=n=>{let c=C.get(n);if(c===undefined)C.set(n,c=catOf(n)==='Spill');return c},trinn=[...RANG].reverse(),nr=m=>trinn.filter(r=>Math.round(m)>=r[1]*60).length;for(const n in store.foer||{})if(spill(n)){const m=foer(n),t=nr(m);S.set(n,[m,t]);for(let j=0;j<t;j++)R.push([null,j,n])}
  for(const k of datoRekke()){if(k>i)continue;const a=store.days[k].a;for(const n in a){if(!(a[n]>0)||!spill(n))continue;const x=S.get(n)||S.set(n,[0,0]).get(n);x[0]+=a[n];while(x[1]<trinn.length&&Math.round(x[0])>=trinn[x[1]][1]*60)R.push([k,x[1]++,n])}}
  return{R,trinn};
}
function spKort(){
  const{R,trinn}=spRammer(),A=datoRekke().filter(k=>k<=spIDag()),skj=nSkjult(),tell=(id,navn,L,x)=>{const D=[[A[0],0],...L.filter(r=>r[0]).map(r=>[r[0],1])];return{...spTall(id,navn,'tall',D,{teller:true,...x}),v:L.length}};if(!A.length||!R.length)return{id:'cards',navn:'Cards',rader:[]};
  const gull=trinn.findIndex(r=>r[0]==='Gold'),h=Math.max(...R.map(r=>r[1])),T=R.filter(r=>r[1]===h),t=T.at(-1),G=R.filter(r=>r[1]===gull);
  return{id:'cards',navn:'Cards',rader:[tell('kort','Cards',R.filter(r=>r[1]===0)),tell('rammer','Frames earned',R),...(G.length?[tell('gull','Gold or better',G,{sok:'cards frames'})]:[]),spRad('hoyest','Highest frame','tall',trinn[h][0],[[A[0]]],{naar:t[0]&&!skj(t[2])?{k:t[0],n:t[2]}:t[0]?{k:t[0]}:undefined,sok:'cards'})]};
}
function spMarked(){
  const H=handler().filter(h=>h[0]<=Date.now()),n=store.mynt?.d;if(!H.length&&(!n||age()<0))return{id:'market',navn:'Game Market',rader:[]};
  const K=kurser(),i=spIDag(),først=[H.length?key(H[0][0]):'',n?pluss(n,1):''].filter(k=>k&&k<=i).sort()[0]||i,F=[[først]],handel=H.filter(h=>!utbRad(h)).map(h=>[key(h[0]),1]),utb=H.filter(utbRad).map(h=>[key(h[0]),h[5]??h[3]]);
  const spilt=[];for(const k of n?datoRekke():[])if(k>n&&k<=i)spilt.push([k,myDagen(k)]);
  return{id:'market',navn:'Game Market',rader:[spRad('coins','Coins','coins',verdi(K),F,{mnd:()=>{const d=-until(først)+1,V=verdiRekke(K,d);return spMaaneder(V.map((v,j)=>[key(dayAt(d-1-j)),v]),L=>L.at(-1)[1])},sok:'worth value shares'}),spRad('cntopp','Most coins','coins',cnTopp(K),F,{sok:'record'}),
    spRad('niva','Level','tall',CNIVA[cnNiva(K)][0],F),spTall('spilt','Coins from playing','coins',spilt,{sok:'earned'}),spTall('utbytte','Dividends','coins',utb,{teller:true}),spTall('handler','Trades','tall',handel,{teller:true,sok:'bought sold shares'})]};
}
function spArcade(){
  const B=(store.boss?.hist||[]).map(x=>[Number.isFinite(x.slag?.[1])?key(x.slag[1]):x.u,1,x]),fra=B[0]?.[2].u,V=veVei().V,E=V.map((x,j)=>[x.k,(x.m-(V[j-1]?.m||0))/10]).filter(x=>x[1]>0),t=verdenTall(veHent()),U=(!demo&&store.league?.hist||[]).filter(h=>h.m),M=new Map,skj=nSkjult();
  for(const h of U)if(!skj(h.m))M.set(h.m,(M.get(h.m)||0)+1);const b=rank(M)[0],s=b&&U.findLast(h=>h.m===b[0]).u,Bd=B.map(x=>[x[0],1]),sj=B.filter(x=>x[2].sjelden).map(x=>[x[0],1]),L=U.map(h=>[h.u,1]);
  return{id:'arcade',navn:'Arcade',rader:[{...spTall('boss','Bosses beaten','tall',Bd,{teller:true}),siden:fra,naar:B.length?{k:B.at(-1)[0]}:undefined},{...spTall('sjelden','Rare bosses','tall',sj,{teller:true}),siden:fra},
    {...spTall('verden','Travelled in World',v=>`${nf(Math.floor(v))} km`,E),...(t?{v:t.m?t.r.km:null}:{})},spRad('steder','Places in World','tall',t&&t.m?verdenPass(veHent(),t).length:null,E,{sok:'countries passport stamps'}),spTall('liga','Weeks in League','tall',L,{uke:undefined}),spRad('mester','Most weeks won in League','tall',b?.[1],L,{naar:b&&{k:s,n:b[0]},sok:'champion'})]};
}
function spKlipp(){
  const uten=!OQL;oqLes()?.then(()=>uten&&OQL&&spNytt());const A=(OQL||[]).filter(oqSkjult()).filter(x=>x.s<=Date.now()).sort((a,b)=>a.s-b.s),D=(f,v)=>A.filter(f).map(x=>[key(x.s),v(x)]),ett=()=>1,alle=()=>true;
  return{id:'clips',navn:'Clips',rader:[spTall('klipp','Clips','tall',D(x=>x.type==='klipp',ett),{teller:true}),spTall('okter','Whole sessions','tall',D(x=>x.type==='okt',ett),{teller:true,sok:'recordings'}),spTall('opptatt','Recorded','tid',D(alle,x=>(+x.l||0)/60),{teller:true,sok:'hours clips'}),spTall('klippgb','Space used','gb',D(alle,x=>(+x.b||0)/1e9),{teller:true,sok:'size clips disk'})]};
}
// Hva MAYA har lest i hvert spill. Bare det som er ferdig lest, og bare det det finnes noe av.
function spLest(){
  if(own&&loaded&&Date.now()-svSist>6e4){svSist=Date.now();setTimeout(svLes)}const M=new Map,kl=(n,t)=>{const x=M.get(n)||M.set(n,{n,kl:0,T:[]}).get(n);x.kl=Math.max(x.kl,t||0);return x},navn=n=>stsSpill().find(x=>x.n===n||gsSamme(x.n,n))?.n||n,ulike=(spill,type,f=e=>gkLik(e.k))=>new Set(gkL.filter(e=>e.spill===spill&&e.type===type).map(f)).size;
  const D=svData('Honkai: Star Rail');if(D){const x=kl('Honkai: Star Rail',Math.max(0,...D.K.map(k=>k.s),...gkL.filter(e=>e.spill==='Honkai: Star Rail').map(e=>e.kl),...svR.map(r=>r.kl)));x.T=[[D.P.length,'character'],[D.K.length,'fight'],[D.A.length,'attack'],[ulike('Honkai: Star Rail','relikk',e=>e.k),'relic']]}
  for(const s of new Set(gkL.map(e=>e.spill)))if(s!=='Honkai: Star Rail'){const G=gkData(s);if(!G)continue;kl(s,Math.max(...gkL.filter(e=>e.spill===s).map(e=>e.kl))).T=[[G.P.length,'character'],[G.K?.length||0,'fight'],[G.drakter?.length||0,'costume'],[ulike(s,'vaapen'),'weapon'],[ulike(s,'talenter'),'set of talents','sets of talents']]}
  const L=[...M.values()].map(x=>({...x,T:x.T.filter(t=>t[0]).slice(0,4)})).filter(x=>x.T.length&&!skjultSpill(x.n)).sort((a,b)=>b.kl-a.kl);if(!L.length)return null;
  return{id:'lest',navn:'Read from your recordings',rader:[],mer:'<span class="m">Last read</span>',eget:()=>`<div class="spls">${L.map(x=>{const n=navn(x.n);return`<a href="${alsAdr('games',n)}">${ico(n)}<b class="el">${esc(vis(n))}</b><span>${x.T.map(([v,a,b])=>`<span><b>${nf(v)}</b><small>${v===1?a:b||a+'s'}</small></span>`).join('')}</span><span class="m">${fmt(new Date(x.kl),SH)}</span></a>`}).join('')}</div>`}}
// Hvordan MAYA selv brukes. Det du søkte etter, lagres aldri.
function spBruk(){
  const i=spIDag(),D=Object.keys(store.days).filter(k=>k<=i&&store.days[k].my).sort().map(k=>[k,store.days[k].my]),av=k=>D.some(x=>x[1][k]>0)?D.map(x=>[x[0],x[1][k]||0]):[];
  // Bare sidene i menyen. Siden for ett spill hører til Games.
  const side=L=>{const M=new Map;for(const[,m]of L)for(const s in m.s||{}){const x=PAGES.find(x=>x[0]===s.replace(/-ett$/,''));if(x)M.set(x[1],(M.get(x[1])||0)+m.s[s])}return rank(M)[0]};
  return{id:'using',navn:'Using MAYA',rader:[spTall('aapnetmaya','Times opened','tall',av('a')),spRad('side','Most visited page','tall',side(D)?.[0],D,{uke:side(spUka(D))?.[0]}),spTall('sok','Searches','tall',av('q')),spTall('snarveier','Shortcuts opened','tall',av('n')),spTall('spiltav','Clips played','tall',av('k'),{sok:'watched'})]};
}
/* ---------- Til rammen ---------- */
// Feiler én gruppe på grunn av et rart tall i filen, vises de andre.
const spHver=(...F)=>F.map(f=>{try{const g=f();g.rader=g.rader.filter(r=>r.v!==null&&!(typeof r.v==='number'&&!Number.isFinite(r.v)));return g}catch(e){console.warn(e);return null}}).filter(g=>g?.rader.length||g?.eget);
STATOMR.pc={
  regn(){const B=spDager();return B.some(x=>x.m>=1)?spHver(()=>spTid(B),()=>spVaner(B),()=>kryStart(B),spPauser,()=>spProgrammer(B),()=>spTrykk(B),()=>spWindows(B),()=>spNett(B),()=>spMus(B),()=>spLytter(B,'mic','microphone','Microphone'),()=>spLytter(B,'cam','camera','Camera'),spLager,spBilder):[]},
  forside(){const B=spDager().filter(x=>x.m>=1),m=add(B.map(x=>x.m)),T=Array(24).fill(0);for(const{k}of B)hver(-until(k)).forEach((v,i)=>T[i]+=v);const t=Math.max(...T);return m<60||t<1?null:{v:m,f:'tid',under:`Busiest at ${p2(T.indexOf(t))}:00`,timer:T}},
};
STATOMR.maya={
  regn(){return spHver(spKort,spMarked,spArcade,spKlipp,spLest,spBruk)},
  forside(){
    const R=Object.fromEntries(spHver(spKort,spMarked,spArcade).flatMap(g=>g.rader).map(r=>[r.id,r.v])),tall=[];if(R.kort)tall.push([nf(R.kort),R.kort===1?'card':'cards']);if(R.coins!==undefined)tall.push([mtal(R.coins),'coins']);if(R.verden>=1)tall.push([`${nf(Math.floor(R.verden))} km`,'travelled in World']);
    if(R.boss)tall.push([nf(R.boss),R.boss===1?'boss beaten':'bosses beaten']);if(R.liga)tall.push([nf(R.liga),R.liga===1?'week in League':'weeks in League']);return tall.length?{tall}:null;
  },
};
