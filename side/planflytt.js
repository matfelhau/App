/* Planen flytter seg selv: et spill du ikke spilte på dagen sin, går til den neste ledige kvelden. Settes inn foran start.js av build.py. */
// store.planfl={d: den siste dagen som er gått gjennom, f: {dag: {spill: dagen det kom fra}}}. Det flyttes én gang. Ble det ikke spilt da heller, går det ut av planen. Ingen beskjed, og ikke et ord om det.
const PFDAG=/^\d{4}-\d\d-\d\d$/,PFLANGT=28;
function renskPlanfl(s){
  const p=s.planfl;if(p===undefined)return;if(!upObj(p)||!PFDAG.test(p.d)){delete s.planfl;return}
  const f=Object.fromEntries(Object.entries(upObj(p.f)?p.f:{}).filter(([k,T])=>PFDAG.test(k)&&upObj(T)).map(([k,T])=>[k,Object.fromEntries(Object.entries(T).filter(([,v])=>PFDAG.test(v)))]).filter(([,T])=>Object.keys(T).length));s.planfl={d:p.d,f};
}
const pfNavn=(k,x)=>{const T=store.planfl?.f?.[k];return T&&Object.keys(T).find(n=>navnene(x).includes(n))},pfFra=(k,x)=>{const n=pfNavn(k,x);return n?store.planfl.f[k][n]:''};
function pfSett(k,x,fra){const p=store.planfl,T={...p.f?.[k]},g=pfNavn(k,x);delete T[g];if(fra)T[likt(navnEkte(x.m||x.n))]=fra;const f={...p.f,[k]:T};if(!Object.keys(T).length)delete f[k];store.planfl={...p,f}}
// Dagen varer til klokka seks neste morgen, så en kveld som går over midnatt, teller.
const pfSpilt=(k,x)=>planSpilt(k,x)>=1||!!x.m&&gameSess().some(s=>s.n===x.m&&s.e>avT(k,0)&&s.s<avT(pluss(k,1),6));
// Den første dagen uten jobb, uten en avtale på kvelden og uten et annet spill. Er det ingen, holder det at kvelden er ledig.
function pfDag(x,nå=new Date){
  const fra=key(nå),K=[];for(let i=nå.getHours()<18?0:1;i<=PFLANGT;i++)K.push(pluss(fra,i));const ser=kalVises('avtale'),avt=k=>ser&&(avPaa(k).some(y=>y.d&&y.s!=='fri')||avRorer(k,avT(k,17)).length>0);
  const L=K.filter(k=>!store.pausedag?.includes(k)&&!rpPaa(k)&&!avt(k)&&!planEr(k,x)&&planPaa(k).length<DAGMAKS),hel=L.filter(k=>!(ser&&avPaa(k).some(y=>y.s==='jobb'))&&!planPaa(k).length);return hel[0]||L[0]||'';
}
function planFlytt(){
  const nå=new Date;if(!loaded||demo||playing()||venterPåFil()||avFeil==='last'||nå.getHours()<6)return;const igår=pluss(key(nå),-1),p=store.planfl;if(p?.d>=igår)return;
  // Den første gangen gjelder det bare dagen i går, og etter en lang pause høyst en uke, så gamle planer ikke kommer tilbake.
  const uke=pluss(igår,-6);let k=p?pluss(p.d,1):igår,n=0;if(k<uke)k=uke;const F=Object.fromEntries(Object.entries(p?.f||{}).filter(([d])=>d>=k));store.planfl={d:igår,f:F};
  for(;k<=igår;k=pluss(k,1)){for(const m of planSynlig(k)){const x=medNavn(m),før=pfFra(k,x);if(pfSpilt(k,x))continue;if(før||fuFinn(k,x)/* Kommer igjen neste uke av seg selv. */){planBort(k,m);n++;continue}const t=pfDag(x,nå);if(t&&planPutt(t,m,k)){if((planKl(t,m)??1440)<1020)planSettKl(t,m,null);/* Et klokkeslett på dagen gjelder ikke en kveld. */pfSett(t,x,k);n++}}}
  store.planfl={d:igår,f:Object.fromEntries(Object.entries(store.planfl.f).filter(([d])=>d>igår))};if(n){save();soft()}else dirty=true; // Ble ingenting flyttet, skrives dagen sammen med det neste minuttet.
}
// Tilbake til dagen det kom fra. Den er gått gjennom, så spillet blir stående der.
const PFDO={planfbak:t=>{
  const[k,...N]=t.split('|'),n=N.join('|'),x=medNavn(n),fra=pfFra(k,x);if(!fra||venterPåFil())return;const g=store.planfl,u=planPutt(fra,n,k);if(!u)return say(`That day has ${DAGMAKS} games already.`);pfSett(k,x,'');undone=()=>{u();store.planfl=g};save();kalGli();say(`${visX(x)} is back on ${dagNavn(fra)}.`,true)}};
