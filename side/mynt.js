/* Game Market: coins fra spilling, og alle satsene på ett sted. Settes inn etter markedet.js av build.py. */
// store.mynt={d: dagen regelen kom, u: {mandagen: {s: coins for en vanlig uke, v: minutter i en vanlig uke, d: coins hver av de sju dagene}}, ut: mandagen utbyttet sist kom, uc: true når utbyttet blir coins, ug: {spill: 'c' eller 'm'}, sett: det du har fått se (oyeblikk.js)}.
// Alt gjelder fra midnatt etter d. En uke har bare én inntekt, og den kan bare vokse mot taket sitt, så verken gjenåpning eller en sikkerhetskopi gir den to ganger.
const GM={
  ANDELER:2,BUNN:30,        // en vanlig uke gir coins til to andeler av et typisk spill du spiller, og en andel regnes aldri under 30 coins
  MIN:120,EKSTRA:.25,       // en vanlig uke er minst to timer. Mer enn det gir en fjerdedel, opp til det dobbelte, og så ingenting mer den uken
  VANE:2,HALV:30,           // en uke teller aldri mer enn det dobbelte når det vanlige regnes ut. Halveringstiden er 30 dager
  UTB:.0025,UTBTILL:.0075,  // utbytte per uke: 0,25 % på alt, og opptil 0,75 % til når du spilte det like mye som vanlig
  UTBKL:6,UTBMIN:20,       // det kommer mandag kl. 06:00. Et spill du nesten aldri spiller, må ha 20 minutter for hele tillegget
  // Firmaet (firma.js). Nivå 1 av en bedrift koster 1000, og hvert nivå 1,6 ganger det forrige. Uken gir 2,5 % av alt den har kostet når du spiller spillet som vanlig, og 0,5 % når du ikke spiller det. Mer spilling gir aldri mer.
  FI:{PRIS:1000,VEKST:1.6,MAKS:10,UKE:.025,STILLE:.005,SALG:.5, // halvparten tilbake når du selger
    HK:[0,3000,6000,12000,24000],TOMT:[2,3,5,7,9],FOLK:[1,2,3,3,3],LONN:.005}}; // hovedkontoret: prisen, tomtene og plassen til folk på hvert nivå. Lønnen er 0,5 % av beløpet i uken
const myPaa=k=>typeof store.mynt?.d==='string'&&k>store.mynt.d;
// Full verdi til en vanlig uke, en fjerdedel til det dobbelte. Den samme regelen gjelder for coins og kurs.
const myTell=(x,U)=>Math.min(x,U)+GM.EKSTRA*Math.max(0,Math.min(x-U,U));
const myMin=k=>mins(dgSiden(k),'c:Spill')-add(Object.keys(NETTSPILL).map(n=>catOf(n)==='Spill'?store.days[k]?.a?.[n]||0:0)),myRund=x=>Math.round(x*100)/100,myNed=x=>Math.floor(x*100+1e-4)/100; // myNed når tallet er det du har, så saldoen aldri havner under null
let myEndret=0; // går opp når en inntekt endres, så summene under regnes på nytt
/* ---------- Uken ---------- */
// Medianen av prisene, der spillene veier like mye som du har spilt dem de siste 28 dagene.
function myTypisk(K,GG,i){
  const L=[];for(const[g,G]of GG){if(catOf(g)!=='Spill')continue;let m=0;for(let j=Math.max(0,i-28);j<i;j++)m+=G.M[j]||0;if(m>=1)L.push([i&&K.get(g)[i-1]||BK.NY,m])}
  L.sort((a,b)=>a[0]-b[0]);const alt=add(L.map(x=>x[1]));let s=0;for(const[p,m]of L){s+=m;if(s>=alt/2)return Math.max(GM.BUNN,p)}return GM.BUNN;
}
// Minuttene i en uke, regnet som om PC-en var på alle dagene, og hvor mange dager den var på.
function myUkeMin(k,n){let m=0,på=0;for(let j=0;j<n;j++){const q=pluss(k,j);if(has(store.days,q)){på++;m+=myMin(q)}}return[m,på]}
function myVanlig(mon,k){
  const f=Object.keys(store.mynt.u).filter(q=>q<mon).sort().at(-1);if(!f){const[m,på]=myUkeMin(pluss(k,-28),28);return m/Math.max(7,på)*7}
  const v=store.mynt.u[f].v,[m,på]=myUkeMin(f,7);return på?v+(1-2**(-på/GM.HALV))*(Math.min(m/på*7,GM.VANE*Math.max(GM.MIN,v))-v):v;
}
// Kalles for hver dag prisene regnes ut, før noen handler. Første gang låses det uken gir. Så regnes dagen ut, for denne uken og den forrige.
const myFriske=new Set;
function myDag(K,GG,D,i){
  if(!D[i].ny)return;const k=D[i].k,mon=mandag(+from(k)),U=store.mynt.u;
  if(!has(U,mon)){U[mon]={s:myRund(GM.ANDELER*myTypisk(K,GG,i)),v:myRund(myVanlig(mon,k)),d:[0,0,0,0,0,0,0]};myFriske.add(mon);myEndret++;dirty=true}
  if(loPaa(k)&&!(U[mon].b>0)){U[mon].h=myRund(loVanlig(mon,k));U[mon].b=myRund(LO.UKE*loPris(K,GG,i)/Math.max(LO.MINUKE,U[mon].h));myEndret++;dirty=true}
  if(mon<pluss(mandag(Date.now()),-7)&&!myFriske.has(mon))return;
  const u=U[mon],j=dgSiden(mon)-dgSiden(k),v=loPaa(k)?u.b*loTimer(k):Math.max(0,Math.min(myAv(mon,k,myMin(k)),u.s*(1+GM.EKSTRA)-add(u.d.filter((_,q)=>q!==j))));if(v>u.d[j]+.005){u.d[j]=myRund(v);myEndret++;dirty=true}
}
// Det m minutter gir på dagen k, når resten av uken er som den er.
function myAv(mon,k,m){const u=store.mynt.u[mon],V=Math.max(GM.MIN,u.v);let w=0;for(let q=mon;q<k;q=pluss(q,1))if(myPaa(q))w+=myMin(q);return u.s*(myTell(w+m,V)-myTell(w,V))/V}
const myDagen=k=>store.mynt?.u?.[mandag(+from(k))]?.d[(from(k).getDay()+6)%7]||0;
// Hvor mye av dagens coins som var kommet på et klokkeslett. økt gir øktene til et spill.
function myTid(k,økt){
  const alt=myDagen(k);if(!alt)return()=>0;const F=Object.keys(store.days[k]?.a||{}).filter(g=>catOf(g)==='Spill'&&!nettSp(g)).map(g=>dagBit(g,k,økt(g))),mon=mandag(+from(k)),av=T=>myAv(mon,k,add(F.map(f=>f(T)))),hele=av(+from(pluss(k,1)));
  return T=>hele>0?alt*Math.min(1,av(T)/hele):alt;
}
/* ---------- Summen ---------- */
let myMinne={};
// Alt du har fått for å spille, i dagene som begynte før til.
function myInn(til=Infinity,s=store){
  const m=s.mynt;if(!m?.u)return 0;
  if(myMinne.m!==m||myMinne.v!==myEndret){let sum=0;const L=[];for(const w of Object.keys(m.u).sort())m.u[w].d.forEach((c,j)=>{if(c)L.push([+from(pluss(w,j)),sum+=c])});myMinne={m,v:myEndret,L}}
  const L=myMinne.L;if(til===Infinity)return L.at(-1)?.[1]||0;let a=0,b=L.length;while(a<b){const i=a+b>>1;if(L[i][0]<til)a=i+1;else b=i}return a?L[a-1][1]:0;
}
const myUka=()=>{const u=store.mynt?.u?.[mandag(Date.now())];return u?add(u.d):0};
// Lønnen (lonn.js) begynner midnatt etter l. Den settes én gang og flyttes aldri.
function myStart(nå=Date.now()){if(demo||!loaded)return;if(!store.mynt){store.mynt={d:key(nå),u:{}};dirty=true}if(!store.mynt.l){store.mynt.l=key(nå);dirty=true}if(!store.mynt.ms){store.mynt.ms=key(nå);dirty=true}}
function renskMynt(s){
  const m=s.mynt,obj=o=>o&&typeof o==='object'&&!Array.isArray(o),dag=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d),tall=Number.isFinite;if(m===undefined)return;if(!obj(m)||!dag(m.d)){delete s.mynt;return}
  const U=Object.entries(obj(m.u)?m.u:{}).filter(([k,u])=>dag(k)&&mandag(+from(k))===k&&obj(u)&&tall(u.s)&&u.s>0&&tall(u.v)&&u.v>=0&&Array.isArray(u.d)&&u.d.length===7&&u.d.every(c=>tall(c)&&c>=0)).map(([k,u])=>[k,{s:u.s,v:u.v,d:[...u.d],...(tall(u.b)&&u.b>0&&tall(u.h)&&u.h>=0?{b:u.b,h:u.h}:{})}]);
  s.mynt={d:m.d,...(dag(m.l)?{l:m.l}:{}),...(dag(m.ms)?{ms:m.ms}:{}),u:Object.fromEntries(U),...(dag(m.ut)?{ut:m.ut}:{}),...(m.uc===true?{uc:true}:{}),...(obj(m.sett)&&tall(m.sett.n)?{sett:{u:dag(m.sett.u)?m.sett.u:'',n:Math.max(0,Math.min(7,Math.floor(m.sett.n)))}}:{}),...(obj(m.ug)&&Object.values(m.ug).some(v=>v==='c'||v==='m')?{ug:Object.fromEntries(Object.entries(m.ug).filter(([,v])=>v==='c'||v==='m'))}:{})};
}
/* ---------- Store tall ---------- */
// 9,950, så 12.4K, 1.3M og 2.1B.
const mtal=v=>{if(v<0){const t=mtal(-v);return t==='0'?t:'−'+t}const a=v;if(a<9999.5)return nf(v);const[d,b]=a<999950?[1e3,'K']:a<999.95e6?[1e6,'M']:[1e9,'B'],x=v/d;return nf(x,x<100?1:0)+b},mtFl=v=>{const n=Math.round(v);return Math.abs(n)<1e4?fl(n,'coin').replace('-','−'):`${mtal(v)} coins`};
// Neste jevne tall oppover: 1, 2 eller 5 og så nuller.
const myTrinn=v=>{const t=10**Math.floor(Math.log10(Math.max(1e-9,v)));return[1,2,5,10].map(x=>x*t).find(x=>x>=v-1e-9)};
