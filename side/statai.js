/* Tallene om AI og koding på All stats. Eies av Team Streamere. Bare utregning, allstat.js tegner. Formatet står i samordning/stats-bygging.md. Settes inn foran start.js av build.py. */
// Reglene er de samme som på AI-siden: aiDag gir øktene en dag, også dem fra før MAYA, og jobber to samtidig, teller tiden én gang.
// Radene lages med spTall, spRekord og spAv i statpc.js. Loggene til Claude Code og Codex skrives også når MAYA er lukket, så en dag uten økter etter den første er målt til 0.
const STAI={c:['Claude Code','#d97757','Claude'],x:['Codex','var(--ink)','ChatGPT']},stATok=n=>n>=1e9?`${(n/1e9).toFixed(1)} billion`:aiMill(n),stAProsjekt=w=>w&&!aiBorte(w)?w:'';
// De samme programmene som Boss og World regner som koding (bossKode i boss.js).
const STAKODE=/^(Visual Studio Code|VS Code|Visual Studio|Cursor|IntelliJ IDEA|Rider|PyCharm|WebStorm|Android Studio|Zed)$/i;
// Alle dagene det finnes noe om AI, eldste først. Regnes én gang mens siden tegnes.
function stADager(){
  if(bibBuf?.STA)return bibBuf.STA;const i=spIDag(),F=store.aiforav?null:store.aifor,K=new Set(Object.keys(store.days));for(const k in F?.d||{})if(k<F.til)K.add(k);
  const ut=[];for(const k of[...K].sort()){if(k>i||!pzErDag(k))continue;const d=aiDag(-until(k));if(d&&(d.ai?.length||Object.keys(d.ak||{}).length))ut.push({k,d})}if(bibBuf)bibBuf.STA=ut;return ut;
}
// Stykkene øktene jobbet en dag, slått sammen, i sekunder etter midnatt. v er 'c', 'x' eller '' for begge.
const stABiter=(d,v='')=>loggSlaaI(Object.entries(d?.akt||{}).filter(([id,L])=>(!v||id[0]===v)&&Array.isArray(L)).flatMap(x=>x[1]),1);
// Sekundene to lister har felles.
function stAFelles(A,B){let i=0,j=0,s=0;while(i+1<A.length&&j+1<B.length){s+=Math.max(0,Math.min(A[i+1],B[j+1])-Math.max(A[i],B[j]));A[i+1]<B[j+1]?i+=2:j+=2}return s}
const stAForan=(d,ok)=>loggSlaaI(Object.entries(d?.f||{}).filter(([n,L])=>Array.isArray(L)&&ok(n)).flatMap(x=>x[1]),1);
// Flest i gang på en gang, og sekundene med to eller flere. Samme regel som aiSamtidig.
function stASamtidig(d,v){
  const E=[];for(const[id,L]of Object.entries(d.akt||{}))if(!v||id[0]===v)for(let i=0;i+1<L.length;i+=2)E.push([L[i],1],[L[i+1],-1]);E.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);let n=0,t=0,mest=0,to=0;for(const[s,p]of E){if(n>1)to+=s-t;t=s;n+=p;if(n>mest)mest=n}return[mest,to/60];
}
// Øktene, med dagen de først ble sett og minuttene de jobbet. m er null når tiden ikke er lagret.
function stAOkter(B,v=''){
  const O=new Map;for(const{k,d}of B){const S=id=>{let o=O.get(id);if(!o)O.set(id,o={id,k,w:null,m:null,ag:0,agk:''});return o};for(const id of d.ai||[])if(!v||id[0]===v)S(id);
    for(const id in d.ak||{}){if(v&&id[0]!==v)continue;const o=S(id);o.w=d.ak[id][1];if(d.akt?.[id])o.m=(o.m||0)+aiMin(d.akt[id])}
    for(const id in d.ax||{}){const o=O.get(id);if(o){o.ag+=d.ax[id][3];if(d.ax[id][3])o.agk=k}}}
  return[...O.values()];
}
// Det samme for bare uka eller måneden. En økt som går over flere, teller i hver av dem, med det som skjedde der. lag gir listen for øktene.
function stAPer(B,v,fra,lag){
  const W=B.filter(({k,d})=>k>=fra&&[...(d.ai||[]),...Object.keys(d.ak||{})].some(id=>!v||id[0]===v)).map(x=>[x.k,x]),R=L=>lag(stAOkter(L.map(x=>x[1]),v));
  return{uke:R(spUka(W)),mnd:(f,tom=null)=>()=>spMaaneder(W,L=>f(R(L)),tom)};
}
// En rekord som hører til en økt. Prosjektet står ved siden av datoen, hvis du ikke har tatt det bort fra MAYA.
function stAOkt(id,navn,f,L,per,x={}){
  const D=L.map(o=>[o.k,o.v,o]),n=q=>({k:q[0],...(stAProsjekt(q[2].w)?{tekst:q[2].w}:{})}),b=spBest(D);return{...spRad(id,navn,f,b?.[1],D),uke:spBest(per.uke.map(o=>[o.k,o.v]))?.[1],naar:b&&n(b),mnd:per.mnd(L=>{const q=spBest(L.map(o=>[o.k,o.v,o]));return q?[q[1],n(q)]:null}),...x};
}
// Lengste rekke med dager. fri: en dag på pause bryter den ikke, som ellers i MAYA. På AI-siden gjør den det.
function stARekke(D,fri){
  const i=spIDag(),videre=k=>{let q=pluss(k,1);while(fri&&q<i&&pausedag(-until(q)))q=pluss(q,1);return q},ut=[];let r=0,sist='';for(const[k,m]of D){if(m<1)continue;r=sist&&videre(sist)===k?r+1:1;sist=k;ut.push([k,r])}
  const b=spBest(ut),gaar=ut.length&&videre(sist)>=i;return{ut,naa:gaar?r:0,b,rad:(id,navn,x)=>spRekord(id,navn,'tall',ut,{uke:undefined,naar:b&&!(gaar&&b[0]===sist)?{k:b[0],slutt:true}:b?.[1]>1?{tekst:'Still going'}:undefined,siden:D[0]?.[0],sok:'streak record',...x})};
}
const stAUker=D=>{const U=new Map;for(const[k,m]of D){const u=mandag(+from(k));U.set(u,(U.get(u)||0)+m)}return[...U]};
function stAUke(id,navn,D,x={}){const b=spBest(stAUker(D));return spRad(id,navn,'tid',b?.[1]>=1?b[1]:null,D,{uke:spSum(spUka(D)),naar:b&&{tekst:pspenn(b[0],pluss(b[0],6))},sok:'best record',...x})}
/* ---------- AI ---------- */
// Timene måned for måned, delt på de to. Jobbet de samtidig, teller det én gang i høyden, og hver sin tid står når du peker.
function stAMnd(B,v){
  const M=new Map,V=Object.keys(STAI).filter(x=>!v||x===v);for(const{k,d}of B){const m=k.slice(0,7),x=M.get(m)||M.set(m,{t:0,h:V.map(()=>0)}).get(m);x.t+=aiMin(stABiter(d,v));V.forEach((id,i)=>x.h[i]+=aiMin(stABiter(d,id)))}
  const L=[];for(let m=key(Date.now()).slice(0,7),f=B[0].k.slice(0,7);m>=f&&L.length<12;m=mndFlytt(m,-1))L.unshift([m,M.get(m)||{t:0,h:V.map(()=>0)}]);while(L.length&&L[0][1].t<1)L.shift();if(L.length<2)return null;const T=Math.max(...L.map(x=>x[1].t)),F=V.filter((_,i)=>L.some(x=>x[1].h[i]>=1)),kort=L.length>8;
  return{id:'maaneder',navn:'Month by month',rader:[],mer:F.length>1?`<span class="stml">${F.map(id=>`<span><i style="background:${STAI[id][1]}"></i>${STAI[id][0]}</span>`).join('')}</span>`:'',eget:()=>`<div class="stmd">${L.map(([m,x],j)=>{const s=add(x.h),navn=fmt(from(m+'-01'),{month:'long',year:'numeric'});return`<div data-tip="${esc(navn+(j===L.length-1?', so far':'')+(x.t<1?'\nNo sessions':V.map((id,i)=>x.h[i]>=1?`\n${STAI[id][0]}\t${dur(x.h[i])}`:'').join('')))}"><b>${x.t>=60?nf(Math.round(x.t/60))+' h':x.t>=1?dur(x.t):''}</b>${V.map((id,i)=>x.h[i]>=1?`<i style="height:${Math.max(2,x.h[i]/s*x.t/T*170).toFixed(1)}px;background:${STAI[id][1]}"></i>`:'').reverse().join('')}<span class="m">${fmt(from(m+'-01'),{month:kort?'short':'long'})}</span></div>`}).join('')}</div>`}}
function stATid(B,v){
  const T=B.filter(x=>x.d.akt).map(({k,d})=>[k,stABiter(d,v),d]),D=T.map(([k,L])=>[k,aiMin(L)]),P=D.filter(x=>x[1]>=1),S=T.map(([k,,d])=>[k,...stASamtidig(d,v)]),R=stARekke(D);
  // Tiden et spill var foran, er bare kjent fra den dagen MAYA begynte å lagre klokkeslettene.
  const G=T.filter(x=>x[2].f).map(([k,L,d])=>[k,stAFelles(L,stAForan(d,n=>catOf(n)==='Spill'))/60]),t={teller:true};if(!P.length)return{id:'time',navn:'Time',rader:[]};
  return{id:'time',navn:'Time',rader:[spTall('timer','Hours worked','tid',D,{...t,sok:'total time'}),spTall('dager','Days with AI','tall',P.map(x=>[x[0],1]),t),spAv('snitt','Average day with AI','tid',P,spSnitt),
    spRekord('mest','Most in one day','tid',P,{sok:'longest busiest record'}),stAUke('mestuke','Most in one week',D),R.rad('rekke','Days in a row'),
    spTall('flere','Several at once','tid',S.map(x=>[x[0],x[2]]),{...t,sok:'sessions parallel'}),...(S.some(x=>x[1]>1)?[spRekord('samtidig','Most sessions at once','tall',S.map(x=>[x[0],x[1]]).filter(x=>x[1]>0),{sok:'parallel record'})]:[]),...(G.some(x=>x[1]>=1)?[spTall('spilte','Worked while you played','tid',G,{...t,sok:'gaming games background'})]:[])]};
}
function stAOktDel(B,v){
  const O=stAOkter(B,v),lange=O=>O.filter(o=>o.m>=1).map(o=>({...o,v:o.m})),M=lange(O),fra=O[0]?.k||'',alle=stAPer(B,v,fra,O=>O),av=stAPer(B,v,M[0]?.k||'',lange),D=O.map(o=>[o.k,1]),mid=L=>{const Q=L.map(o=>o.v).sort((a,b)=>a-b);return Q[Q.length>>1]??null},P=new Map,A=new Map;for(const o of O)if(o.w!==null&&!P.has(o.w))P.set(o.w,o.k);
  // Så mange økter som jobbet samme dag.
  for(const{k,d}of B){const n=new Set([...(d.ai||[]),...Object.keys(d.ak||{})].filter(id=>!v||id[0]===v)).size;if(n)A.set(k,n)}
  // Prosjektene du jobbet i, også de som begynte før uka eller måneden.
  const W=B.map(({k,d})=>[k,Object.entries(d.ak||{}).filter(([id])=>!v||id[0]===v).map(([,a])=>a[1])]).filter(x=>x[1].length),ulike=L=>new Set(L.flatMap(x=>x[1])).size;
  return{id:'sessions',navn:'Sessions',rader:[spTall('okter','Sessions','tall',D,{uke:alle.uke.length,pluss:false,mnd:alle.mnd(L=>L.length,0)}),stAOkt('lengst','Longest session','tid',M,av,{sok:'record'}),spRad('vanlig','Usual session','tid',mid(M),M.map(o=>[o.k]),{uke:mid(av.uke)??undefined,mnd:av.mnd(mid),sok:'median average'}),spRekord('okterdag','Most sessions in one day','tall',[...A],{sok:'record'}),
    spTall('prosjekter','Projects','tall',[...P].map(x=>[x[1],1]).sort((a,b)=>a[0]<b[0]?-1:1),{uke:ulike(spUka(W)),pluss:false,mnd:()=>spMaaneder(W,ulike),sok:'folders'})]};
}
function stATokens(B,v){
  const D=[];for(const{k,d}of B){if(!d.ax)continue;const s=[0,0,0];for(const id in d.ax)if(!v||id[0]===v)for(let i=0;i<3;i++)s[i]+=d.ax[id][i];if(s.some(n=>n>0))D.push([k,s])}const L=f=>D.map(([k,s])=>[k,f(s)]),x={teller:true};
  return{id:'tokens',navn:'Tokens',rader:[spTall('skrevet','Written',stATok,L(s=>s[0]),{...x,sok:'tokens'}),spTall('lest','Read for the first time',stATok,L(s=>s[1]),{...x,sok:'tokens'}),spTall('igjen','Read again',stATok,L(s=>s[2]),{...x,sok:'tokens cache'}),spTall('alle','All together',stATok,L(add),{...x,sok:'tokens total'}),spRekord('tokendag','Most written in one day',stATok,L(s=>s[0]).filter(q=>q[1]>0),{sok:'tokens record'})]};
}
function stAAgenter(B,v){
  const D=B.filter(x=>x.d.ax).map(({k,d})=>{const s=[0,0];for(const id in d.ax)if(!v||id[0]===v){s[0]+=d.ax[id][3];s[1]+=d.ax[id][4]/60}return[k,...s]}),med=O=>O.filter(o=>o.ag>0).map(o=>({...o,k:o.agk,v:o.ag})).sort((a,b)=>a.k<b.k?-1:1),O=med(stAOkter(B,v)),fra=D.find(q=>q[1]>0)?.[0]||'';
  const x={teller:true,sok:'subagents helpers'};return{id:'agents',navn:'Agents',rader:O.length?[spTall('agenter','Agents started','tall',D.map(q=>[q[0],q[1]]),x),spTall('agenttid','Hours they worked','tid',D.map(q=>[q[0],q[2]]),x),stAOkt('agentokt','Most in one session','tall',O,stAPer(B,v,fra,med),{siden:fra,sok:'subagents record'})]:[]};
}
// Det AI-en fikk gjort, og hva du gjorde for den. Fra aj (se ailogg.js), og filene fra ax. En rad kommer når det er noe å telle, og begynner den dagen.
// Agenten sine kommandoer, linjer og commits er med. Meldingene, oppgavene og ventetiden er dine.
function stAGjort(B,v){
  const D=[];for(const{k,d}of B){const n=Array(8).fill(0),g=Array(7).fill(0),V={};let f=0;for(const id in d.ax||{})if(!v||id[0]===v)f+=d.ax[id][5];for(const id in d.aj||{}){if(v&&id[0]!==v)continue;const[a,w,,e]=d.aj[id];a.forEach((x,i)=>n[i]=i===4?Math.max(n[i],x):n[i]+x);e?.forEach((x,i)=>g[i]+=x);for(const q in w)V[q]=(V[q]||0)+w[q]}if(f||d.aj)D.push([k,{n,g,V,f}])}
  const L=f=>{const Q=D.map(([k,o])=>[k,f(o)]),i=Q.findIndex(q=>q[1]>0);return i<0?[]:Q.slice(i)},tall=(id,navn,f,sok,form='tall')=>{const Q=L(f);return Q.length?[spTall(id,navn,form,Q,{teller:true,sok})]:[]},O=L(o=>o.g[0]),
    // Snittet av alle, ikke av dagene: tiden delt på hvor mange ganger det skjedde.
    del=(id,navn,t,n,sok)=>{const Q=D.filter(q=>q[1].g[n]>0),r=L=>{const s=add(L.map(q=>q[1].g[n]));return s?add(L.map(q=>q[1].g[t]))/s/60:null};return Q.length?[spAv(id,navn,'tid',Q,r,{sok})]:[]};
  return[{id:'done',navn:'Work',rader:[...tall('besvart','Tasks finished',o=>o.g[0],'answered jobs done'),...(O.length?[spRekord('besvartdag','Most tasks in one day','tall',O.filter(q=>q[1]>0),{sok:'finished record'})]:[]),...tall('meldinger','Messages you sent',o=>o.n[0],'prompts'),
      ...tall('kommandoer','Commands run',o=>o.V.kjor||0,'terminal bash powershell'),...tall('sok','Searches',o=>(o.V.sok||0)+(o.V.nett||0),'web files grep'),...tall('feil','Errors',o=>o.n[6],'failed'),...tall('avbrutt','Times you stopped it',o=>o.n[5],'interrupted cancelled'),...tall('avslag','Times you said no',o=>o.n[7],'denied permission')]},
    {id:'code',navn:'Code',rader:[...tall('filer','Files changed',o=>o.f,'edited'),...tall('nyefiler','New files',o=>o.n[3],'created'),...tall('lagttil','Lines added',o=>o.n[1],'code written'),...tall('fjernet','Lines removed',o=>o.n[2],'code deleted'),...tall('commits','Commits',o=>o.g[1],'git github'),...tall('prer','Pull requests opened',o=>o.g[6],'git github pr'),...tall('issues','Issues closed',o=>o.g[5],'git github')]},
    {id:'waiting',navn:'Waiting',rader:[...tall('ventet','You waited for AI',o=>o.g[2]/60,'time answer','tid'),...tall('ventetpaa','AI waited for you',o=>o.g[3]/60,'time reply','tid'),...del('svartid','Usual wait for an answer',2,0,'average time'),...del('dittsvar','Usual time before you reply',3,4,'average'),...(O.length?[spRekord('langtur','Longest turn','tid',L(o=>o.n[4]/60).filter(q=>q[1]>0),{sok:'record task'})]:[])]}];
}
function stANaar(B,v){
  const U=UKED.map(()=>0),T=Array(24).fill(0),uU=[...U],uT=[...T],man=spStart(),D=[];
  for(const{k,d}of B){const L=stABiter(d,v),t0=+from(k);if(aiMin(L)<1)continue;D.push([k]);const j=spUkedag(k);for(let i=0;i+1<L.length;i+=2)for(let t=L[i];t<L[i+1];){const c=new Date(t0+t*1e3),h=c.getHours(),n=Math.min(L[i+1],t+3600-c.getMinutes()*60-c.getSeconds());U[j]+=n-t;T[h]+=n-t;if(k>=man){uU[j]+=n-t;uT[h]+=n-t}t=n}}
  const topp=(L,f)=>{const m=Math.max(...L);return m>=60?f(L.indexOf(m)):undefined},nok=D.length>=7,time=i=>`${p2(i)}:00`;
  return{id:'habits',navn:'Habits',rader:[spRad('ukedag','Favourite day','tall',nok?topp(U,i=>UKED[i]):null,D,{uke:topp(uU,i=>UKED[i]),sok:'busiest weekday'}),spRad('time','Favourite hour','tall',nok?topp(T,time):null,D,{uke:topp(uT,time),sok:'busiest hour clock'})]};
}
STATOMR.ai={
  tomme:{time:'None yet',sessions:'None yet',tokens:'None yet',agents:'None yet',habits:'None yet'},
  regn(v){const B=stADager();return B.length?spHver(()=>stAMnd(B,v),()=>stATid(B,v),()=>stAOktDel(B,v),()=>stATokens(B,v),...[0,1,2].map(i=>()=>stAGjort(B,v)[i]),()=>stAAgenter(B,v),()=>stANaar(B,v)):[]},
  // Med bare én av dem er listen til venstre det samme en gang til.
  hver(){const S=new Set;for(const{d}of stADager())for(const id of[...(d.ai||[]),...Object.keys(d.ak||{})])S.add(id[0]);return S.size>1?{navn:'Each AI',alle:'All AI',L:Object.keys(STAI).filter(v=>S.has(v)).map(v=>({id:v,navn:STAI[v][0],ikon:ico(STAI[v][2])}))}:null},
  forside(){
    const B=stADager(),m=v=>add(B.map(x=>aiMin(stABiter(x.d,v)))),tot=m('');if(tot<60)return null;const O=stAOkter(B),p=new Set(O.filter(o=>o.w!==null).map(o=>o.w)).size;
    return{v:tot,f:'tid',under:`${fl(O.length,'session')}${p?` in ${fl(p,'project')}`:''}`,linjer:Object.keys(STAI).map(v=>({navn:STAI[v][0],m:m(v),farge:STAI[v][1]})).filter(x=>x.m>=1)};
  },
};
/* ---------- Coding ---------- */
// Koding er tiden Claude Code eller Codex jobbet, og tiden et redigeringsprogram var foran. Skjer det samtidig, teller det én gang.
// Fra før klokkeslettene ble lagret, vet vi ikke hvor mye som var samtidig. Da gjelder den lengste av de to.
function stKDager(){
  if(bibBuf?.STK)return bibBuf.STK;const A=new Map(stADager().map(x=>[x.k,x.d])),i=spIDag(),K=new Set([...A.keys(),...datoRekke()]),skj=nSkjult(),R=new Map,er=n=>{let v=R.get(n);if(v===undefined)R.set(n,v=STAKODE.test(n)&&catOf(n)!==HIDE&&!skj(n));return v},ut=[];
  for(const k of[...K].sort()){
    if(k>i||!pzErDag(k))continue;const d=store.days[k],o=A.get(k),ai=stABiter(o),E={};let ed=0;for(const n in d?.a||{})if(d.a[n]>0&&er(n)){E[n]=d.a[n];ed+=d.a[n]}
    const f=ed&&d.f?stAForan(d,er):[],L=f.length?loggSlaaI([...ai,...f],1):ai;ut.push({k,d,o,E,ed,L,m:Math.max(aiMin(L),ed)});
  }
  while(ut.length&&ut[0].m<1)ut.shift();if(bibBuf)bibBuf.STK=ut;return ut;
}
function stKTid(B){
  const D=B.map(x=>[x.k,x.m]),P=D.filter(x=>x[1]>=1),R=stARekke(D,true),t={teller:true},BC=B.map(x=>stABiter(x.o,'c')),BX=B.map(x=>stABiter(x.o,'x')),hver=Q=>B.map((x,i)=>[x.k,aiMin(Q[i])]),uten=L=>L.some(x=>x[1]>=1)?L.slice(L.findIndex(x=>x[1]>0)):[],E=uten(B.map(x=>[x.k,x.ed])),C=uten(hver(BC)),X=uten(hver(BX));
  const begge=C.length&&X.length?uten(B.map((x,i)=>[x.k,stAFelles(BC[i],BX[i])/60])):[];
  return{id:'time',navn:'Time',rader:[spTall('timer','Hours coding','tid',D,{...t,sok:'total time programming'}),...(E.length?[spTall('editor','In code editors','tid',E,{...t,sok:'visual studio code cursor'})]:[]),...(C.length?[spTall('claude','With Claude Code','tid',C,{...t,sok:'ai'})]:[]),...(X.length?[spTall('codex','With Codex','tid',X,{...t,sok:'ai chatgpt'})]:[]),...(begge.length?[spTall('begge','Claude Code and Codex at once','tid',begge,{...t,sok:'both parallel'})]:[]),
    spTall('dager','Days with coding','tall',P.map(x=>[x[0],1]),t),spAv('snitt','Average day with coding','tid',P,spSnitt),R.rad('rekke','Days in a row'),spRekord('mest','Longest coding day','tid',P,{sok:'most in one day record'}),stAUke('mestuke','Most in one week',D),spAv('helg','On weekends','pst',P,spHelg,{sok:'saturday sunday'})]};
}
// Det du selv var med på: kodingen mens du brukte PC-en til noe annet enn spill. En agent som jobber om natten eller bak et spill, teller ikke her.
function stKVaner(B){
  const S=[],M=[],nå=Date.now(),slutt=[];let fra='';const C=new Map,ute=n=>{let v=C.get(n);if(v===undefined)C.set(n,v=!['Spill',HIDE].includes(catOf(n)));return v};
  for(const{k,d,L}of B){
    if(!d?.f)continue;fra||=k;if(!L.length)continue;const F=maBiter(stAForan(d,ute)),t0=+from(k),U=[];maKutt({s:0,e:9e4},maBiter(L),(a,b)=>maKutt({s:a,e:b},F,(s,e)=>U.push(s,e)));
    // Etter midnatt og før fire hører til kvelden før, som ellers i MAYA. Bare det siste stykket før fire og det siste den dagen kan være det seneste.
    const natt=U.findLastIndex((s,i)=>i%2&&s<18e3);for(let i=0;i<U.length;i+=2){const e=t0+U[i+1]*1e3;slutt.push([t0+U[i]*1e3,e]);if(nå-e<GAP||i+1>natt&&i+2<U.length)continue;const c=new Date(e),h=c.getHours(),n=h<4;S.push([n?pluss(key(e),-1):key(e),h*60+c.getMinutes()+(n?1440:0)])}
    if(d.ly){let s=0;for(const p of lyDag(k)){const q=p.s-t0/1e3;let j=0;while(j<L.length&&L[j+1]<=q)j+=2;if(j<L.length&&L[j]<=q)s++}if(s)M.push([k,s])}
  }
  const N=new Map;for(const[k,m]of S)N.set(k,Math.max(N.get(k)||0,m));const V=[...N].sort((a,b)=>a[0]<b[0]?-1:1),kl=m=>`${p2(Math.floor(m/60)%24)}:${p2(m%60)}`;
  // Spillet som begynte innen ti minutter etter at du kodet sist.
  slutt.sort((a,b)=>a[0]-b[0]);const G=[];let j=0,sist=0;for(const x of[...gameSess()].sort((a,b)=>a.s-b.s)){while(j<slutt.length&&slutt[j][0]<x.s)sist=Math.max(sist,slutt[j++][1]);if(sist&&x.s-sist<GAP&&key(x.s)>=fra)G.push([key(x.s),1])}
  const t={teller:true,siden:fra||undefined};return{id:'habits',navn:'Habits',rader:[spRekord('senest','Latest you stopped',kl,V,{sok:'latest night record'}),...(M.length?[spTall('sanger','Songs while coding','tall',M,{...t,sok:'music heard played'})]:[]),...(G.length?[spTall('spill','Games started right after','tall',G,{...t,sok:'coding play',tips:'Started within ten minutes of coding'})]:[])]};
}
function stKEditorer(B){const M=new Map;for(const x of B)for(const n in x.E)M.set(n,(M.get(n)||0)+x.E[n]);return{id:'editors',navn:'Code editors',rader:[],soyler:rank(M).filter(x=>x[1]>=1).map(([n,m])=>({n,v:m,f:'tid'}))}}
// Timene per prosjekt er de samme som under Projects på AI-siden. Prosjekter du har tatt bort fra MAYA, er ikke med.
function stKProsjekter(){
  const P=new Map,O=new Map;for(const o of stAOkter(stADager()))if(stAProsjekt(o.w))O.set(o.w,(O.get(o.w)||0)+1);
  for(const{d}of stADager()){const S=new Map;for(const id in d.akt||{}){const w=d.ak?.[id]?.[1];if(stAProsjekt(w)){S.has(w)||S.set(w,[]);S.get(w).push(...d.akt[id])}}for(const[w,L]of S)P.set(w,(P.get(w)||0)+aiMin(loggSlaaI(L,1)))}
  return{id:'projects',navn:'Projects',rader:[],liste:rank(P).filter(x=>x[1]>=1).map(([w,m])=>({navn:w,under:fl(O.get(w)||0,'session'),ikon:`<i class="aim" style="--f:${aiFarge(w)}">${ic('folder')}</i>`,v:m,f:'tid'}))};
}
const stAGrupper=(...F)=>F.map(f=>{try{return f()}catch(e){console.warn(e);return null}}).filter(g=>g&&(g.rader.length||g.soyler?.length||g.liste?.length));
STATOMR.coding={
  regn(){const B=stKDager();return B.length?stAGrupper(()=>stKTid(B),()=>stKVaner(B),()=>stKEditorer(B),stKProsjekter):[]},
  forside(){
    const B=stKDager(),tot=add(B.map(x=>x.m));if(tot<60)return null;const R=stARekke(B.map(x=>[x.k,x.m]),true),M=new Map(B.map(x=>[x.k,x.m])),dager=[];
    for(let i=ALSDAGER-1;i>=0;i--){const k=key(dayAt(i));dager.push(k<B[0].k?null:M.get(k)||0)}
    const b=R.b,best=b?`${fl(b[1],'day')} in a row`:'';
    return R.naa>1?{v:R.naa,f:'tall',enhet:'days in a row',under:b[1]>R.naa?`The longest was ${nf(b[1])}, in ${fmt(from(b[0]),{month:'long',...(b[0].startsWith(String(new Date().getFullYear()))?{}:{year:'numeric'})})}`:`${dur(tot)} coding`,dager}:{v:tot,f:'tid',under:b?.[1]>1?`The longest streak was ${best.replace(' in a row','')}`:'',dager};
  },
};
