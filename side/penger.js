/* Spending: abonnementer og kjøp i spill, som du fører selv. Settes inn foran start.js av build.py. */
// store.penger = {val: 'kr',
//   kj: [{id, d: dag, n: spill, t: type, p: hva, b: beløp, k: 'selv' eller 'opptak', s: 1 når MAYA førte det uten å spørre, kl: da det ble sett i opptaket}],
//   ab: [{id, n: tjeneste, p: plan, pr: [[fra, beløp, ny h når den ble byttet], …], h: 'mnd' eller 'aar' fra første dag, til: siste dag det ble betalt, pl: [[fra, planen før den dagen], …] når planen ble byttet sammen med prisen}],
//   f: [{id, d, n, t, p, b, kl}] forslag fra opptak som ikke er besvart, nei: [besvarte id-er],
//   kortlest: [[id på forslag, kjøps-id-er som alt var ført samme dag]]}.
// Typene er kort, pass, topp og annet, og abo for det som føres av seg selv. Beløpene ligger bare i datafilen på denne PC-en: aldri i varsler, bilder eller søk, og aldri kort, e-post eller kvitteringer.
const PZT={kort:['Monthly card','calendar-days','monthly cards'],pass:['Battle pass','ticket','battle passes'],topp:['Top-up','coins','top-ups'],annet:['Other','gift','other purchases'],abo:['Subscription','repeat','payments']},PZAI=['ChatGPT','Claude','Codex','Gemini'],PZMAKS=1e6;
// Pakkene i spillene med pris fra App Store i Norge, lest i november 2026. Prisen på PC kan være en annen, så den kan rettes, og MAYA husker det du skrev. null: prisen er ukjent.
const PZPK={'Genshin Impact':['Genesis Crystals',[12,59,179,379,599,1290],[['Blessing of the Welkin Moon',59]],[['Gnostic Hymn',119],['Gnostic Chorus',249]]],'Honkai: Star Rail':['Oneiric Shards',[19,59,199,399,649,1290],[['Express Supply Pass',59]],[['Nameless Glory',129],['Nameless Medal',249]]],
  'Zenless Zone Zero':['Monochrome',[19,59,199,399,649,1290],[['Inter-Knot Membership',59]],[['Growth Plan',129],['Premium Plan',null]]],'Wuthering Waves':['Lunite',[9,59,199,399,599,1290],[['Lunite Subscription',59]],[['Insider Channel',129],['Connoisseur Channel',249]]],
  'Neverness to Everness':['Riftcrystal',[9,59,199,399,599,null],[['Riftcrystal Mining Permit',59]],[['Elite Hunter Supplies',129],['Honor Hunter Supplies',249]]]},PZANT=[60,300,980,1980,3280,6480];
let pzAar='',pzAuto='',pzValgt='',pzAlle=false,pzHvorAlle=false,pzKomAlle=false;const PZHVOR=8;
// pzAar er et år, eller PZ12: de siste tolv månedene, med den som går til slutt. pzMV er måneden du har trykket på, pzSpV spillet, og pzMinH høydene de to listene nederst hadde før du valgte, så siden ikke blir kortere under pekeren.
const PZ12='12';let pzMV='',pzSpV='',pzMinH=null;
const pzMaaneder=()=>{const m=key(Date.now()).slice(0,7);return Array.from({length:12},(_,i)=>pzAar===PZ12?mndFlytt(m,i-11):`${pzAar}-${p2(i+1)}`)},pzInne=(d,M=pzMaaneder())=>d.slice(0,7)>=M[0]&&d.slice(0,7)<=M[11],pzPer=()=>pzAar===PZ12?'the last 12 months':pzAar;
const pzNy=()=>({val:'kr',kj:[],ab:[]}),pzErDag=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&d>='2005-01-01'&&key(+from(d))===d,pzErB=b=>Number.isFinite(b)&&b>=0&&b<PZMAKS,pzTekst=(t,n)=>typeof t==='string'&&!!t.trim()&&t.length<=n;
const pzKjOk=x=>erObj(x)&&typeof x.id==='string'&&pzErDag(x.d)&&pzTekst(x.n,120)&&pzTekst(x.p,60)&&has(PZT,x.t)&&x.t!=='abo'&&pzErB(x.b),pzAbOk=x=>erObj(x)&&typeof x.id==='string'&&pzTekst(x.n,60)&&(x.p===undefined||typeof x.p==='string')&&['mnd','aar'].includes(x.h)&&(x.til===undefined||pzErDag(x.til))&&Array.isArray(x.pr)&&x.pr.length>0&&x.pr.every((p,i)=>Array.isArray(p)&&pzErDag(p[0])&&pzErB(p[1])&&(p[2]===undefined||['mnd','aar'].includes(p[2]))&&(!i||p[0]>x.pr[i-1][0]));
/* ---------- Filen: det som er skadet, hentes fra kopien ---------- */
const helPenger=s=>s.penger===undefined||erObj(s.penger)&&Array.isArray(s.penger.kj)&&s.penger.kj.every(pzKjOk)&&Array.isArray(s.penger.ab)&&s.penger.ab.every(pzAbOk);
function reddPenger(s,K){
  if(helPenger(s))return;const P=erObj(s.penger)?s.penger:{},k=erObj(K?.penger)?K.penger:{},N={...P};
  for(const[f,ok]of[['kj',pzKjOk],['ab',pzAbOk]]){const G=(Array.isArray(k[f])?k[f]:[]).filter(ok);if(!Array.isArray(P[f])){N[f]=structuredClone(G);continue}
    // En kjent id må stemme. Ta disse først så en rad uten id ikke kan bruke opp den riktige kopien.
    const L=P[f].filter(ok),har=new Set(L.map(x=>x.id)),mangler=new Map(G.filter(x=>!har.has(x.id)).map(x=>[x.id,x]));
    let uten=0;for(const x of P[f])if(!ok(x)){
      if(typeof x?.id!=='string'||!x.id){uten++;continue}
      if(mangler.has(x.id)){L.push(structuredClone(mangler.get(x.id)));mangler.delete(x.id)}
    }
    if(uten)for(const y of [...mangler.values()].slice(-uten))L.push(structuredClone(y));
    N[f]=L}
  s.penger=N;
}
function renskPenger(s){
  if(s.penger===undefined)return;reddPenger(s);const P=s.penger;P.val=pzTekst(P.val,6)?P.val:'kr';
  for(const a of P.ab)if(a.pl!==undefined){a.pl=(Array.isArray(a.pl)?a.pl:[]).filter(x=>Array.isArray(x)&&pzErDag(x[0])&&typeof x[1]==='string'&&x[0]>a.pr[0][0]).sort((x,y)=>x[0]<y[0]?-1:1);if(!a.pl.length)delete a.pl}
  if(P.f!==undefined){P.f=Array.isArray(P.f)?P.f.filter(x=>pzKjOk({...x,b:x?.b??0,p:x?.p||'?'})).slice(-50):[];if(!P.f.length)delete P.f}if(P.nei!==undefined)P.nei=Array.isArray(P.nei)?P.nei.filter(x=>typeof x==='string').slice(-200):[];
  if(P.kortlest!==undefined){
    const kjent=new Set([...(P.nei||[]),...(P.f||[]).map(x=>x.id)]);
    P.kortlest=Array.isArray(P.kortlest)?P.kortlest.filter(r=>Array.isArray(r)&&r.length===2&&kjent.has(r[0])&&Array.isArray(r[1])&&r[1].every(i=>typeof i==='string')).slice(-250):[];
    if(!P.kortlest.length)delete P.kortlest
  }
}
// Slås to spill sammen, eller får et spill et annet navn, følger kjøpene med.
const pzFlytt=(s,g,n)=>{for(const f of['kj','f'])for(const x of s.penger?.[f]||[])if(x.n===g)x.n=n};
/* ---------- Regningen ---------- */
const PZDES=new Intl.NumberFormat('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2});
const pzP=()=>store.penger||(demo?pzProve():pzNy()),pzKr=b=>{const r=Math.round(b*100)/100;return`${r%1?PZDES.format(r):nf(r)} ${esc(pzP().val)}`},pzMnd=k=>fmt(from(k.slice(0,7)+'-01'),{month:'long'});
// Når et abonnement ble betalt, til og med en dag: samme dag hver måned. Den 31. blir siste dag i korte måneder.
// Byttes det mellom måned og år, telles det videre fra dagen byttet gjelder, og det som er betalt før, står.
const pzHvorOfte=a=>a.pr.findLast(p=>p[2])?.[2]||a.h;
function pzGanger(a,til){
  const L=[],D=a.pr.map((p,i)=>i&&!p[2]?null:{fra:p[0],h:p[2]||a.h}).filter(Boolean);
  D.forEach(({fra,h},n)=>{const[y,m,d]=fra.split('-').map(Number),slutt=D[n+1]?.fra;for(let i=0;i<1200;i++){const j=h==='aar'?i*12:i,s=new Date(y,m+j,0).getDate(),k=key(+new Date(y,m-1+j,Math.min(d,s)));if(k>til||a.til&&k>a.til||slutt&&k>=slutt)break;L.push([k,a.pr.findLast(p=>p[0]<=k)[1]])}});return L;
}
const pzNeste=a=>{const i=key(Date.now());return a.til?null:pzGanger(a,pluss(i,370)).find(x=>x[0]>i)||null};
// Alle fornyelsene de neste n dagene. I et kort tidsrom kan den samme komme to ganger, som 1. februar og 1. mars.
const pzFornyes=n=>{const i=key(Date.now());return pzP().ab.filter(a=>!a.til).flatMap(a=>pzGanger(a,pluss(i,n)).filter(x=>x[0]>i))};
function pzAlt(til=key(Date.now())){const P=pzP();return[...P.kj.filter(x=>x.d<=til),...P.ab.flatMap(a=>pzGanger(a,til).map(([d,b])=>({id:a.id,d,n:a.n,p:a.p,t:'abo',b})))].sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0)}
const pzSum=L=>add(L.map(x=>x.b)),pzDag1=()=>key(dayAt(Math.max(0,age())));
// Månedskortene varer i 30 dager, og et nytt kjøp legges bak det gamle. De fornyes ikke av seg selv.
function pzKort(){const i=key(Date.now()),M=new Map;for(const x of pzP().kj.filter(x=>x.t==='kort'&&x.d<=i).sort((a,b)=>a.d<b.d?-1:1)){const k=x.n+'|'+x.p,f=M.get(k),a=f&&f.slutt>=x.d?pluss(f.slutt,1):x.d;M.set(k,{x,slutt:pluss(a,29)})}return[...M.values()].filter(k=>pluss(k.slutt,7)>=i)}
function pzKommer(){
  const L=[];for(const a of pzP().ab){const x=pzNeste(a);if(x)L.push({d:x[0],n:a.n,s:`${a.p?a.p+' renews':'Renews'}`,b:x[1],ab:a.id})}
  for(const k of pzKort()){const u=until(k.slutt);L.push({d:k.slutt,n:k.x.n,s:`${k.x.p} ${u<0?'ran out':u?'runs out':'ends today'}`,kort:u<=3?k.x.id:''})}return L.sort((a,b)=>a.d<b.d?-1:1);
}
// bare: måneden timene skal hentes fra, når en er valgt.
function pzGrupper(L,bare=''){const R=pzMaaneder();
  const M=new Map,fra=pzDag1(),iDag=key(Date.now()),T=new Map;for(const x of L){const g=M.get(x.n)||M.set(x.n,{n:x.n,id:x.id,b:0,m:0,T:new Map,abo:true}).get(x.n),t=g.T.get(x.t)||[0,0];g.b+=x.b;g.T.set(x.t,[t[0]+1,t[1]+x.b]);if(x.t!=='abo')g.abo=false;if(x.d>=fra)g.m+=x.b}
  // Kroner per time: bare pengene fra den dagen MAYA begynte å telle timene, ellers blir tallet altfor høyt.
  for(const k in store.days)if(k<=iDag&&(bare?k.startsWith(bare):pzInne(k,R)))for(const n in store.days[k].a)if(M.has(n))T.set(n,(T.get(n)||0)+store.days[k].a[n]);for(const g of M.values())g.t=g.abo?0:(T.get(g.n)||0)/60;return[...M.values()].sort((a,b)=>b.b-a.b);
}
// Har du ført kortet eller passet selv etter at MAYA spurte, er spørsmålet besvart. De samme dagene som i pzForslag. Slettes kjøpet, kommer spørsmålet tilbake.
const pzUbesvart=P=>(P.f||[]).filter(x=>{const slutt=x.id.split('|')[2];return x.id.includes('|til|')||!P.kj.some(y=>gsSamme(y.n,x.n)&&y.t===x.t&&(x.t==='kort'?y.d>pluss(x.d,-25)&&y.d<=pluss(x.d,5):x.t==='pass'&&pzErDag(slutt)&&y.d>pluss(slutt,-42)&&y.d<=slutt))});
/* ---------- De du kjøper oftest ---------- */
// De tre oftest førte på tvers av spillene, med prisen du betalte sist. Rekkefølgen settes når du kommer inn på siden, så ingenting bytter plass under pekeren.
let pzAttO=[],pzAttT=['',0];addEventListener('hashchange',()=>{if(location.hash!=='#spending'){pzAttO=[];pzMV=pzSpV=''}});
function pzAtter(){
  const M=new Map,skjult=nSkjult();for(const x of [...pzP().kj].sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)){const i=[x.n,x.t,x.p].join('|'),f=M.get(i);M.set(i,{i,x,c:(f?.c||0)+1})}
  const L=[...M.values()].filter(a=>a.c>1&&!skjult(a.x.n)).sort((a,b)=>b.c-a.c||(a.x.d<b.x.d?1:a.x.d>b.x.d?-1:0)),plass=a=>{const i=pzAttO.indexOf(a.i);return i<0?99:i};L.sort((a,b)=>plass(a)-plass(b));
  const V=L.slice(0,3);pzAttO=V.map(a=>a.i);return V;
}
const pzAtterDel=()=>{const V=pzAtter();return V.length?`<div class="pzat">${hdr('Add again','')}${V.map(({i,x})=>`<button data-do="pzatter" data-id="${esc(i)}" aria-label="Add ${esc(x.p)} in ${esc(vis(x.n))} again, ${pzKr(x.b)}">${ico(x.n)}<b class="el">${esc(x.p)}</b><span class="m">${pzKr(x.b)}</span>${ic('plus')}</button>`).join('')}</div>`:''};
// Fører bare kjøpet. MAYA kjøper aldri noe.
function pzAtterInn(i){
  if(dobbelt()||pzAttT[0]===i&&Date.now()-pzAttT[1]<700)return;const x=pzAtter().find(a=>a.i===i)?.x;if(!x)return;pzAttT=[i,Date.now()];pzInn({d:key(Date.now()),n:x.n,t:x.t,p:x.p,b:x.b,k:'selv'});
}
/* ---------- Siden ---------- */
function pzGraf(L){
  const i=key(Date.now()).slice(0,7),B=pzMaaneder().map(k=>{const V=L.filter(x=>x.d.startsWith(k)),ab=pzSum(V.filter(x=>x.t==='abo'));return{k,ab,sp:pzSum(V)-ab}}),t=Math.max(1,...B.map(b=>b.ab+b.sp)),st=[25,50,100,200,250,500,1e3,2e3,2500,5e3,1e4,2e4,5e4,1e5,25e4].find(s=>t/s<=4)||1e6,T=Math.ceil(t/st)*st;
  // Et år uten kjøp har ingen akser, men feltet er like høyt.
  if(!L.length)return`<div class="pzg pzgu">${pzIngen()}</div>`;
  return`<div class="pzg${pzMV?' pzgv':''}" role="group" aria-label="Money per month in ${pzPer()}">${Array.from({length:Math.round(T/st)+1},(_,j)=>`<s style="bottom:${j*st/T*100}%"><em>${nf(j*st)}</em></s>`).join('')}<div>${B.map(b=>{const s=b.ab+b.sp;const paa=b.k===pzMV,e=s||paa?'button':'u';return`<${e} class="pzso ${b.k===i?'na':''}" data-pzm="${b.k}" ${e==='u'?'':`data-do="pzmnd" data-id="${b.k}" aria-pressed="${paa}" aria-label="${esc(`${pzMnd(b.k)} ${b.k.slice(0,4)}, ${pzKr(s)}`)}" data-tip="${esc(`${pzMnd(b.k)}\t${pzKr(s)}\nGames\t${pzKr(b.sp)}\nSubscriptions\t${pzKr(b.ab)}`)}"`}><b>${s?nf(s):''}</b>${b.sp?`<i class="pzs" style="height:${b.sp/T*100}%"></i>`:''}${b.ab?`<i class="pza" style="height:${b.ab/T*100}%"></i>`:''}<span>${fmt(from(b.k+'-01'),{month:'short'})}</span></${e}>`}).join('')}</div></div>`;
}
const pzHva=g=>[...g.T].sort((a,b)=>b[1][1]-a[1][1]).map(([t,[c]])=>c===1?t==='abo'?'1 payment':PZT[t][0]:`${c} ${PZT[t][2]}`).join(', ');
const pzTom=t=>`<p class="m pztom">${t}</p>`,pzIngen=()=>pzTom(pzMV?`Nothing in ${pzMnd(pzMV)}`:`Nothing in ${pzPer()}${pzAar===iAar()?' yet':''}`);
const pzNaar=d=>fmt(from(d),SH);
// Siden åpner med de siste tolv månedene når noe er betalt både i år og før. Ellers viser den det siste året med noe i.
// Er det nyeste fra de siste tolv månedene, står siden på dem, også i januar før noe er betalt i det nye året.
const pzFoer12=()=>mndFlytt(key(Date.now()).slice(0,7),-11),pzStd=(A=pzAlt())=>{const y=iAar(),n=A[0]?.d||y;return n>=pzFoer12()&&A.at(-1)?.d.slice(0,4)<y?PZ12:n.slice(0,4)};
function pengeside(){
  const i=key(Date.now()),P=pzP(),ny=`<button class="bt" data-do="pzny">${ic('plus')}Add purchase</button>`;
  if(!P.kj.length&&!P.ab.length&&!P.f?.length)return['Spending','',ny,`<section>${tomSide('coins','Nothing here yet','Add a subscription once, and MAYA fills it in every month. For a game, pick what you bought. Everything stays on this PC.',`<span class="pzt"><button class="bt" data-do="pzabo">Add subscription</button></span>`)}</section>`];
  const A=pzAlt(),Y=[...new Set([i.slice(0,4),...A.map(x=>x.d.slice(0,4))])].sort();// Året du ikke har valgt selv, følger det nyeste, også når siden står åpen over nyttår.
  if(!(pzAar===PZ12?Y.length>1:Y.includes(pzAar))||pzAar===pzAuto)pzAar=pzAuto=pzStd(A);
  const R=pzMaaneder();if(pzMV&&!R.includes(pzMV))pzMV='';
  // Den siste dagen i måneden måles mot hele den forrige, for det som fornyes den 31., betales den 28. i februar.
  const L=A.filter(x=>pzInne(x.d,R)),m=i.slice(0,7),M=A.filter(x=>x.d.startsWith(m)),f=mndFlytt(m,-1),hel=pluss(i,1).slice(0,7)!==m,F=A.filter(x=>x.d.startsWith(f)&&(hel||x.d.slice(8)<=i.slice(8))),dm=Math.round((pzSum(M)-pzSum(F))*100)/100,G=pzGrupper(L),TG=G.filter(g=>g.t>=1&&g.m>0),kt=add(TG.map(g=>g.m))/Math.max(1,add(TG.map(g=>g.t))),K=pzKommer(),n30=pzFornyes(30),kort=k=>fmt(from(k.slice(0,7)+'-01'),{month:'short'}),dt=Math.abs(dm)<10?pzKr(Math.abs(dm)):pzKr(Math.round(Math.abs(dm)));
  const top=kpi([['coins','bl',pzMnd(m),pzKr(pzSum(M)),'',!F.length?fl(M.length,'payment'):dm?`${dt} ${dm<0?'less':'more'} than ${kort(f)} by now`:`The same as ${kort(f)} by now`],['calendar','li',pzAar===PZ12?'12 months':pzAar,pzKr(pzSum(L)),'',`${pzKr(pzSum(L.filter(x=>x.t!=='abo')))} in games`],...(!TG.length?[]:[['clock','gr','Per hour played',pzKr(kt),'',`${pzKr(add(TG.map(g=>g.m)))} over ${(t=>t<10?dur(t*60):nf(Math.floor(visMin(t*60)/60))+' h')(add(TG.map(g=>g.t)))} in ${fl(TG.length,'game')}`]]),['repeat','or','Next 30 days',pzKr(add(n30.map(x=>x[1]))),'',n30.length?fl(n30.length,'renewal'):'Nothing renews']]).replace('class="kp"',TG.length?'class="kp"':'class="kp pzk3"');
  if(!L.some(x=>x.n===pzSpV))pzSpV='';
  // Listene nederst følger måneden, og søylene og kjøpene følger spillet.
  const LM=pzMV?L.filter(x=>x.d.startsWith(pzMV)):L,LS=pzSpV?LM.filter(x=>x.n===pzSpV):LM,GM=pzMV?pzGrupper(LM,pzMV):G,valgt=pzMV||pzSpV;
  const maks=GM[0]?.b||1,hvor=GM.length?`<ul class="pzl pzl1">${GM.slice(0,pzHvorAlle||GM.length<=PZHVOR?GM.length:PZHVOR).map(g=>`<li><button class="pzr pzvg" data-do="pzspv" data-id="${esc(g.id)}" aria-pressed="${g.n===pzSpV}">${ico(g.n)}<div><b class="el">${esc(vis(g.n))}</b><small class="el">${pzHva(g)}</small></div><span class="bar" aria-hidden="true"><i style="width:${g.b/maks*100}%;background:var(${g.abo?'--li':'--bl'})"></i></span><span class="m pzh">${g.t*60>=1?(g.t>=1&&g.m>0&&Math.round(g.m)!==Math.round(g.b)?pzKr(g.m)+' over ':'')+dur(g.t*60):''}${g.t>=1&&g.m>0?`<small>${pzKr(g.m/g.t)} per hour</small>`:''}</span><strong>${pzKr(g.b)}</strong></button>${g.n===pzSpV?kgGraf(L,g.n):''}</li>`).join('')}</ul>${GM.length>PZHVOR?`<button class="bt" data-do="pzhvor">${pzHvorAlle?'Show fewer':`Show all ${GM.length}`}</button>`:''}`:pzIngen();
  const kommer=K.length?`<ul class="pzl pzl3">${K.slice(0,pzKomAlle?K.length:6).map(x=>`<li>${x.ab?`<button class="pzr" data-do="pzabovis" data-id="${esc(x.ab)}">`:''}${ico(x.n)}<div><b class="el">${esc(vis(x.n))}</b><small class="el" title="${esc(x.s)}">${esc(x.s)}</small></div>${x.kort?`<button class="bt liten" data-do="pzigjen" data-id="${esc(x.kort)}">Bought again</button>`:`<span class="m">${fmt(from(x.d),SH)}</span>`}${x.b!==undefined?`<strong>${pzKr(x.b)}</strong>`:''}${x.ab?'</button>':''}</li>`).join('')}</ul>${K.length>6?`<button class="bt" data-do="pzkomalle">${pzKomAlle?'Show fewer':`Show all ${K.length}`}</button>`:''}`:pzTom('Nothing renews or runs out.');
  const KJ=valgt?LS:L.filter(x=>x.t!=='abo'),forslag=(valgt?[]:pzUbesvart(P)).map(x=>`<li class="pzf1" data-pz="f${esc(x.id)}">${ico(x.n)}<div><b class="el">${x.p?`Bought ${x.ant>1?nf(x.ant)+' × ':''}${esc(x.p)}?`:'Bought something?'}</b><small class="el">${esc(vis(x.n))}, ${lav(near(-until(x.d)))}${x.b!=null?', '+pzKr(x.b*(x.ant||1)):''}</small></div><button class="bt liten" data-do="pzja" data-id="${esc(x.id)}">Yes</button><button class="bt liten" data-do="pznei" data-id="${esc(x.id)}">No</button></li>`).join('');
  const siste=KJ.length||forslag?`<ul class="pzl pzl2">${forslag}${KJ.slice(0,pzAlle?KJ.length:6).map(x=>x.t==='abo'?`<li class="pzab" data-pz="a${esc(x.id+x.d)}"><button class="pzr" data-do="pzabovis" data-id="${esc(x.id)}">${ico(x.n)}<div><b class="el">${esc(vis(x.n))}${x.p?' '+esc(x.p):''}</b><small class="el">Subscription, ${pzNaar(x.d)}</small></div><strong>${pzKr(x.b)}</strong></button></li>`:`<li data-pz="k${esc(x.id)}"><button class="pzr" data-do="pzendre" data-id="${esc(x.id)}">${ico(x.n)}<div><b class="el">${esc(x.p)}</b><small class="el${x.s?' pzsv" data-tip="'+esc(vis(x.n)+'\tRead from your recording'):''}">${x.s?ic('video')+stor1(valgt?pzNaar(x.d):near(-until(x.d)))+(x.kl&&key(x.kl)===x.d?', '+klok(x.kl):''):`${esc(vis(x.n))}, ${valgt?pzNaar(x.d):lav(near(-until(x.d)))}`}</small></div><strong>${pzKr(x.b)}</strong></button>${x.s?`<button class="bt liten" data-do="pzslett" data-id="${esc(x.id)}" aria-label="Undo ${esc(x.p)}">Undo</button>`:`<button class="bt uten ikon liten" data-do="pzslett" data-id="${esc(x.id)}" aria-label="Delete ${esc(x.p)}" title="Delete">${ic('x')}</button>`}</li>`).join('')}</ul>${KJ.length>6?`<button class="bt" data-do="pzalle">${pzAlle?'Show fewer':`Show all ${KJ.length}`}</button>`:''}`:pzTom(`No purchases in ${pzMV?pzMnd(pzMV):pzPer()}.`);
  // Overskriften sier hva du ser på. Er både en måned og et spill valgt, tar krysset bort måneden først.
  const sisteT=valgt?hdr(pzMV?pzMnd(pzMV):esc(vis(pzSpV)),'',`<div class="pzvs"><b>${pzKr(pzSum(LS))}</b><button class="bt uten ikon liten" data-do="pzlukk" aria-label="Close ${pzMV?pzMnd(pzMV):esc(vis(pzSpV))}" title="Close">${ic('x')}</button></div>`):hdr('Latest','');
  const aar=Y.length>4?sel('pzaarv',pzAar,[[PZ12,'12 months'],...[...Y].reverse().map(y=>[y,y])],'Period'):Y.length>1?`<div class="ss" role="group" aria-label="Period">${[[PZ12,'12 months'],...Y.map(y=>[y,y])].map(([y,t])=>`<button data-do="pzaar" data-id="${y}" aria-pressed="${y===pzAar}">${t}</button>`).join('')}</div>`:'';
  const hoy=i=>valgt&&pzMinH?` style="min-height:${pzMinH[i]}px"`:'';
  return['Spending','',aar+ny,top+`<div class="r"><section>${hdr('Month by month','',`<div class="pzn"><span><i class="pzs"></i>Games</span><span><i class="pza"></i>Subscriptions</span></div>`)}${pzGraf(pzSpV?L.filter(x=>x.n===pzSpV):L)}</section><section>${hdr('Coming up','',`<button class="bt" data-do="pzabo">Subscriptions</button>`)}${kommer}</section></div><div class="r pzned"><section${hoy(0)}>${hdr('Where it went','')}${hvor}</section><section${hoy(1)}>${pzAtterDel()}${sisteT}${siste}</section></div>`];
}
/* ---------- Føre et kjøp: spill, så pakke ---------- */
// «1 290», «1.290», «59,90», «59,-» og «59.90 kr» leses likt. null når det ikke er et beløp.
function pzTall(t){t=String(t).replace(/\s|kr\.?|nok/gi,'').replace(/[.,]-?$/,'');if(/^\d{1,3}([.,]\d{3})+$/.test(t))t=t.replace(/[.,]/g,'');else if(/^\d{1,3}(\.\d{3})+,\d{1,2}$/.test(t))t=t.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(,\d{3})+\.\d{1,2}$/.test(t))t=t.replace(/,/g,'');else t=t.replace(',','.');const b=/^\d+(\.\d{1,2})?$/.test(t)?+t:NaN;return pzErB(b)?b:null}
const pzSkriv=()=>store.penger||=structuredClone(pzP()),pzLagre=()=>{if(loaded)save();draw()};
// Det du har kjøpt før, med prisen du betalte sist, og så pakkene MAYA kjenner.
function pzPakker(n){
  const M=new Map;for(const x of [...pzP().kj].sort((a,b)=>a.d<b.d?-1:1))if(x.n===n){const k=x.t+'|'+x.p;M.set(k,{p:x.p,t:x.t,b:x.b,c:(M.get(k)?.c||0)+1})}const K=has(PZPK,n)&&PZPK[n],L=[...M.values()].sort((a,b)=>b.c-a.c).slice(0,K?4:12);
  if(K)for(const x of[...K[2].map(([p,b])=>({p,t:'kort',b})),...K[3].map(([p,b])=>({p,t:'pass',b})),...K[1].map((b,i)=>({p:`${PZANT[i]} ${K[0]}`,t:'topp',b}))])if(!M.has(x.t+'|'+x.p))L.push(x);return L;
}
function pzSpill(){
  const S=[],skjult=nSkjult(),ta=n=>{if(n&&!S.includes(n)&&!skjult(n))S.push(n)};ta(pzValgt);for(const x of [...pzP().kj].sort((a,b)=>a.d<b.d?1:-1))ta(x.n);for(const n in PZPK)if(has(store.apps,n))ta(n);for(const[n]of rank(group(29,0,'c:Spill','a')))ta(n);for(const n in PZPK)ta(n);const L=S.slice(0,7);return L;
}
const pzNavn=t=>{t=t.trim().slice(0,120);if(t===SKJULTNAVN&&sideNavn&&skjultSpill(sideNavn)){const x=medNavn(sideNavn);return sammeSom(x.m||x.n)}const q=t.toLowerCase(),n=[...Object.keys(store.apps),...Object.keys(PZPK),...pzP().kj.map(x=>x.n)].find(n=>n.toLowerCase()===q||String(navnEkte(n)).toLowerCase()===q);return sammeSom(n||t)};
const pzFeil=(t,e)=>{$('pze').hidden=false;$('pze').textContent=t;e?.focus()},pzPrisfeil='Write the price as a number, for example 119.';
function pzNavnene(){
  const skjult=nSkjult(),navn=new Set;
  for(const n of Object.keys(store.apps))if(catOf(n)==='Spill'&&!skjult(n))navn.add(vis(n));
  for(const n of Object.keys(PZPK))if(!skjult(n))navn.add(n);
  return `<datalist id="pzdl">${[...navn].map(n=>`<option value="${esc(n)}">`).join('')}</datalist>`
}
const pzTyper=t=>`<div class="vk pzty" role="group" aria-label="Type">${['topp','kort','pass','annet'].map(k=>`<button type="button" data-pzv="${k}" aria-pressed="${k===t}">${PZT[k][0]}</button>`).join('')}</div>`,pzDato=d=>`<label>Date<input class="in" type="date" id="pzdato" value="${d}" min="2005-01-01" max="${key(Date.now())}" required></label>`;
const pzValg=(f,h)=>{for(const b of f.querySelectorAll('[data-pzv]'))b.onclick=()=>{for(const x of b.parentElement.children)x.setAttribute('aria-pressed',x===b);h?.(b.dataset.pzv)}},pzV=()=>$('dlg').querySelector('[data-pzv][aria-pressed=true]')?.dataset.pzv;
// Åpner Add purchase med spillet valgt. Er det ikke blant forslagene, skrives navnet i feltet.
const pzKjopI=n=>{const f=pzSpill().find(x=>likt(x)===likt(n));if(f){pzValgt=f;pzSkjema()}else{pzSkjema('spill');$('pzsp').value=vis(n);$('pzsp').oninput();$('pzp').focus()}};
// Et spill med pakker i listen får Top-up. Ellers gjelder typen du brukte sist i spillet, og Other første gang.
const pzSlagI=n=>has(PZPK,n)?'topp':pzP().kj.reduce((s,x)=>x.n===n&&(!s||x.d>=s.d)?x:s,null)?.t||'annet';
// slag: '' er pakkene, 'ny' er noe annet i samme spill, og 'spill' er et spill som ikke står i listen.
// skrevet: {p, b, t} er det du rakk å skrive før du byttet spill. t er '' når du ikke har valgt type selv.
function pzSkjema(slag='',dato=key(Date.now()),skrevet=null){
  const N=pzSpill();if(!N.includes(pzValgt))pzValgt=N[0];if(!N.length)slag='spill';const L=slag?[]:pzPakker(pzValgt),skriv=!!slag||!L.length;
  $('dlg').innerHTML=`<form id="pzf" class="pzf" novalidate><h2>Add purchase</h2>${kjlBryter(false)}<div class="pzv" role="group" aria-label="Game">${N.map((n,i)=>`<button type="button" data-pzs="${i}" aria-pressed="${slag!=='spill'&&n===pzValgt}" title="${esc(vis(n))}">${ico(n)}<span class="el">${esc(vis(n))}</span></button>`).join('')}<button type="button" data-pzs="-1" aria-pressed="${slag==='spill'}"><i class="pzpl">${ic('plus')}</i><span class="el">Another game</span></button></div>
  ${skriv?`${slag==='spill'?`<label>Game<input class="in" id="pzsp" maxlength="120" autocomplete="off" list="pzdl">${pzNavnene()}</label>`:''}<div class="pz2"><label>What you bought<input class="in" id="pzp" maxlength="60" autocomplete="off" placeholder="For example a skin" value="${esc(skrevet?.p||'')}"></label><label>Price in ${esc(pzP().val)}<input class="in" id="pzb" inputmode="decimal" autocomplete="off" value="${esc(skrevet?.b||'')}"></label></div>${pzTyper(skrevet?.t||(slag==='spill'?'annet':pzSlagI(pzValgt)))}`:`<div class="pzp">${L.map((p,i)=>`<div><button type="button" data-pzk="${i}">${ic(PZT[p.t][1])}<span><b class="el" title="${esc(p.p)}">${esc(p.p)}</b><small>${PZT[p.t][0]}</small></span></button><input class="in" data-pzb="${i}" inputmode="decimal" autocomplete="off" value="${p.b??''}" aria-label="Price of ${esc(p.p)} in ${esc(pzP().val)}"><em>${esc(pzP().val)}</em></div>`).join('')}<div><button type="button" data-pzk="-1">${ic('plus')}<span><b>Something else</b><small>Write it once, and it is here next time</small></span></button></div></div>`}
  <div class="pzbn">${pzDato(dato)}</div><p id="pze" class="fm" role="alert" hidden></p>${skriv?`<div class="end">${slag==='ny'&&pzPakker(pzValgt).length?'<button type="button" class="bt" id="pztil">Back</button>':''}<button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Add</button></div>`:''}${kryss}</form>`;
  kjlKoble();const F=$('pzf'),D=()=>$('pzdato').value||key(Date.now()),inn=o=>{const d=$('pzdato').value;if(!pzErDag(d)||d>key(Date.now()))return pzFeil('Choose a day up to today.',$('pzdato'));pzInn({d,k:'selv',...o})};let typ=skrevet?.t||'';pzValg(F,t=>{typ=t});if($('pzsp'))$('pzsp').oninput=()=>{const t=pzSlagI(pzNavn($('pzsp').value));if(!typ)for(const b of F.querySelectorAll('[data-pzv]'))b.setAttribute('aria-pressed',b.dataset.pzv===t)};if($('pztil'))$('pztil').onclick=()=>pzSkjema('',D());
  for(const b of F.querySelectorAll('[data-pzs]'))b.onclick=()=>{const i=+b.dataset.pzs;const S=$('pzp')&&($('pzp').value||$('pzb').value)?{p:$('pzp').value,b:$('pzb').value,t:typ}:null;if(i>=0)pzValgt=N[i];pzSkjema(i<0?'spill':S?'ny':'',D(),S)};
  const ta=i=>{const e=F.querySelector(`[data-pzb="${i}"]`),b=pzTall(e.value);if(b===null)return pzFeil(pzPrisfeil,e);inn({n:pzValgt,t:L[i].t,p:L[i].p,b})};for(const b of F.querySelectorAll('[data-pzk]'))b.onclick=()=>+b.dataset.pzk<0?pzSkjema('ny',D()):ta(+b.dataset.pzk);
  F.onkeydown=e=>{const i=e.target.dataset.pzb;if(e.key==='Enter'&&i!==undefined&&!e.isComposing){e.preventDefault();if(!e.repeat)ta(+i)}};
  F.onsubmit=e=>{e.preventDefault();if(!skriv)return;const n=slag==='spill'?pzNavn($('pzsp').value):pzValgt,p=$('pzp').value.trim(),b=pzTall($('pzb').value);if(!n)return pzFeil('Write the name of the game.',$('pzsp'));if(!p)return pzFeil('Write what you bought.',$('pzp'));if(b===null)return pzFeil(pzPrisfeil,$('pzb'));inn({n,t:pzV(),p,b})};
  if(!$('dlg').open)$('dlg').showModal();(slag==='spill'?$('pzsp'):skriv?$('pzp'):F.querySelector('[data-pzs][aria-pressed=true]'))?.focus();
}
// pzAarNaa husker året som vises, så Undo også går tilbake til det. Har du valgt et annet år siden, blir du der.
// Siden viser tiden en dag er i. Er det i det nyeste året, følger den det nyeste videre. Er bare året kjent, vises akkurat det året.
let pzAarBytt=0;const pzAarNaa=()=>{const a=pzAar,b=pzAuto,m=pzMV,s=pzSpV,n=pzAarBytt;return()=>{if(n===pzAarBytt){pzAar=a;pzAuto=b;pzMV=m;pzSpV=s}}},pzTil=d=>{const y=d.slice(0,4),s=pzStd(),nyest=y>=(pzAlt()[0]?.d||'').slice(0,4);pzAar=nyest&&(s!==PZ12||d.length>4&&d>=pzFoer12())?s:y;pzAuto=pzAar===s?s:''};
// Søylen for måneden får fokus, så tallene for den står der med en gang.
const pzFram=m=>{let i=0;const f=()=>{const u=page==='spending'&&document.querySelector(`.pzg [data-pzm="${m}"]`);u?u.focus():++i<20&&setTimeout(f,50)};setTimeout(f,30)};
function pzInn(o){if(venterPåFil())return;const P=pzSkriv(),x={id:uid(),...o},aar=pzAarNaa();P.kj.push(x);pzValgt=x.n;if(!pzInne(x.d))pzTil(x.d);$('dlg').close();undone=()=>{const Q=store.penger;Q.kj=Q.kj.filter(y=>y.id!==x.id);aar();glBort()};glBort();pzLagre();say(`${x.p} is added.`,true)}
function pzSlett(id){if(venterPåFil())return;const P=pzSkriv(),i=P.kj.findIndex(x=>x.id===id),x=P.kj[i],aar=pzAarNaa();if(!x)return;P.kj.splice(i,1);if($('dlg').open)$('dlg').close();undone=()=>{store.penger.kj.splice(i,0,x);aar();glBort()};glBort();pzLagre();say(x.s?`${x.p} is removed and won’t be added again.`:`${x.p} is deleted.`,true)}
function pzEndre(id){
  const x=pzP().kj.find(x=>x.id===id);if(!x)return;
  $('dlg').innerHTML=`<form id="pzf" class="pzf" novalidate><h2>Change purchase</h2><label>Game<input class="in" id="pzsp" maxlength="120" autocomplete="off" list="pzdl" value="${esc(vis(x.n))}">${pzNavnene()}</label><div class="pz2"><label>What you bought<input class="in" id="pzp" maxlength="60" autocomplete="off" value="${esc(x.p)}"></label><label>Price in ${esc(pzP().val)}<input class="in" id="pzb" inputmode="decimal" autocomplete="off" value="${x.b}"></label></div>${pzTyper(x.t)}<div class="pzbn">${pzDato(x.d)}</div><p id="pze" class="fm" role="alert" hidden></p><div class="end"><button type="button" class="bt red pzv1" id="pzs">Delete</button><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;
  const F=$('pzf');pzValg(F);$('pzs').onclick=()=>pzSlett(id);
  F.onsubmit=e=>{e.preventDefault();const n=$('pzsp').value.trim()===String(vis(x.n))?x.n:pzNavn($('pzsp').value),p=$('pzp').value.trim(),b=pzTall($('pzb').value),d=$('pzdato').value;if(!n)return pzFeil('Write the name of the game.',$('pzsp'));if(!p)return pzFeil('Write what you bought.',$('pzp'));if(b===null)return pzFeil(pzPrisfeil,$('pzb'));if(!pzErDag(d)||d>key(Date.now()))return pzFeil('Choose a day up to today.',$('pzdato'));if(venterPåFil())return;
    const P=pzSkriv(),y=P.kj.find(y=>y.id===id);if(!y)return $('dlg').close();const før={...y},aar=pzAarNaa();Object.assign(y,{n,p,b,d,t:pzV()});if(!pzInne(d))pzTil(d);$('dlg').close();undone=()=>{Object.assign(store.penger.kj.find(z=>z.id===id)||{},før);aar()};pzLagre();say(`${p} is changed.`,true)};
  if(!$('dlg').open)$('dlg').showModal();
}
/* ---------- Abonnementene ---------- */
// Planen den dagen, og strekkene med samme pris og plan fram til i dag, eller til det sluttet.
const pzPlan=(a,d)=>(a.pl?.find(x=>x[0]>d)||[0,a.p||''])[1],pzPr=h=>h==='aar'?'a year':'a month';
function pzStrekk(a,nå=key(Date.now())){
  const slutt=a.til&&a.til<nå?a.til:nå,D=[...new Set([...a.pr,...a.pl||[]].map(x=>x[0]))].filter(d=>d<=slutt).sort();
  return D.map((d,i)=>{const F=a.pr.filter(p=>p[0]<=d);return{fra:d,til:D[i+1]||slutt,siste:!D[i+1],b:F.at(-1)[1],p:pzPlan(a,d),h:F.findLast(p=>p[2])?.[2]||a.h}});
}
// Den felles tidslinjen: fra den første måneden noe ble betalt, til nå.
function pzAboAkse(L,nå=key(Date.now())){
  const M=nå.slice(0,7),a=[...L.map(a=>a.pr[0][0].slice(0,7)),mndFlytt(M,-2)].sort()[0],[A,B]=[a,M].map(k=>+k.slice(0,4)*12+ +k.slice(5)),n=B-A+1,lang=n>13,st=[1,2,3,4,6,12,24,36,60,120].find(s=>n/s<=(lang?4:6))||240,t0=until(a+'-01'),T=Math.max(1,until(nå)-t0),p=d=>Math.max(0,Math.min(100,(until(d)-t0)/T*100));
  const m=[];for(let i=0;i<n;i+=st)m.push(mndFlytt(a,i));return{p,h:`<div class="pzam" aria-hidden="true">${m.filter(k=>p(k+'-01')<(lang?74:90)).map(k=>`<span style="left:${p(k+'-01').toFixed(2)}%">${fmt(from(k+'-01'),{month:'short',...(lang?{year:'numeric'}:{})})}</span>`).join('')}<span>Now</span></div>`};
}
function pzAboLinje(a,p){
  const S=pzStrekk(a);if(!S.length)return'';const q=spillfarge(a.n),plan=new Set(S.map(s=>s.p)).size>1,ofte=new Set(S.map(s=>s.h)).size>1,dag=d=>fmt(from(d),{...SH,year:'numeric'}),navn=s=>`${plan&&s.p?esc(s.p)+' ':''}${pzKr(s.b)}${ofte?' '+pzPr(s.h):''}`,tid=s=>s.siste?a.til?`${dag(s.fra)} to ${dag(a.til)}`:`Since ${dag(s.fra)}`:`${dag(s.fra)} to ${dag(pluss(s.til,-1))}`;
  return`<div class="pzaa" role="img" style="--q:${q}" aria-label="${S.map(s=>`${navn(s)}, ${tid(s)}`).join('. ')}">${S.map((s,i)=>{const x=p(s.fra),w=p(s.til)-x;return`<i data-tip="${s.p?esc(s.p):esc(a.n)}\t${pzKr(s.b)} ${pzPr(s.h)}\n${tid(s)}" style="left:${x.toFixed(2)}%;width:${s.siste?`${w.toFixed(2)}%`:`calc(${w.toFixed(2)}% - 3px)`};--d:${S.length>1?(16+18*i/(S.length-1)).toFixed(0):34}%"><span>${navn(s)}</span></i>`}).join('')}</div>`;
}
function pzAbo(){
  const L=pzP().ab,nå=key(Date.now());if(!L.length)return pzAboNy();const ak=pzAboAkse(L,nå),dag=d=>fmt(from(d),{day:'numeric',month:'long',...medAar(from(d))}),sum=a=>`${pzKr(add(pzGanger(a,nå).map(x=>x[1])))} in all`;
  $('dlg').innerHTML=`<div class="pzf"><h2>Subscriptions</h2><ul class="pzl pzal">${[...L].sort((a,b)=>!!a.til-!!b.til||a.n.localeCompare(b.n)).map(a=>`<li><button class="pzr" data-pza="${esc(a.id)}">${ico(a.n)}<div><b class="el" title="${esc(a.n)}${a.p?' '+esc(a.p):''}">${esc(a.n)}${a.p?' '+esc(a.p):''}</b><small class="el">${a.til?`Stopped ${fmt(from(a.til),{...SH,year:'numeric'})}, ${sum(a)}`:a.pr[0][0]>nå?`Starts ${dag(a.pr[0][0])}`:`Since ${dag(a.pr[0][0])}, ${sum(a)}`}</small></div><strong>${pzKr(a.pr.at(-1)[1])} ${pzPr(pzHvorOfte(a))}</strong>${ic('chevron-right')}</button>${pzAboLinje(a,ak.p)}</li>`).join('')}</ul>${ak.h}<div class="end"><button class="bt" data-do="close">Close</button><button class="bt bk" id="pzan">${ic('plus')}Add subscription</button></div></div>`;
  for(const b of $('dlg').querySelectorAll('[data-pza]'))b.onclick=()=>pzAboEndre(b.dataset.pza);$('pzan').onclick=pzAboNy;if(!$('dlg').open)$('dlg').showModal();
}
const pzHvor=h=>`<div class="vk pzty" role="group" aria-label="How often">${[['mnd','Every month'],['aar','Every year']].map(([k,t])=>`<button type="button" data-pzv="${k}" aria-pressed="${k===h}">${t}</button>`).join('')}</div>`;
function pzAboNy(){
  let v=PZAI[0];const N=[...PZAI,''];$('dlg').innerHTML=`<form id="pzf" class="pzf" novalidate><h2>Add subscription</h2><div class="pzv" role="group" aria-label="Service">${N.map((n,i)=>`<button type="button" data-pzs="${i}" aria-pressed="${!i}">${n?ico(n):`<i class="pzpl">${ic('plus')}</i>`}<span class="el">${n||'Something else'}</span></button>`).join('')}</div><p class="m" id="pzcx" hidden>Codex comes with ChatGPT. Add it only if you pay for it on its own.</p><label id="pzal" hidden>Name<input class="in" id="pzan1" maxlength="60" autocomplete="off"></label><div class="pz2"><label>Plan<input class="in" id="pzp" maxlength="40" autocomplete="off" placeholder="For example Plus"></label><label>Price in ${esc(pzP().val)}<input class="in" id="pzb" inputmode="decimal" autocomplete="off"></label></div>${pzHvor('mnd')}<div class="pzbn"><label>First paid<input class="in" type="date" id="pzdato" value="${key(Date.now())}" min="2005-01-01" required></label></div><p id="pze" class="fm" role="alert" hidden></p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Add</button></div></form>`;
  const F=$('pzf');pzValg(F);for(const b of F.querySelectorAll('[data-pzs]'))b.onclick=()=>{v=N[+b.dataset.pzs];for(const x of F.querySelectorAll('[data-pzs]'))x.setAttribute('aria-pressed',x===b);$('pzal').hidden=!!v;$('pzcx').hidden=v!=='Codex';(v?$('pzp'):$('pzan1')).focus()};
  F.onsubmit=e=>{e.preventDefault();const n=v||$('pzan1').value.trim(),b=pzTall($('pzb').value),d=$('pzdato').value;if(!n)return pzFeil('Write the name of the subscription.',$('pzan1'));if(b===null)return pzFeil(pzPrisfeil,$('pzb'));if(!pzErDag(d))return pzFeil('Choose the day you first paid.',$('pzdato'));if(venterPåFil())return;const P=pzSkriv(),x={id:uid(),n,p:$('pzp').value.trim(),pr:[[d,b]],h:pzV()};P.ab.push(x);$('dlg').close();undone=()=>{store.penger.ab=store.penger.ab.filter(y=>y.id!==x.id)};pzLagre();say(`${n} is added.`,true)};
  if(!$('dlg').open)$('dlg').showModal();
}
function pzAboEndre(id){
  const a=pzP().ab.find(a=>a.id===id);if(!a)return;const i=key(Date.now()),pris=a.pr.at(-1)[1],ofte=pzHvorOfte(a),videre=a.til&&!pzGanger({...a,til:undefined},i).some(x=>x[0]>a.til),neste=pzNeste(a)?.[0]||i;
  $('dlg').innerHTML=`<form id="pzf" class="pzf" novalidate><h2>${esc(a.n)}</h2><div class="pz2"><label>Plan<input class="in" id="pzp" maxlength="40" autocomplete="off" value="${esc(a.p||'')}"></label><label>Price in ${esc(pzP().val)}<input class="in" id="pzb" inputmode="decimal" autocomplete="off" value="${pris}"></label></div><label id="pzfl" hidden>The change counts from<input class="in" type="date" id="pzfra" min="2005-01-01" value="${neste}"></label>${pzHvor(ofte)}<div class="pzbn"><label>First paid<input class="in" type="date" id="pzdato" value="${a.pr[0][0]}" min="2005-01-01" required></label></div><p id="pze" class="fm" role="alert" hidden></p><div class="end"><button type="button" class="bt red pzv1" id="pzs">Delete</button><button type="button" class="bt" id="pzst">${a.til?videre?'Start again':'Start again today':'Stop'}</button><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;
  const F=$('pzf'),gjor=(f,t)=>{if(venterPåFil())return;const P=pzSkriv();undone=tilFør({penger:P});f(P);$('dlg').close();pzLagre();say(t,true)},fraVis=()=>{const b=pzTall($('pzb').value);$('pzfl').hidden=(b===null||b===pris)&&pzV()===ofte};pzValg(F,fraVis);$('pzb').oninput=fraVis;
  $('pzs').onclick=()=>gjor(P=>{P.ab=P.ab.filter(x=>x.id!==id)},`${a.n} and its payments are deleted.`);
  // Er det betalte ikke ute, fortsetter det som før. Ellers blir det et nytt abonnement, så månedene uten ikke fylles.
  $('pzst').onclick=()=>a.til?gjor(P=>{if(videre)delete P.ab.find(x=>x.id===id).til;else P.ab.push({id:uid(),n:a.n,p:a.p,pr:[[i,pris]],h:ofte})},`${a.n} is started again.`):gjor(P=>{P.ab.find(x=>x.id===id).til=i},`${a.n} is stopped. What you have paid stays.`);
  F.onsubmit=e=>{e.preventDefault();const b=pzTall($('pzb').value),d=$('pzdato').value,fra=$('pzfra').value;if(b===null)return pzFeil(pzPrisfeil,$('pzb'));if(!pzErDag(d)||a.til&&d>a.til)return pzFeil('Choose the day you first paid.',$('pzdato'));const p=$('pzp').value.trim(),h=pzV(),nytt=b!==pris||h!==ofte;if(nytt&&!pzErDag(fra))return pzFeil('Choose the day the change counts from.',$('pzfra'));
    gjor(P=>{const x=P.ab.find(x=>x.id===id);let pr=x.pr.map(y=>[...y]),h0=x.h;if(d!==pr[0][0]){const g=pr.findLast(y=>y[0]<=d)||pr[0];h0=pr.slice(0,pr.indexOf(g)+1).findLast(y=>y[2])?.[2]||h0;pr=[[d,g[1]],...pr.filter(y=>y[0]>d&&y!==g)]}if(nytt){const F=pr.filter(y=>y[0]<fra);if(F.length)pr=[...F,h===pzHvorOfte({h:h0,pr:F})?[fra,b]:[fra,b,h]];else{pr=[[pr[0][0],b]];h0=h}}
      let pl=(x.pl||[]).filter(y=>y[0]>pr[0][0]);if(nytt){const før=pzPlan({pl,p:x.p},pluss(fra,-1));pl=pl.filter(y=>y[0]<fra);if(fra>pr[0][0]&&før!==p)pl.push([fra,før])}Object.assign(x,{p,h:h0,pr});if(pl.length)x.pl=pl;else delete x.pl},`${a.n} is changed.`)};
  if(!$('dlg').open)$('dlg').showModal();
}
/* ---------- Kjøp i opptakene: det sikre føres, og resten spør MAYA om ---------- */
function pzSvar(id,ja){
  if(venterPåFil())return;const P=pzSkriv(),x=P.f?.find(x=>x.id===id);if(!x)return;const før=structuredClone(P);P.f=P.f.filter(y=>y!==x);if(!P.f.length)delete P.f;P.nei=[...(P.nei||[]),id].slice(-200);if(ja)for(let i=0,a=x.ant>1&&x.ant<13?x.ant:1;i<a;i++)P.kj.push({id:i?id+'|'+(i+1):id,d:x.d,n:x.n,t:x.t,p:x.p||'Purchase',b:x.b??0,k:'opptak'});const angre=tilFør({penger:før});undone=()=>{angre();glBort()};glBort();pzLagre();say(ja?`${x.p||'The purchase'} is added.`:'It won’t be asked again.',true);if(ja&&(x.b==null||!x.p))pzEndre(id);
}
// Et månedskort som er aktivt, og en betalt rekke som er åpen, i et opptak. Ett forslag for hver periode: kortet varer i 30 dager, og passet til datoen spillet viser. L er det som er lest for hvert spill.
// Det som er sikkert, føres av seg selv med Undo på raden (ti-selvkjop), men aldri mens et spill er åpent:
// månedskortet når du har ført eller godtatt det i det samme spillet før, og da med prisen du betalte, og et kjøp der både navnet og beløpet i kroner er lest på kvitteringen.
// Passet har to priser, så det spør MAYA om. L[spill].kvitt er kvitteringene som er lest: [{kl, p: navnet, b: beløpet, val: 'NOK', sikker}].
const pzSlag=(n,p)=>{const K=PZPK[n],q=likt(p);return K?.[2].some(x=>likt(x[0])===q)?'kort':K?.[3].some(x=>likt(x[0])===q)?'pass':K&&q.includes(likt(K[0]))?'topp':'annet'};
function pzForslag(L){
  if(!loaded||demo)return;const P=pzP(),nye=[],foert=[],spiller=!!playing(),dag=(d,n)=>key(+from(d)+n*864e5+432e5),naer=(a,b,n)=>a>=dag(b,-n)&&a<=dag(b,n);
  const foer=(n,t,ok)=>P.kj.some(x=>gsSamme(x.n,n)&&x.t===t&&ok(x.d))||(P.f||[]).some(x=>gsSamme(x.n,n)&&x.t===t&&ok(x.d)),nei=(n,t,d)=>(P.nei||[]).some(i=>{const[a,b,c,e]=i.split('|');return!e&&a===n&&b===t&&pzErDag(c)&&naer(c,d,5)});
  // Flere kort kjøpt på forhånd: spillet viser når det siste går ut, men ikke når de ble kjøpt. Da spør MAYA én gang om alle som er nye, og datoen kan rettes.
  // Id-en er spill|kort|dagen det siste går ut|til|dagen det ble lest. Eldre lesinger avklarer hele dagen.
  // Nye lesinger husker hvilke kort som alt var ført, slik at også nye kjøp samme dag flytter utløpet 30 dager fram.
  const lager=(n,E,v)=>{
    const T=[...(P.nei||[]),...(P.f||[]).map(x=>x.id)].map(i=>i.split('|')).filter(i=>i[0]===n&&i[1]==='kort'&&i[3]==='til'&&pzErDag(i[2])).sort((a,b)=>a[2]<b[2]?-1:1).at(-1);
    if(!T)return{ant:Math.ceil(v/30)-P.kj.filter(x=>gsSamme(x.n,n)&&x.t==='kort'&&x.d>dag(E,-v-30)).length};
    const lest=pzErDag(T[4])?T[4]:'',nye=new Map;for(const x of P.kj)if(gsSamme(x.n,n)&&x.t==='kort'&&!x.id.includes('|til'))nye.set(x.id,x.d);for(const i of P.nei||[]){const[a,b,c,e]=i.split('|');if(!e&&a===n&&b==='kort'&&pzErDag(c)&&!nye.has(i))nye.set(i,c)}
    const id=T.join('|'),før=P.kortlest?.findLast(r=>r[0]===id)?.[1],dager=[...nye.values()].filter(d=>d>lest);
    if(før)for(const x of P.kj)if(gsSamme(x.n,n)&&x.t==='kort'&&x.k==='selv'&&x.d===lest&&!før.includes(x.id))dager.push(x.d);
    const kjent=dager.sort().reduce((s,d)=>dag(d>s?d:s,30),T[2]);return{kjent,ant:Math.min(Math.ceil(v/30),Math.round((from(E)-from(kjent))/2592e6))}};
  // Sa du nei til det ene kortet MAYA spurte om før, spør den ikke om flere. Et ubesvart spørsmål om ett byttes ut med det om alle.
  const sagtNei=(n,fra)=>(P.nei||[]).some(i=>{const[a,b,c,e]=i.split('|');return!e&&a===n&&b==='kort'&&pzErDag(c)&&c>fra&&!P.kj.some(x=>x.id===i)});
  const legg=(n,t,d,nokkel,ant=1,kl=0)=>{const s=P.kj.filter(x=>gsSamme(x.n,n)&&x.t===t).sort((a,b)=>a.d<b.d?-1:1).at(-1),K=PZPK[n][t==='kort'?2:3][0];
    if(kl&&t==='kort'&&s?.b>0&&!sagtNei(n,s.d)){if(!spiller)foert.push({id:`${n}|${t}|${nokkel}`,d,n:gsNavn(n),t,p:s.p,b:s.b,k:'opptak',s:1,kl});return}
    nye.push({id:`${n}|${t}|${nokkel}`,d,n:gsNavn(n),t,p:s?.p||K[0],b:s?s.b:K[1],kl:Date.now(),...(ant>1?{ant}:{})})};
  // Kvitteringene først, så kortet og passet under ser at de er ført. Et kjøp du har ført selv samme dag eller dagen før og etter til samme pris, er det samme. Hvert av dem dekker bare én kvittering.
  for(const n in L){const brukt=new Set;for(const v of Array.isArray(L[n].kvitt)?L[n].kvitt:[]){
    const d=key(v.kl),id=`${n}|kvitt|${v.kl}`;if(!v.sikker||v.val!=='NOK'||P.val!=='kr'||!pzTekst(v.p,60)||!pzErB(v.b)||!v.b||!pzErDag(d)||skjultSpill(n))continue;
    const s=P.kj.find(x=>x.id===id)||P.kj.find(x=>gsSamme(x.n,n)&&x.b===v.b&&naer(x.d,d,1)&&!brukt.has(x.id)&&!x.id.includes('|kvitt|'));if(s){brukt.add(s.id);continue}
    if(!spiller&&!P.nei?.includes(id))foert.push({id,d,n:gsNavn(n),t:pzSlag(n,v.p),p:v.p.trim(),b:v.b,k:'opptak',s:1,kl:v.kl})}}
  const ogsaa=(n,t,ok)=>foert.some(x=>gsSamme(x.n,n)&&x.t===t&&ok(x.d));
  for(const n in L){if(!PZPK[n])continue;const{kort:k,passkjop:p}=L[n];
    if(k?.v>0&&Date.now()-k.kl<5184e6){const lest=gqStart(gqValg(gsNavn(n)).nt,k.kl),start=dag(lest,k.v-30),d=start<lest?start:lest,E=dag(lest,k.v),{kjent,ant}=lager(n,E,k.v);if(k.v>30||kjent&&E<=dag(kjent,5)){if(k.v>30&&ant>0&&ant<13&&(kjent||!sagtNei(n,dag(lest,-31)))){P.f=(P.f||[]).filter(x=>!(gsSamme(x.n,n)&&x.t==='kort'&&!x.id.includes('|til')));legg(n,'kort',lest,`${E}|til|${lest}`,ant)}}else if(!foer(n,'kort',x=>x>dag(d,-25)&&x<=dag(d,5))&&!ogsaa(n,'kort',x=>x>dag(d,-25)&&x<=dag(d,5))&&!nei(n,'kort',d))legg(n,'kort',d,d,1,k.sikker&&k.kl)}
    if(p?.v===1&&p.igjenMin>0&&Date.now()-p.kl<5184e6){const slutt=key(p.kl+p.igjenMin*6e4);if(!foer(n,'pass',x=>x>dag(slutt,-42)&&x<=slutt)&&!ogsaa(n,'pass',x=>x>dag(slutt,-42)&&x<=slutt)&&!nei(n,'pass',slutt))legg(n,'pass',key(p.kl),slutt)}}
  // Id-en huskes som besvart, så et kjøp du tar bort, aldri kommer tilbake.
  if(foert.length){const Q=pzSkriv();Q.kj.push(...foert);Q.nei=[...(Q.nei||[]),...foert.map(x=>x.id)].slice(-200);if(!nye.length)save();if(page==='spending'&&!$('dlg').open)soft()}
  if(nye.length){const Q=pzSkriv();Q.f=[...(Q.f||[]),...nye].slice(-50);
    for(const x of nye)if(x.id.includes('|til|')){
      const id=Q.kj.filter(y=>gsSamme(y.n,x.n)&&y.t==='kort'&&y.k==='selv'&&y.d===x.d).map(y=>y.id);
      Q.kortlest=[...(Q.kortlest||[]),[x.id,id]].slice(-250)
    }
    save()}
}
// Et skjema som står åpent over midnatt, tar også den nye dagen.
document.addEventListener('focusin',e=>{if(e.target.id==='pzdato'&&e.target.max)e.target.max=key(Date.now())});
document.addEventListener('change',e=>{if(e.target.id==='pzaarv'){pzVelgAar(e.target.value)}});
// Holdes Enter inne, trykkes knappen som får fokus etterpå også. Bare det første trykket gjelder, til tasten slippes.
let pzHoldt=false;
document.addEventListener('keydown',e=>{if(!e.repeat)pzHoldt=!!e.target.closest?.('[data-do=pzslett],[data-do=pzja],[data-do=pznei],[data-do=pzigjen],[data-do=pzatter],[data-do=evlhak],[data-do=lgslipp],[data-do=lgtaut]');else if(pzHoldt&&e.key==='Enter')e.preventDefault()},true);
const pzVelgAar=y=>{pzAarBytt++;pzAar=y;pzAuto='';pzMV=pzSpV='';draw()};
/* ---------- En måned eller et spill du har trykket på ---------- */
// Høyden måles før det første valget. Listen som kommer, er ofte kortere, og da ville siden ha flyttet seg når du står langt nede.
function pzVelg(f,fokus){
  if(!pzMV&&!pzSpV)pzMinH=[...document.querySelectorAll('.pzned>section')].map(e=>Math.ceil(e.getBoundingClientRect().height));
  pzAarBytt++;f();pzAlle=false;draw();if(fokus)document.querySelector(fokus)?.focus({preventScroll:true});
}
// Krysset og Escape tar bort måneden først, og så spillet. Knappen du valgte med, får fokus igjen.
function pzLukk(){
  const m=pzMV,n=pzSpV;if(!m&&!n)return;pzVelg(()=>{if(m)pzMV='';else pzSpV=''});
  (m?document.querySelector(`[data-pzm="${m}"]`):[...document.querySelectorAll('[data-do=pzspv]')].find(b=>pzAlt().find(x=>x.id===b.dataset.id)?.n===n))?.focus({preventScroll:true});
}
addEventListener('resize',()=>{if(pzMinH){pzMinH=null;for(const e of document.querySelectorAll('.pzned>section'))e.style.minHeight=''}});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented||page!=='spending'||!pzMV&&!pzSpV||$('dlg').open||$('smeny')||e.target.closest?.('#top,#sf,#nav')||document.querySelector('select:open'))return;e.preventDefault();pzLukk()});
// «Show all» folder resten ut. «Show fewer» gjør siden kortere enn der du står, så den bytter med en gang.
const pzFold=(sel,ut)=>ut?gqFold(sel,()=>1,draw,()=>[]):draw();
// Raden under flytter seg opp når den første er borte, så det andre trykket i et dobbelttrykk ville ha truffet den.
const PZDO={pzatter:pzAtterInn,pzny:()=>pzSkjema(),pzabo:()=>pzAbo(),pzabovis:id=>pzAboEndre(id),pzaar:y=>pzVelgAar(y),pzmnd:m=>pzVelg(()=>{pzMV=pzMV===m?'':m},`[data-pzm="${m}"]`),pzspv:id=>pzVelg(()=>{const n=pzAlt().find(x=>x.id===id)?.n||'';pzSpV=pzSpV===n?'':n},`[data-do=pzspv][data-id="${CSS.escape(id)}"]`),pzlukk:()=>pzLukk(),pzhvor:()=>pzFold('.pzl1',pzHvorAlle=!pzHvorAlle),pzkomalle:()=>pzFold('.pzl3',pzKomAlle=!pzKomAlle),pzalle:()=>pzFold('.pzl2',pzAlle=!pzAlle),pzendre:id=>pzEndre(id),pzslett:id=>dobbelt()||pzSlett(id),pzja:id=>dobbelt()||pzSvar(id,true),pznei:id=>dobbelt()||pzSvar(id,false),pzigjen:id=>{if(dobbelt())return;const x=pzP().kj.find(x=>x.id===id);if(x)pzInn({d:key(Date.now()),n:x.n,t:x.t,p:x.p,b:x.b,k:'selv'})}};
/* ---------- Eksempler, til siden vises uten appen ---------- */
const pzProve=()=>{const d=k=>key(dayAt(k)),G='Genshin Impact',H='Honkai: Star Rail',kj=[],K=(k,n,t,p,b)=>kj.push({id:'e'+kj.length,d:d(k),n,t,p,b,k:'selv'});for(let k=322;k>0;k-=30)K(k,G,'kort','Blessing of the Welkin Moon',59);for(const k of[143,113,83,53,23])K(k,H,'kort','Express Supply Pass',59);for(const k of[276,234,192,150,108,66,24])K(k,G,'pass','Gnostic Hymn',119);for(const k of[300,170,40])K(k,G,'topp','1980 Genesis Crystals',379);for(const k of[215,95,8])K(k,H,'topp','980 Oneiric Shards',199);return{val:'kr',kj,ab:[{id:'a1',n:'ChatGPT',p:'Plus',pr:[[d(319),249]],h:'mnd'},{id:'a2',n:'Claude',p:'Pro',pr:[[d(176),229]],h:'mnd'}]}};
/* Søylene går fra det gamle beløpet til det nye når du bytter år eller velger et spill, og tallet følger toppen (Mathias valgte A 2.1.2027, an-aarsbytte). */
// T er hele søylen, S er abonnementene nederst i den. Imens vises et lag oppå søylen, klippet ved bunnlinjen. Der flyttes flatene bare med transform, så bunnlinjen står stille.
const pzsoDeler=u=>glAlle(':scope>:is(i,b)',u),pzsoKol=()=>glAlle('#view .pzg .pzso').map(u=>{const h=s=>u.querySelector(':scope>'+s)?.getBoundingClientRect().height||0,S=h('.pza');return{u,S,T:S+h('.pzs'),l:u.querySelector('.pzgl')}});
const pzsoFor=()=>pzsoKol().map(x=>{if(!x.l)return x;const[T,S]=[...x.l.children].map(i=>parseFloat(x.l.style.height)-new DOMMatrix(getComputedStyle(i).transform).m42);return{...x,naa:{T,S},G:pzsoDeler(x.u).map(glGaar)}});
function pzsoGli(F){
  const N=pzsoKol(),fersk=glFersk(),o={duration:400,easing:GLSTOR};if(F.length!==N.length)return;
  N.forEach(({u,T,S},n)=>{
    const f=F[n],D=pzsoDeler(u);if(Math.abs(T-f.T)<1&&Math.abs(S-f.S)<1){if(f.l&&f.u!==u){u.append(f.l);D.forEach((e,j)=>glVidere(e,f.G[j]||[]))}return}if(!fersk)return;
    const a=f.naa||f,H=Math.max(T,a.T),l=document.createElement('u');l.className='pzgl'+(S&&T-S>=1?' to':'');l.setAttribute('aria-hidden','true');l.style.height=H+'px';l.innerHTML='<i class="pzs"></i><i class="pza"></i>';u.append(l);
    [[a.T,T],[a.S,S]].forEach(([fra,til],i)=>glSpill(l.children[i],[{transform:`translateY(${H-fra}px)`},{transform:`translateY(${H-til}px)`}],{...o,fill:'forwards'}).finished.finally(()=>l.remove()));
    for(const e of D)if(e.matches('i'))glSpill(e,[{opacity:0},{opacity:0}],o);else if(T){glSpill(e,[{transform:`translateY(${T-a.T}px)`},{transform:'none'}],o);glSpill(e,[{opacity:0},{opacity:1}],{duration:240})}
  });
}
