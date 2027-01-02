/* All stats, området Games: alle spillene samlet, hvert spill for seg, og tallene fra Steam og Minecraft. Settes inn foran start.js av build.py. */
// Filen regner bare ut tall. Rammen (allstat.js) tegner dem. Formatet for en rad står der, og reglene er de samme som på siden der tallet også vises:
// dagene og timene som på Cards, øktene som i Sessions (gameSess), dager på rad som streak() og besteRekke(), prestasjonene som pqData(), og verdenene som i fanen Worlds.
// Året som er valgt øverst på Games, eller '' for alt. stsI er året det regnes for akkurat nå. Søket og alle andre steder får alltid alt.
let stsValgt='',stsI='';const stsMed=k=>!stsI||k.startsWith(stsI),stsSess=()=>stsI?gameSess().filter(x=>stsMed(key(x.s))):gameSess(),stsTil=()=>{const i=key(Date.now());return stsI&&!i.startsWith(stsI)?stsI+'-12-31':i};
const stsAarene=()=>[...new Set(stsDager('').filter(d=>d.m>=1).map(d=>d.k.slice(0,4)))].sort().reverse(),stsAar=()=>{const Y=stsAarene();return Y.length>1&&Y.includes(stsValgt)?stsValgt:''};
const stsAarValg=()=>{const Y=stsAarene(),na=stsAar();return Y.length>1?`<div class="stsaar" role="group" aria-label="Year">${['',...Y].map(y=>`<button class="bt${y===na?' sttpa':''}" data-do="stsaar" data-id="${y}" aria-pressed="${y===na}">${y||'All time'}</button>`).join('')}</div>`:''};
const stsUke=()=>mandag(Date.now()),stsStoerst=(L,f)=>L.reduce((a,x)=>!a||f(x)>f(a)?x:a,null);
// Hver dag som er målt: {k, m: minutter spilt, g: spillene den dagen}. n er spillet, eller '' for alle. En dag uten spill er med som 0, og en dag uten måling er ikke med.
function stsDager(n){
  const T=bibBuf&&(bibBuf.ST||=new Map);if(T?.has(n))return T.get(n);
  const C=new Map,spill=g=>{let c=C.get(g);if(c===undefined)C.set(g,c=catOf(g)==='Spill');return c},idag=key(Date.now()),L=[];
  for(const k of datoRekke()){
    if(k>idag||!maaltDag(k))continue;const a=store.days[k].a;let m=0;const g=[];
    if(n){if(has(a,n)&&a[n]>0){m=a[n];if(m>=1)g.push(n)}}else for(const x in a)if(a[x]>0&&spill(x)){m+=a[x];if(a[x]>=1)g.push(x)}
    L.push({k,m,g});
  }
  T?.set(n,L);return L;
}
// Verdien i hver måned fra den første dagen til nå. f får dagene, øktene eller hva L er, og gir [verdi, {n, k, tekst}]. null er en måned uten måling.
const stsMaaneder=(fra,f)=>{const L=[];for(let m=fra.slice(0,7),s=key(Date.now()).slice(0,7);m<=s;m=mndFlytt(m,1)){const v=f(m);L.push(v===null||v===undefined?[m,null]:[m,...(Array.isArray(v)?v:[v])])}return L};
const stsSamlet=(L,dag)=>{const M=new Map;for(const x of L){const m=dag(x).slice(0,7);M.has(m)||M.set(m,[]);M.get(m).push(x)}return M};
// mnd til en rad: f får det som hører til måneden. Måneder MAYA ikke målte, er null, også når det finnes noe annet der.
function stsMnd(D,L,dag,f){let M=null,maalt;return()=>{if(!M){M=stsSamlet(L,dag);maalt=new Set(D.map(d=>d.k.slice(0,7)))}return D.length?stsMaaneder(D[0].k,m=>maalt.has(m)?f(M.get(m)||[]):null):[]}}
const stsRekord=(x,f,k,n)=>x&&f(x)>0?[f(x),{k:k(x),...(n?{n:n(x)}:{})}]:0;
/* ---------- Time ---------- */
const stsUker=D=>{const U=new Map;for(const d of D){const u=mandag(+from(d.k));U.set(u,(U.get(u)||0)+d.m)}return[...U]};
// Hvor lenge spillet var åpent denne uka, når det også sto åpent bak noe annet.
const stsAapent=(n,m)=>{const x=bareAapent(n,-until(stsUke()),0);return x>=AAPENTMIN?{naar:{tekst:`Open ${dur(m+x)} this week`}}:{}};
function stsTid(n,D){
  const u=stsUke(),idag=key(Date.now()),siden=D[0]?.k,U=D.filter(d=>d.k>=u),sum=L=>add(L.map(d=>d.m)),tot=sum(D),f=stsI?0:n?foer(n):add(Object.keys(store.foer||{}).filter(x=>catOf(x)==='Spill').map(foer)),R=[];
  const dag=d=>d.k,mnd=f=>stsMnd(D,D,dag,f),helg=L=>{const s=sum(L);return s>=1?sum(L.filter(d=>[0,6].includes(from(d.k).getDay())))/s*100:null},snitt=L=>L.length?sum(L)/L.length:null;
  if(tot>=1){
    // Snittet går over hele dager, så dagen i dag er ikke med.
    const H=D.filter(d=>d.k<idag),P=D.filter(d=>d.m>=1),topp=stsStoerst(D,d=>d.m),W=stsStoerst(stsUker(D),w=>w[1]),del=(m,L)=>{const s=sum(L);return s>=1?m/s*100:null};
    R.push({id:'timer',navn:'Hours played',v:tot,f:'tid',uke:sum(U),pluss:true,siden,mnd:mnd(sum),...(n?stsAapent(n,sum(U)):{})});
    if(n){const A=stsDager('');R.push({id:'andel',navn:'Share of your gaming',v:del(tot,A),f:'pst',uke:del(sum(U),A.filter(d=>d.k>=u))??undefined,siden,mnd:()=>{const M=stsSamlet(D,dag),N=stsSamlet(A,dag);return stsMaaneder(siden,m=>del(sum(M.get(m)||[]),N.get(m)||[]))}})}
    else R.push({id:'snitt',navn:'Average day',v:snitt(H),f:'tid',uke:snitt(U.filter(d=>d.k<idag))??undefined,siden,mnd:()=>{const M=stsSamlet(H,dag);return stsMaaneder(siden,m=>M.has(m)?snitt(M.get(m)):null)}});
    R.push({id:'mest-dag',navn:'Most in one day',v:topp.m,f:'tid',uke:Math.max(0,...U.map(d=>d.m)),siden,naar:{k:topp.k},mnd:mnd(L=>stsRekord(stsStoerst(L,d=>d.m),d=>d.m,dag)),sok:'biggest day record'});
    R.push({id:'mest-uke',navn:'Most in one week',v:W[1],f:'tid',uke:sum(U),siden,naar:{tekst:pspenn(W[0],pluss(W[0],6))},sok:'best week record'});
    R.push({id:'helg',navn:'On weekends',v:helg(D),f:'pst',uke:[0,6].includes(from(idag).getDay())?helg(U)??undefined:undefined,siden,mnd:mnd(helg),sok:'saturday sunday'});
    if(n){
      R.push({id:'dager',navn:'Days played',v:P.length,f:'tall',uke:P.filter(d=>d.k>=u).length,pluss:true,siden,mnd:mnd(L=>L.filter(d=>d.m>=1).length)});
      if(P.length)R.push({id:'snitt-spilt',navn:'Average day you play it',v:snitt(P),f:'tid',uke:snitt(P.filter(d=>d.k>=u))??undefined,siden,mnd:mnd(L=>snitt(L.filter(d=>d.m>=1)))});
      const dato=k=>fmt(from(k),{day:'numeric',month:'long',...(k.startsWith(iAar())?{}:{year:'numeric'})});
      if(P.length&&!f)R.push({id:'forst',navn:'First played',v:dato(P[0].k),siden});
      if(P.length)R.push({id:'sist',navn:'Last played',v:near(-until(P.at(-1).k)),siden});
    }else{
      const ulike=L=>new Set(L.flatMap(d=>d.g)).size,F=new Map;for(const d of D)for(const g of d.g)F.set(g,(F.get(g)||0)+1);const flest=stsStoerst(D,d=>d.g.length);
      R.push({id:'spill',navn:'Games played',v:F.size,f:'tall',uke:ulike(U),siden,mnd:mnd(ulike),sok:'different games'});
      R.push({id:'flest-spill',navn:'Most games in one day',v:flest.g.length,f:'tall',uke:Math.max(0,...U.map(d=>d.g.length)),siden,naar:{k:flest.k},mnd:mnd(L=>stsRekord(stsStoerst(L,d=>d.g.length),d=>d.g.length,dag))});
      R.push({id:'en-gang',navn:'Played on one day only',v:[...F.values()].filter(v=>v===1).length,f:'tall',siden,sok:'played once games'});
    }
  }
  if(f>=1){R.push({id:'foer',navn:'Before MAYA',v:f,f:'tid',sok:'steam hours by hand'});if(tot>=1)R.push({id:'alt',navn:'In total',v:tot+f,f:'tid',sok:'all time hours'})}
  return R;
}
/* ---------- Sessions ---------- */
// Minutter etter midnatt da økta begynte, og lengden på klokka. Natten går til kl. 05, som i Sessions.
const stsKl=x=>{const d=new Date(x.s);return d.getHours()*60+d.getMinutes()},stsNatt=(x,time)=>{const d=new Date(x.s);return d.getHours()<5||x.e>d.setHours(time,0,0,0)},stsMorgen=x=>{const a=stsKl(x);return a>=300&&a<720};
const stsPauser=x=>Array.isArray(x.b)?x.b:[],stsPauset=x=>add(stsPauser(x).map(([a,b])=>Math.max(0,b-a)))/6e4;
function stsOkter(n,D){
  const S=stsSess().filter(x=>!n||x.n===n),R=[];
  if(S.length){
    const u=+from(stsUke()),U=S.filter(x=>x.s>=u),dag=x=>key(x.s),siden=key(Math.min(...S.map(x=>x.s))),mnd=f=>{const F=()=>{const M=stsSamlet(S,dag),K=new Set(D.map(d=>d.k.slice(0,7)));return stsMaaneder(siden,m=>M.has(m)?f(M.get(m)):K.has(m)?f([]):null)};return F},sum=L=>add(L.map(x=>x.m)),snitt=L=>L.length?sum(L)/L.length:null,topp=stsStoerst(S,x=>x.m),hvem=n?null:x=>x.n;
    const antall=(id,navn,f,sok)=>R.push({id,navn,v:S.filter(f).length,f:'tall',uke:U.filter(f).length,pluss:true,siden,mnd:mnd(L=>L.filter(f).length),sok});
    antall('okter','Sessions',()=>true);
    R.push({id:'okt-snitt',navn:'Average session',v:snitt(S),f:'tid',uke:snitt(U)??undefined,siden,mnd:mnd(snitt)});
    R.push({id:'lengst',navn:'Longest session',v:topp.m,f:'tid',uke:Math.max(0,...U.map(x=>x.m)),siden,naar:{k:dag(topp),...(n?{}:{n:topp.n})},mnd:mnd(L=>stsRekord(stsStoerst(L,x=>x.m),x=>x.m,dag,hvem)),gaa:eoAdr(topp),sok:'record'});
    antall('korte','Under five minutes',x=>x.m<5&&!pagar(x),'short closed quickly');
    antall('sent','Past 22:00',x=>stsNatt(x,22),'late evening night');antall('natt','Past midnight',x=>stsNatt(x,24),'late night');antall('morgen','Before noon',stsMorgen,'early morning');
    // Pausene har vært med siden den første økta som har listen, også når den er tom.
    const P=S.filter(x=>Array.isArray(x.b));if(P.length){const pf=dag(P[0]),pu=P.filter(x=>x.s>=u);R.push({id:'pauser',navn:'Breaks in sessions',v:add(P.map(x=>stsPauser(x).length)),f:'tall',uke:add(pu.map(x=>stsPauser(x).length)),pluss:true,siden:pf},{id:'pausetid',navn:'Time on breaks',v:add(P.map(stsPauset)),f:'tid',uke:add(pu.map(stsPauset)),pluss:true,siden:pf})}
  }
  // Ganger åpnet telles som i PC time. Et spill som aldri er sett der, har ikke noe tall.
  const O=[];for(const k of datoRekke()){const o=store.days[k].o;if(!o||!stsMed(k))continue;let v=0;for(const g in o)if(n?g===n:catOf(g)==='Spill')v+=add(Object.values(o[g]));O.push({k,v})}
  if(O.some(o=>o.v)){const u=stsUke(),sum=L=>add(L.map(o=>o.v));R.push({id:'apnet',navn:'Times opened',v:sum(O),f:'tall',uke:sum(O.filter(o=>o.k>=u)),pluss:true,siden:O[0].k,mnd:()=>{const M=stsSamlet(O,o=>o.k);return stsMaaneder(O[0].k,m=>M.has(m)?sum(M.get(m)):null)},sok:'started launched'})}
  return R;
}
/* ---------- Habits ---------- */
// Dagene på rad, med samme regel som streak(): en dag på pause bryter ikke, og teller ikke. For ett spill gjelder besteRekke(), der bare dager etter hverandre teller.
function stsRekke(D,streng,til=key(Date.now())){
  const P=new Map(D.map(d=>[d.k,d.m>=1]));let r=0,b=0,slutt='';if(!D.length)return{b,slutt,naa:false};const nå=key(Date.now());
  for(let k=D[0].k;k<=til;k=pluss(k,1)){if(P.get(k)){r++;if(r>=b){b=r;slutt=k}}else if(k!==nå&&!(!streng&&pausedag(-until(k))))r=0}
  return{b,slutt,naa:b>0&&r===b&&r>0&&til===nå};
}
// Uten en pause i spill: dager på rad der MAYA målte, men ingen spill var åpne. En dag uten måling vet vi ikke noe om, og den bryter.
function stsPause(D){let r=0,b=0,slutt='',f='';const nå=key(Date.now());for(const d of D){if(f&&pluss(f,1)!==d.k)r=0;f=d.k;if(d.m>=1||d.k===nå)r=0;else if(++r>b){b=r;slutt=d.k}}return{b,slutt}}
const stsNaar=r=>r.naa&&r.b>1?{tekst:'Still going'}:{k:r.slutt,slutt:r.b>1};
function stsVaner(n,D){
  const R=[],u=stsUke(),idag=key(Date.now()),U=D.filter(d=>d.k>=u),siden=D[0]?.k;if(!D.some(d=>d.m>=1))return R;
  const rekke=stsRekke(D,!!n,stsTil()),mnd=f=>stsMnd(D,D,d=>d.k,f);
  R.push({id:'rad',navn:'Days in a row',v:rekke.b,f:'tall',uke:stsRekke(U,!!n).b,siden,naar:stsNaar(rekke),mnd:mnd(L=>stsRekke(L,!!n,L.at(-1).k).b),sok:'streak record'});
  if(!n&&stsI){let T=null;for(const g of new Set(D.flatMap(d=>d.g))){const r=stsRekke(stsDager(g).filter(d=>stsMed(d.k)),true,stsTil());if(!T||r.b>T.r.b)T={n:g,r}}if(T)R.push({id:'rad-spill',navn:'Days in a row, one game',v:T.r.b,f:'tall',siden,naar:{n:T.n,...stsNaar(T.r)}})}
  else if(!n){const T=stsStoerst(samling().filter(x=>x.best>0),x=>x.best);if(T){const r=besteRekke(T.n);R.push({id:'rad-spill',navn:'Days in a row, one game',v:T.best,f:'tall',siden,naar:{n:T.n,...stsNaar(r)},sok:'streak same game record'})}}
  // Ukedagen med mest i snitt, for det er ikke like mange av hver. Den kommer når alle sju er målt.
  const W=[0,1,2,3,4,5,6].map(i=>D.filter(d=>(from(d.k).getDay()+6)%7===i&&d.k<idag)),S=W.map(L=>L.length?add(L.map(d=>d.m))/L.length:0),best=stsStoerst(U,d=>d.m);
  if(W.every(L=>L.length)&&Math.max(...S)>=1){const i=S.indexOf(Math.max(...S));R.push({id:'ukedag',navn:'Favourite day',v:vaNavn(i),uke:best?.m>=1?fmt(from(best.k),{weekday:'long'}):undefined,siden,sok:'weekday '+vaNavn(i)})}
  const T=stsTimer(n);if(add(T)>=60)R.push({id:'time',navn:'Favourite hour',v:T.indexOf(Math.max(...T))*60,f:'kl',siden,sok:'time of day'});
  if(!n){const H=D.filter(d=>d.k<idag),uten=L=>L.filter(d=>d.m<1).length,p=stsPause(D);if(H.length)R.push({id:'uten',navn:'Days without games',v:uten(H),f:'tall',uke:uten(H.filter(d=>d.k>=u)),siden,mnd:()=>{const M=stsSamlet(H,d=>d.k);return stsMaaneder(siden,m=>M.has(m)?uten(M.get(m)):null)}});if(p.b)R.push({id:'pause',navn:'Longest break from games',v:p.b,f:'dager',siden,naar:p.slutt===pluss(idag,-1)&&!D.some(d=>d.k===idag&&d.m>=1)?{tekst:'Still going'}:{k:p.slutt,slutt:true}})}
  // Programmet som sto åpent lengst mens du spilte.
  const ved=L=>{const M=new Map;for(const x of L)for(const a in x.ap||{})if(x.ap[a]>0&&a!==x.n&&catOf(a)!==HIDE)M.set(a,(M.get(a)||0)+x.ap[a]);return rank(M)[0]},A=stsSess().filter(x=>(!n||x.n===n)&&x.ap),V=ved(A),v=V&&ved(A.filter(x=>key(x.s)>=u));
  if(V?.[1]>=1)R.push({id:'ved',navn:'Most open next to '+(n?'it':'your games'),v:vis(V[0]),uke:v?.[1]>=1?vis(v[0]):undefined,siden:key(A[0].s),naar:{tekst:dur(V[1])},sok:'program app while playing'});
  return R;
}
// Minuttene i hver time på klokka, uten pausene i øktene. Samme regning som i døgnet på Games, men for alt som er målt.
function stsTimer(n){
  const T=Array(24).fill(0);for(const x of stsSess()){if(n&&x.n!==n)continue;const L=Math.max(1,aktiv(x,x.s,x.e));for(let t=x.s;t<x.e;){const d=new Date(t),til=Math.min(x.e,+d+36e5-(d.getMinutes()*60+d.getSeconds())*1e3-d.getMilliseconds());T[d.getHours()]+=aktiv(x,t,til)/L*x.m;t=til}}return T;
}
/* ---------- Achievements ---------- */
// Steam gir datoen for hver, så de gjelder også før MAYA. Er hentingen slått av, står det som er hentet, uten tall for uka.
function stsPrest(n){
  if(!own||demo)return[];if(!PR){prLes();return[]}
  const Q=bibBuf?bibBuf.SP||=pqData():pqData(),G=n?Q.G.filter(g=>sideFor(g.x)===n):Q.G,L=(n?Q.L.filter(q=>sideFor(q.x)===n):Q.L).filter(q=>stsMed(q.k)),R=[];if(!G.length||stsI&&!L.length)return R;
  const u=stsUke(),v=stsI?L.length:add(G.map(g=>g.n)),av=add(G.map(g=>g.av)),siden=L.at(-1)?.k,uke=prPaa?L.filter(q=>q.k>=u).length:undefined,M=stsSamlet(L,q=>q.k),dager=new Map;for(const q of L)dager.set(q.k,(dager.get(q.k)||0)+1);
  R.push({id:'prest',navn:'Unlocked',v,f:'tall',uke,pluss:true,siden,...(siden?{mnd:()=>stsMaaneder(siden,m=>M.get(m)?.length||0)}:{}),sok:'achievements steam'});
  if(n)R.push({id:'prest-igjen',navn:'Left to find',v:av-v,f:'tall',sok:'achievements missing'});
  if(dager.size){const[k,m]=stsStoerst([...dager].reverse(),d=>d[1]);R.push({id:'prest-dag',navn:'Most unlocked in one day',v:m,f:'tall',uke:prPaa?Math.max(0,...[...dager].filter(d=>d[0]>=u).map(d=>d[1])):undefined,siden,naar:{k},sok:'achievements record'});if(n)R.push({id:'prest-ny',navn:'Newest',v:L[0].o.n,naar:{k:L[0].k},sok:'achievement latest'})}
  const alle=G.filter(g=>g.n===g.av&&(!stsI||stsMed(Q.L.find(q=>q.x===g.x)?.k||''))),sist=L.find(q=>alle.some(g=>g.x===q.x));if(!n)R.push({id:'prest-alle',navn:'Games with all of them',v:alle.length,f:'tall',...(sist?{naar:{n:sideFor(sist.x),k:sist.k}}:{}),sok:'achievements 100% complete'});
  // Timene da den første kom, bare når MAYA har målt alt.
  if(n&&L.length){const m=pqTimer(G[0].x)?.da(L.at(-1).o.t);if(m>=1)R.push({id:'prest-forst',navn:'Hours before the first one',v:m,f:'tid',naar:{k:L.at(-1).k},sok:'achievement'})}
  return R;
}
/* ---------- Tallene fra spillet, fra Steam ---------- */
// Tallet er alt siden du begynte. Hva som kom i uka og i hver måned, vet MAYA fra den dagen det begynte å hente dem. Et tall som går opp og ned, har bare verdien nå.
function stsSteam(n){
  if(!own||demo||!PR)return[];const g=PR[prId(medNavn(n))];if(!g)return[];const T=prTallene(g);if(!T.length)return[];
  const E=ptEndret(g),H=g.h.map(q=>q[0]).filter(Number.isFinite),fra=H.length?key(Math.min(...H)):'',u=stsUke(),naar=e=>key(ptOkt(n,e[0])?.e??e[0]);
  return T.map(o=>{const L=E[o.k]||[],teller=L.every(e=>e[2]>=e[1]),r={id:'s:'+o.k,navn:o.n,v:o.v,f:ptGrei,sok:'steam'};
    if(!teller||!fra)return r;const N=L.filter(e=>key(e[0])>=u&&naar(e)>=u);if(prPaa&&(N.length||fra<u)){r.uke=add(N.map(e=>e[2]-e[1]));r.pluss=true}
    if(L.length)r.mnd=()=>{const M=stsSamlet(L,naar),f0=[fra,...L.map(naar)].sort()[0];return stsMaaneder(f0,m=>add((M.get(m)||[]).map(e=>e[2]-e[1])))};return r});
}
/* ---------- Minecraft ---------- */
// Summene fra verdenene er alt som er gjort i dem, også før MAYA. store.mcokt er hva hver økt ga, siden lesingen ble slått på.
function stsMc(){
  if(!own||demo)return[];if(!MC){mcLast();return[]}const V=mcVerdenene().filter(w=>w.tall),W=V.map(mcJust);if(!W.length)return[];
  const T=k=>add(W.map(w=>w.tall[k])),laget=V.map(w=>w.f||w.m||0),siden=laget.every(Boolean)?key(Math.min(...laget)):undefined,O=store.mcokt||[],u=+from(stsUke()),t0=key(MC.t0||Date.now()),A=mcAdv(W);
  const rad=(id,navn,k,f='tall',del=1,sok='')=>({id:'mc-'+id,navn,v:T(k)/del,f,...(mcPaa?{uke:add(O.filter(r=>r[0]>=u).map(r=>r[3][k]||0))/del,pluss:true}:{}),siden,mnd:()=>{const M=stsSamlet(O,r=>key(r[0]));return stsMaaneder(t0,m=>add((M.get(m)||[]).map(r=>r[3][k]||0))/del)},sok:'minecraft '+sok});
  const liste=(id,navn,k,f=nf,hva=mcNavn)=>{const L=mcSlaa(W,k,hva).filter(q=>q[1]>0);return{id:'mc-l'+id,navn,liste:L.map(([t,v])=>({navn:t,v,f})),alle:L.length}},D=mcDoed(W),doede=liste('d','What beat you','d');if(D.rest)doede.liste.push({navn:'Not a mob',v:D.rest,f:nf});doede.alle=doede.liste.length;
  return[{id:'minecraft',navn:'Your worlds',rader:[{id:'mc-verdener',navn:'Worlds',v:V.length,f:'tall',sok:'minecraft'},rad('tid','Time in your worlds','t','tid',1200,'without pauses'),rad('blokker','Blocks mined','b'),rad('mobs','Mobs beaten','m','tall',1,'killed'),rad('vei','Travelled','r','km',1e5,'distance'),rad('doed','Deaths','d'),rad('hopp','Jumps','h'),rad('fisk','Fish caught','f'),rad('dyr','Animals bred','a'),rad('laget','Things made','l','tall',1,'crafted'),
      {id:'mc-adv',navn:'Advancements',v:A.length,f:'tall',...(mcPaa?{uke:A.filter(a=>a.t>=u).length,pluss:true}:{}),siden,...(A[0]?.t?{naar:{k:key(A[0].t),tekst:mcNavn(A[0].id)}}:{}),sok:'minecraft'}]},
    liste('m','Mobs beaten','m'),liste('b','Mined','b'),liste('l','Made','l'),liste('r','How you travelled','r',mcKm,mcVei),doede].filter(g=>g.rader||g.liste.length);
}
/* ---------- Resten ---------- */
function stsKoen(){
  const R=[],F=(store.fullfort||[]).filter(f=>dekDato(f.d)&&stsMed(f.d)),u=stsUke(),sist=stsStoerst(F,f=>+from(f.d)),K0=(store.koaar||[]).filter(r=>r[1]),K=K0.filter(r=>stsMed(r[1]));
  if(F.length)R.push({id:'fullfort',navn:'Finished games',v:F.length,f:'tall',uke:F.filter(f=>f.d>=u).length,pluss:true,naar:{n:medNavn(sist.n).m||sist.n,k:sist.d},sok:'completed done'});
  if(K.length){
    const siden=K.map(r=>r[1]).sort()[0],S=new Map;for(const x of gameSess()){const L=S.get(x.n);L?L.push(key(x.s)):S.set(x.n,[key(x.s)])}
    R.push({id:'ko-inn',navn:'Added to your queue',v:K.length,f:'tall',uke:K.filter(r=>r[1]>=u).length,pluss:true,siden,mnd:()=>{const M=stsSamlet(K,r=>r[1]);return stsMaaneder(siden,m=>M.get(m)?.length||0)},sok:'queue up next'});
    // Fra spillet kom i køen til den første økta etterpå, som i «Your queue».
    const V=stsStoerst(K0.map(([n,a])=>{const x=medNavn(n),k=x.m&&S.get(x.m)?.filter(k=>k>=a).sort()[0];return k?{n:x.m,k,d:until(k)-until(a)}:null}).filter(v=>v?.d>=1&&stsMed(v.k)),v=>v.d);if(V)R.push({id:'ko-ventet',navn:'Longest wait in the queue',v:V.d,f:'dager',siden,naar:{n:V.n,k:V.k},sok:'up next'});
  }
  return R;
}
function stsMer(n,D){
  const R=[],x=medNavn(n),u=stsUke(),N=new Set(navnene(x));
  if(own&&!demo){if(!SB)hentSkjerm();else{const L=(bibBuf?bibBuf.SS||=sbListe():sbListe()).L.filter(b=>N.has(likt(b.n)));if(L.length){const dag=b=>key(b.t),fra=dag(L.at(-1));R.push({id:'bilder',navn:'Screenshots',v:L.length,f:'tall',uke:L.filter(b=>dag(b)>=u).length,pluss:true,siden:fra,mnd:()=>{const M=stsSamlet(L,dag);return stsMaaneder(fra,m=>M.get(m)?.length||0)},sok:'pictures'})}}}
  // Penger står bare på Spending, aldri her eller i søket.
  const F=(store.fullfort||[]).filter(f=>N.has(likt(f.n))&&dekDato(f.d)).sort((a,b)=>a.d<b.d?1:-1)[0];if(F)R.push({id:'ferdig',navn:'Finished',v:fmt(from(F.d),{day:'numeric',month:'long',...(F.d.startsWith(iAar())?{}:{year:'numeric'})}),sok:'completed done'});
  return R;
}
/* ---------- Til rammen ---------- */
// Spillene til venstre: de med tid, mest først, og aldri et skjult.
const stsSpill=()=>{const S=nSkjult();return samling().filter(x=>x.m>=1&&!S(x.n))};
function stsRegn(n){
  if(n===STTALLE)return sttAlle();
  if(n&&!stsSpill().some(x=>x.n===n))return[];const D=stsDager(n),G=(id,navn,rader)=>({id,navn,rader});
  return[G('tid','Time',stsTid(n,D)),G('okter','Sessions',stsOkter(n,D)),G('vaner','Habits',stsVaner(n,D)),G('prest','Achievements',stsPrest(n)),...(n?[G('musikk','Music',kryMusikk(n))]:[]),...(n?[...(n==='Minecraft'?stsMc():[]),...sttKarriere(n),...sttSteam(n,stsSteam(n)),...(typeof statVideo==='function'?(statVideo(n)||[]).flatMap(f=>f.grupper.map(g=>({...g,...(g.kort?{kort:g.kort.map(k=>({...k,gaa:k.gaa||alsAdr('games',n).slice(1)+`/${encodeURIComponent(f.id)}/${encodeURIComponent(k.id)}`}))}:{}),fane:{id:f.id,navn:f.navn,antall:f.antall,under:f.under}}))):[]),G('mer','More',stsMer(n,D))]:[G('ko','Queue',stsKoen())])].map(g=>g.rader?.length?{...g,rader:g.rader.filter(r=>r.v!==null&&r.v!==undefined)}:g).filter(g=>['rader','liste','soyler','punkter','bilder','kort'].some(f=>g[f]?.length)||g.tabell||g.eget);
}
// Tallene for ett år. Uka og månedene gjelder alt, så de er ikke med her.
function stsAarTall(y){stsI=y;try{const D=stsDager('').filter(d=>stsMed(d.k)),G=(id,navn,R)=>({id,navn,aar:y,rader:R.map(({uke,pluss,siden,mnd,...r})=>r)});return[G('tid','Time',stsTid('',D)),G('okter','Sessions',stsOkter('',D)),G('vaner','Habits',stsVaner('',D)),G('prest','Achievements',stsPrest('')),G('ko','Queue',stsKoen())]}finally{stsI=''}}
// Spillet du spilte mest de dagene, aldri et skjult.
function stsMest(D,S){const T=new Map;for(const d of D)for(const g of d.g)if(!S(g))T.set(g,(T.get(g)||0)+store.days[d.k].a[g]);const b=rank(T)[0];return b&&{n:b[0]}}
function stsForside(){
  const D=stsDager(''),tot=add(D.map(d=>d.m));if(tot<1)return null;const u=stsUke(),U=D.filter(d=>d.k>=u),m=add(U.map(d=>d.m)),n=new Set(U.flatMap(d=>d.g)).size,S=nSkjult(),M=stsSamlet(D,d=>d.k);
  // Det store tallet og de tre spillene har med timene fra før MAYA, som på siden for et spill. Grafen er bare det som er målt.
  return{v:tot+add(Object.keys(store.foer||{}).filter(x=>catOf(x)==='Spill').map(foer)),f:'tid',under:m>=1?`${dur(m)} this week${n?`, in ${fl(n,'game')}`:''}`:'Nothing this week',topp:stsSpill().sort((a,b)=>b.m-a.m).slice(0,3).map(({n,m})=>({n,m})),mnd:stsMaaneder(D[0].k,m=>M.has(m)?[add(M.get(m).map(d=>d.m)),stsMest(M.get(m),S)]:null).map(x=>[x[0],x[1],x[2]||null])};
}
// liste og side: Games har sin egen liste til venstre og sin egen side for ett spill (statside.js).
STATOMR.games={liste:(H,v,u)=>sttListe(H,v,u),side:(n,u)=>sttSide(n,u),sted:(n,g)=>sttSted(n,g),regn:v=>medBuf(()=>stsRegn(v||'')),aar:()=>medBuf(stsAar),aarValg:()=>medBuf(stsAarValg),aarTall:y=>medBuf(()=>stsAarTall(y)),hver:()=>medBuf(()=>({navn:'Each game',L:stsSpill().map(x=>({id:x.n,n:x.n,m:x.m}))})),forside:()=>medBuf(stsForside)};
