/* Reisen fra Lindesnes via North Cape og verden rundt. Ingen tegning.
   Kall verdenStart ved oppstart og datoskifte. Lag verdenGrunn når dagen eller historikken
   endres. verdenTall bruker den samme historikken ved spoling og nye målinger. */
// Minecraft i eksempeldataene står alltid åpent. Bare et virkelig spill skal stanse reisen.
const veSpiller=()=>!demo&&playing();
const verdenDato=k=>typeof k==='string'&&/^\d{4}-\d\d-\d\d$/.test(k)&&key(from(k))===k;
function renskVerden(s){
  const v=s.norge?.verden;if(v===undefined)return;
  if(!verdenDato(v?.fra)){delete s.norge.verden;return}
  const tid=Array.isArray(v.tid)&&v.tid.length&&v.tid.every(x=>Number.isFinite(x)&&x>=0&&x<=360)?v.tid:null;
  s.norge.verden={fra:v.fra,snudd:Number.isFinite(v.snudd)&&v.snudd>=0?v.snudd:0};
  if(Number.isInteger(v.vist)&&v.vist>0&&v.vist<=59)s.norge.verden.vist=v.vist;
  if(tid)s.norge.verden.tid=tid;
}
const verdenMus=k=>verdenDato(k)&&Number.isFinite(nMus(k))?nMus(k):0;
function verdenVei(til,meter){
  let m=0;const V=[];for(const k of Object.keys(store.days).filter(k=>k<=til).sort()){
    const x=meter(k);if(x>0)V.push({k,m:m+=x})}
  return{V,m}
}
function verdenStart(idag=key(Date.now())){
  if(veSpiller()||!verdenDato(idag))return;
  const v=store.norge?.verden;
  if(v){
    // Klokken kan ha vært stilt for langt fram da reisen startet.
    if(v.fra>idag){v.fra=idag;delete v.tid;dirty=true}
    verdenFrys(v,idag);return;
  }
  // Returen er allerede med i musemålingen. Legg den aldri til på nytt.
  const snudd=Math.max(0,verdenVei(idag,verdenMus).m/10-REISE);
  (store.norge||={}).verden={fra:idag,snudd:Math.round(snudd*100)/100};dirty=true;
}
// Spill, redigering og AI i forgrunnen måles allerede i minutter.
// Agentene i bakgrunnen får bare tid mens et annet program er i bruk.
// Flere agenter samtidig teller én gang, aldri oppå spill eller redigering.
function verdenTid(k,d,skjult){
  let min=0;const arbeid=maBiter(Object.values(d.akt||{}).filter(Array.isArray).flat()),pc=Array(24).fill(0);
  for(const [n,m] of Object.entries(d.a||{})){
    if(!Number.isFinite(m)||m<=0||skjult(n)||skjult(sammeSom(n)))continue;
    const c=catOf(sammeSom(n));
    if(c==='Spill'||c==='AI'||/^(Visual Studio Code|VS Code|Visual Studio|Cursor|IntelliJ IDEA|Rider|PyCharm|WebStorm|Android Studio|Zed)$/i.test(n))min+=m;
    else if(arbeid.length){
      let igjen=m;
      for(const [h,t] of Object.entries(d.t?.[n]||{}))if(Number.isFinite(t)&&t>0&&Number.isFinite(pc[h])&&h!=='length'){
        const del=Math.min(igjen,t);pc[h]+=del;igjen-=del}
    }
    if(min>=360)return 360;
  }
  // Timetallene består når loggRydd fjerner de nøyaktige byttene (d.f).
  // På høstdagen deler begge kl. 02 det samme minuttbudsjettet.
  if(arbeid.length){
    const start=+from(k),slutt=new Date(start);slutt.setDate(slutt.getDate()+1);
    for(let t=start;t<slutt;t+=36e5){
      const h=new Date(t).getHours(),s=(t-start)/1000;
      if(pc[h]>0){const del=Math.min(pc[h],maKutt({s,e:s+3600},arbeid)/60);min+=del;pc[h]-=del}
    }
  }
  return Math.min(360,min);
}
// v.tid er minuttene for hver dag fra v.fra, så reisen aldri går bakover når et spill slettes, skjules eller får ny type.
// I dag og i går kan bare øke. Eldre dager står fast. En dag regnes høyst hvert femte minutt.
const verdenNr=(v,k)=>Math.round((from(k)-from(v.fra))/864e5);
let verdenFrosset=null;
function verdenFrys(v,idag){
  const naa=Date.now(),f=verdenFrosset;if(f?.v===v&&f.idag===idag&&naa>=f.naa&&naa-f.naa<3e5)return;
  verdenFrosset={v,idag,naa};
  // Den siste lagrede dagen tas med, for MAYA kan ha vært lukket før den var regnet ferdig.
  const T=v.tid||[],n=verdenNr(v,idag),skjult=nSkjult();let ny=false;
  for(let i=Math.max(0,Math.min(T.length,n)-1);i<=n;i++){
    const k=pluss(v.fra,i),m=Math.ceil(verdenTid(k,store.days[k]||{},skjult)*100-1e-6)/100;
    if(m>(T[i]||0))ny=true;T[i]=Math.max(T[i]||0,m);
  }
  // Dager uten tid på slutten lagres ikke.
  while(T.at(-1)===0)T.pop();
  if(ny){v.tid=T;dirty=true}
}
function verdenGrunn(idag=key(Date.now())){
  if(veSpiller()||!verdenDato(idag))return null;
  const v=store.norge?.verden;if(!v)return null;
  const skjult=nSkjult(),tid=k=>{
    const x=v.tid?.[verdenNr(v,k)];
    return x!==undefined&&k<idag?x:Math.max(x||0,verdenTid(k,store.days[k]||{},skjult));
  },meter=k=>verdenMus(k)+(verdenDato(k)&&k>=v.fra?10*tid(k):0);
  const {V,m}=verdenVei(idag,k=>k===idag?0:meter(k));
  const r=reise(0);
  return{V,m,meter,idag,r};
}
function verdenTall(g,til=g?.idag){
  if(!g||veSpiller()||!verdenDato(til)||til>g.idag)return null;
  const {V,idag}=g,m=til===idag?g.m+g.meter(idag):nPaa(V,til);
  // Også returen fra North Cape gir ankomster på dagen musa faktisk gikk.
  const r=nStilt(g.r,Math.min(m/10,g.r.P.at(-1)[1]));
  // Bruk samme toleranse som nNaar ved summering av brøkdeler av en meter.
  if(r.igjen>0&&r.igjen<=1e-7)Object.assign(r,nStilt(g.r,r.P[Math.min(r.i+1,r.P.length-1)][1]));
  const naar=km=>{
    const x=km*10;if(!m||x>m+1e-6)return;
    return nNaar(V,x)||idag;
  };
  return{m,r,naar,til};
}
// Bruk indeksen, ikke navnet. Oslo er både et stopp i Norge og siste by.
// Globusen kan sende fra og til rett til geoInterpolate, også over datolinjen.
function verdenEtappe(t){
  if(!t||veSpiller()||t.r.km<REISE||!t.r.igjen)return null;
  const {P,i,igjen}=t.r,j=i-(P.length-VERDENBYER.length);
  const a=VERDENBYER[j],b=VERDENBYER[j+1];
  return{fra:[a.l,a.b],til:[b.l,b.b],fly:b.fly,andel:1-igjen/b.km};
}
// Første ankomst per sted, bare ved endrede data eller ny spoledato.
// Gå gjennom dagene én gang selv når mange steder er nådd.
function verdenPass(g,t){
  if(!g||!t||!t.m||veSpiller())return [];
  const skjult=nSkjult(),sett=new Set,pass=[],spill=new Map;
  const mest=k=>{if(!spill.has(k))spill.set(k,verdenSpill(k,skjult));return spill.get(k)};
  let i=0,km=REISE;
  for(const by of VERDENBYER){
    km+=by.km;
    const x=by===VERDENBYER[0]?0:km*10;
    if(x>t.m+1e-6)break;
    if(sett.has(by.land))continue;
    sett.add(by.land);
    while(i<g.V.length&&g.V[i].m+1e-6<x)i++;
    const k=g.V[i]?.k||g.idag;
    pass.push({land:by.land,by:x?by.n:t.r.P[0][0],k,spill:mest(k)});
  }
  return pass;
}
function verdenSpill(k,skjult){
    const sum=new Map;
    for(const [navn,m] of Object.entries(store.days[k]?.a||{})){
      const n=sammeSom(navn);
      if(Number.isFinite(m)&&m>0&&catOf(n)==='Spill'&&!skjult(n)&&!skjult(navn))sum.set(n,(sum.get(n)||0)+m);
    }
    const v=[...sum].sort((a,b)=>b[1]-a[1])[0]?.[0]||null;
    return v;
  }
