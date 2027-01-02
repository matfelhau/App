/* Et spill fast hver uke: «Every Wednesday» legger spillet på alle onsdagene, og utenom kveldene du jobber. Settes inn foran kalstrek.js av build.py. */
// store.fastuke={'3|valheim': {n: spillet, d: ukedagen (0 er søndag), s: dagen du trykket, m: minutter, kl: minutter etter midnatt, f: {dagen det skulle vært: dagen det står på}}}.
// Dagene står i den vanlige planen (store.spilldag), så de kan dras, få en annen tid og tas bort som alle andre. Det du har flyttet eller tatt bort selv, røres aldri igjen. Ingen varsler.
const FUUKER=26,FURE=/^\d{4}-\d\d-\d\d$/;
function renskFastuke(s){
  if(s.fastuke===undefined)return;const ut={};
  if(upObj(s.fastuke))for(const r of Object.values(s.fastuke).slice(0,40)){
    if(!upObj(r)||typeof r.n!=='string'||!r.n||r.n.length>200||!Number.isInteger(r.d)||r.d<0||r.d>6||!FURE.test(r.s))continue;
    ut[`${r.d}|${likt(r.n)}`]={n:r.n,d:r.d,s:r.s,...(Number.isInteger(r.m)&&r.m>=30&&r.m<=UPMAKS?{m:r.m}:{}),...(Number.isInteger(r.kl)&&r.kl>=0&&r.kl<1440?{kl:r.kl}:{}),f:Object.fromEntries(Object.entries(upObj(r.f)?r.f:{}).filter(([k,v])=>FURE.test(k)&&(v===''||FURE.test(v))))}}
  if(Object.keys(ut).length)s.fastuke=ut;else delete s.fastuke;
}
// Regelen et spill på en dag hører til: dagen er satt av den, eller er den samme ukedagen.
const fuFinn=(k,x)=>{const L=Object.entries(store.fastuke||{}).filter(([,r])=>navnene(x).includes(likt(r.n)));return(L.find(([,r])=>Object.values(r.f).includes(k))||L.find(([,r])=>r.d===from(k).getDay()&&k>=r.s))?.[0]||''};
const fuUkedag=d=>fmt(from(pluss('2027-01-03',d)),{weekday:'long'});
// Jobb som tar kvelden. Er du ferdig før klokka seks, er kvelden ledig.
const fuJobb=k=>kalVises('avtale')&&(avPaa(k).some(y=>y.d&&y.s==='jobb')||avRorer(k,avT(k,18),avT(k,23)).some(y=>y.s==='jobb'));
const fuTilstand=()=>({spilldag:store.spilldag,spilltid:store.spilltid,spillkl:store.spillkl,fastuke:store.fastuke});
// Setter dagene som kommer. Den samme uka får en ny dag når vaktene endres, høyst to dager fram. Er det jobb alle tre kveldene, hoppes uka over. Gir true når noe ble endret.
function fuFyll(){
  const idag=key(Date.now()),slutt=pluss(idag,7*FUUKER);let endret=false;
  for(const[id,r]of Object.entries(store.fastuke||{})){
    const x=medNavn(r.n),f={...r.f};let ny=false;for(const b in f)if(b<pluss(idag,-7)){delete f[b];ny=true}
    for(let b=r.s<pluss(idag,-2)?pluss(idag,-2):r.s;b<=slutt;b=pluss(b,1)){
      if(from(b).getDay()!==r.d)continue;const naa=f[b];if(naa===''||naa&&(naa<idag||!planEr(naa,x))||!naa&&b<idag)continue;
      const til=[0,1,2].map(i=>pluss(b,i)).find(k=>k>=idag&&(k===naa||!planEr(k,x)&&planPaa(k).length<DAGMAKS)&&!fuJobb(k))||'';if(til===(naa||''))continue;
      if(!til){planBort(naa,r.n);delete f[b]}else{if(!planPutt(til,r.n,naa||''))continue;if(!naa){if(r.m)planSettTid(til,r.n,r.m);if(r.kl!==undefined)planSettKl(til,r.n,r.kl)}f[b]=til}ny=true}
    if(ny){store.fastuke={...store.fastuke,[id]:{...r,f}};endret=true}}
  return endret;
}
// Hvert minutt, sammen med resten av planen. Kan ikke kalenderen leses, blir alt stående.
function fuTikk(){if(!store.fastuke||!loaded||demo||playing()||venterPåFil()||avFeil==='last')return;if(fuFyll()){save();soft()}}
function fuBytt(k,n){
  if(venterPåFil())return;const x=medNavn(n),id=fuFinn(k,x),g=fuTilstand();let d=from(k).getDay();
  if(id){const r=store.fastuke[id],F={...store.fastuke},idag=key(Date.now());d=r.d;for(const q of Object.values(r.f))if(q&&q!==k&&q>=idag&&planEr(q,x))planBort(q,n);delete F[id];store.fastuke=Object.keys(F).length?F:undefined}
  else{const ekte=navnEkte(x.m||x.n),m=planTid(k,n),kl=planKl(k,n);/* Har du selv satt det på en kveld du jobber, blir det der. */store.fastuke={...store.fastuke,[`${d}|${likt(ekte)}`]:{n:ekte,d,s:k,...(m?{m}:{}),...(kl===null?{}:{kl}),f:{[k]:fuJobb(k)?'':k}}};fuFyll()}
  undone=tilFør(g);save();return[visX(x),fuUkedag(d),!id];
}
const fuSi=([n,d,paa])=>say(paa?`${n} is planned every ${d}.`:`${n} is no longer planned every ${d}.`,true);
const fuKnapp=(k,x,n)=>{const id=fuFinn(k,x);return`<button class="bt ukefast" data-do="fastuke" data-id="${esc(k+'|'+n)}" aria-pressed="${!!id}">${ic('repeat')}Every ${fuUkedag(id?store.fastuke[id].d:from(k).getDay())}</button>`};
const FUDO={fastuke:t=>{const i=t.indexOf('|'),r=fuBytt(t.slice(0,i),t.slice(i+1));if(r){kalGli();fuSi(r)}}};
