/* Reisen fra Lindesnes via North Cape og verden rundt. Ingen tegning.
   Kall verdenStart ved innføring. Lag verdenGrunn når dagen eller historikken
   endres. verdenTall bruker den samme historikken ved spoling og nye målinger. */
const verdenDato=k=>typeof k==='string'&&/^\d{4}-\d\d-\d\d$/.test(k)&&key(from(k))===k;
function renskVerden(s){
  const v=s.norge?.verden;if(v===undefined)return;
  if(!verdenDato(v?.fra)){delete s.norge.verden;return}
  s.norge.verden={fra:v.fra,snudd:Number.isFinite(v.snudd)&&v.snudd>=0?v.snudd:0};
}
const verdenMus=k=>verdenDato(k)&&Number.isFinite(nMus(k))?nMus(k):0;
function verdenVei(til,meter){
  let m=0;const V=[];for(const k of Object.keys(store.days).filter(k=>k<=til).sort()){
    const x=meter(k);if(x>0)V.push({k,m:m+=x})}
  return{V,m}
}
function verdenStart(idag=key(Date.now())){
  if(playing()||!verdenDato(idag)||store.norge?.verden)return;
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
    if(!Number.isFinite(m)||m<=0||skjult(n))continue;
    const c=catOf(n);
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
function verdenGrunn(idag=key(Date.now())){
  if(playing()||!verdenDato(idag))return null;
  const v=store.norge?.verden;if(!v)return null;
  const skjult=nSkjult(),meter=k=>verdenMus(k)+(verdenDato(k)&&k>=v.fra?10*verdenTid(k,store.days[k]||{},skjult):0);
  const {V,m}=verdenVei(idag,k=>k===idag?0:meter(k));
  const r=reise(0);
  for(const by of VERDENBYER.slice(1))r.P.push([by.n,r.P.at(-1)[1]+by.km]);
  return{V,m,meter,idag,r};
}
function verdenTall(g,til=g?.idag){
  if(!g||playing()||!verdenDato(til)||til>g.idag)return null;
  const {V,idag}=g,m=til===idag?g.m+g.meter(idag):nPaa(V,til);
  // Også returen fra North Cape gir ankomster på dagen musa faktisk gikk.
  const r=nStilt(g.r,Math.min(m/10,g.r.P.at(-1)[1]));
  const naar=km=>{
    const x=km*10;if(!m||x>m+1e-6)return;
    return nNaar(V,x)||idag;
  };
  return{m,r,naar,til};
}
