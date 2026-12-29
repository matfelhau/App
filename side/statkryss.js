/* Tall som krysser to ting MAYA alt måler, til All stats: musikken i hvert spill, og hva du gjør når du setter deg ved PC-en. Bare utregning, ingenting lagres. Settes inn foran start.js av build.py. */
/* ---------- Musikken i ett spill ---------- */
// Samme regler som «While you play» på Music: en sang er hørt når minst MSFULL sekunder av den gikk mens spillet var i gang, og pausene i økta er ikke med.
function kryMusikk(n){
  if(!store.lytt?.length||!store.sess.some(s=>s.n===n))return[];const X=maAktive(store.sess),P=X.length?msAlle():[],H=[],S=new Map,A=new Map,u=mandag(Date.now());
  for(const x of P){let m=0;maKutt(x,X,(a,b,g)=>{if(g===n)m+=b-a});if(m<=0)continue;const full=m>=MSFULL;H.push([x.k,m/60,full?1:0]);
    if(x.ar){const a=A.get(x.ar)||{x,m:0};a.m+=m;A.set(x.ar,a)}
    if(full){const q=S.get(x.i);if(q)q[1]++;else S.set(x.i,[x,1])}}
  if(!H.length)return[];
  const ant=H.map(h=>[h[0],h[2]]),sang=stsStoerst([...S.values()],q=>q[1]),art=stsStoerst([...A.values()],a=>a.m),x=sang?.[0],uke=H.some(h=>h[0]>=u);
  return[spTall('hoert','Songs heard','tall',ant,{teller:uke,sok:'music'}),spTall('musikk','With music on','tid',H,{teller:uke,sok:'listened time'}),
    ...(sang?.[1]>1?[spRad('sangen','Song you play the most here','tall',x.t,H,{naar:{tekst:fl(sang[1],'play')},gaa:x.a?stmAdr(sangAdr(x.a,x.t)):undefined,sok:'favourite music'})]:[]),...(art?[spRad('artisten','Artist you play the most here','tall',art.x.a,H,{naar:{tekst:dur(art.m/60)},gaa:stmAdr(artAdr(art.x.a)),sok:'favourite music'})]:[])];
}
/* ---------- Når du setter deg ---------- */
// Fra du begynte å bruke PC-en til det første spillet, samme kveld. Dager uten spill er ikke med, og natten til kl. 04 hører til dagen før, som i pcSpenn.
function kryStart(B){
  const S=gameSess().filter(s=>s.e>s.s).sort((a,b)=>a.s-b.s),skj=nSkjult(),T=[],F=new Map,L=new Map,D=[];let i=0;
  for(const{k}of B){const p=pcSpenn(-until(k));if(!p||p[1]-p[0]>=864e5)continue;while(i<S.length&&S[i].s<p[0]-6e4)i++;const Q=[];for(let j=i;j<S.length&&S[j].s<=p[1];j++)Q.push(S[j]);if(!Q.length)continue;
    D.push([k]);T.push([k,Math.max(0,Q[0].s-p[0])/6e4,Q[0].n]);const pl=(M,n)=>{if(!skj(n))M.set(n,(M.get(n)||0)+1)};pl(F,Q[0].n);pl(L,Q.at(-1).n)}
  // Midten av alle, for én dag med jobb foran spillet skal ikke flytte tallet mye.
  const mid=Q=>{const V=Q.map(q=>q[1]).sort((a,b)=>a-b);return V[V.length>>1]??null},rask=T.map(([k,m,n])=>skj(n)?[k,m]:[k,m,n]),topp=(id,navn,M,sok)=>{const q=rank(M)[0];return q&&D.length>=3&&q[1]>1?[spRad(id,navn,'tall',vis(q[0]),D,{naar:{tekst:fl(q[1],'day')},sok})]:[]};
  return{id:'start',navn:'When you sit down',rader:T.length?[spAv('foerspill','Usual time before a game','tid',T,mid,{sok:'start first median'}),spRekord('raskest','Quickest to a game','tid',rask,{best:'min',sok:'start first record'}),...topp('foerst','Usual first game',F,'start open'),...topp('sist','Usual last game',L,'end night')]:[]};
}
// Det lengste stykket i ett program uten å bytte. Er du tilbake innen ett minutt, er det det samme stykket (loggForan). Spill har sin egen rekord, økta.
function kryLengst(B){
  const skj=nSkjult(),D=[];for(const{k,d}of B){if(!d.f)continue;let b=0,n='';for(const g in d.f){const L=d.f[g];if(!Array.isArray(L)||['Spill',HIDE].includes(catOf(g))||skj(g))continue;for(let i=0;i+1<L.length;i+=2)if(L[i+1]-L[i]>b){b=L[i+1]-L[i];n=g}}if(b>=60)D.push([k,b/60,n])}
  return D.length?[spRekord('lengstprog','Longest in one program','tid',D,{sok:'focus without switching apps'})]:[];
}
