/* Tallene om musikk på All stats: lytting, sanger, artister, album og sjangere. Eies av Team Diktering. Bare utregning, allstat.js tegner. Formatet står i samordning/stats-bygging.md. Settes inn foran start.js av build.py. */
// Reglene er de samme som på Music: avspillingene er de i msAlle(), en sang er spilt når den er hørt i minst MSFULL sekunder, og alt som er hørt, er med i tiden.
const stmTalt=x=>x.m>=MSFULL,stmMin=P=>add(P.map(x=>x.m))/60,stmLen=s=>{const t=Math.round(s),h=Math.floor(t/3600),m=Math.floor(t/60)%60;return(h?h+':'+p2(m):m)+':'+p2(t%60)};
const stmNavn=x=>x.a?`${x.t}, ${x.a}`:x.t,stmBilde=(a,al='')=>al?omsl(a,al,'app'):artBolge(sjNokkel(a),'app'),stmSang=x=>({ikon:x.al?omsl(x.a,x.al,'app'):stmBilde(x.a),tekst:x.t});
// Timen på klokka, husket for hvert kvarter, for det er mange sanger i samme kvarter og tidssoner som er en halv time forskjøvet.
const stmKlokke=()=>{const M=new Map;return t=>{const q=Math.floor(t/900);let h=M.get(q);if(h===undefined)M.set(q,h=new Date(q*9e5).getHours());return h}};
const stmNatt=x=>new Date(x.s*1e3).getHours()<5,stmAdr=h=>h.slice(1);
// Verdien i hver måned fra den første sangen. En måned uten måling og uten musikk er null, og en målt måned uten musikk er 0.
function stmMaaneder(P){
  let M=null,maalt=null;return f=>()=>{
    if(!M){M=stsSamlet(P,x=>x.k);maalt=new Set(datoRekke().filter(maaltDag).map(k=>k.slice(0,7)))}
    return P.length?stsMaaneder(P[0].k,m=>M.has(m)?f(M.get(m)):maalt.has(m)?f([]):null):[]};
}
// Den sangen som ble spilt flest ganger på én dag: {n: ganger, x: avspillingen}. Avspillingene ligger dag for dag.
function stmMestDag(P){let k='',M=null,b=null;for(const x of P)if(stmTalt(x)){if(x.k!==k){k=x.k;M=new Map}const n=(M.get(x.i)||0)+1;M.set(x.i,n);if(!b||n>b.n)b={n,x}}return b}
// Den samme sangen om igjen, uten en annen sang eller mer enn en time imellom.
function stmPaaRad(P){let r=null,b=null;for(const x of P){if(!stmTalt(x))continue;r=r&&r.x.i===x.i&&x.s-r.til<3600?{n:r.n+1,x,til:x.e}:{n:1,x,til:x.e};if(!b||r.n>b.n)b=r}return b}
// Dager på rad med minst én sang. En dag uten måling vet vi ikke noe om, og den bryter. Dagen i dag bryter ikke før den er over.
function stmRekke(P){
  const D=[...new Set(P.filter(stmTalt).map(x=>x.k))],nå=key(Date.now());let r=0,b=0,slutt='',f='';
  for(const k of D){r=f&&pluss(f,1)===k?r+1:1;f=k;if(r>=b){b=r;slutt=k}}return{b,slutt,naa:b>1&&(slutt===nå||slutt===pluss(nå,-1))};
}
const stmDager=P=>{const M=new Map;for(const x of P)M.set(x.k,(M.get(x.k)||0)+x.m/60);return[...M]};
// Den lengste tiden mellom to dager du hørte på den samme artisten.
function stmIgjen(P){const S=new Map;let b=null;for(const x of P){if(!x.ar)continue;const f=S.get(x.ar);if(f!==x.k){if(f){const d=until(x.k)-until(f);if(!b||d>b.d)b={d,x}}S.set(x.ar,x.k)}}return b}
function stmHopp(){const L=[];for(const k of datoRekke()){const h=store.days[k].hs;if(h){const v=add(Object.values(h));if(v)L.push({k,v})}}return L}
function stmLytting(P,U,T,V){
  const siden=P[0].k,mnd=stmMaaneder(P),R=[],antall=L=>L.filter(stmTalt).length,natt=L=>L.filter(x=>stmTalt(x)&&stmNatt(x)).length,rekord=(id,navn,f,sok)=>{const b=f(P),u=f(U);if(b?.n>1)R.push({id,navn,v:b.n,f:'tall',uke:u?.n||0,siden,naar:{...stmSang(b.x),k:b.x.k},mnd:mnd(L=>{const m=f(L);return m?[m.n,{...stmSang(m.x),k:m.x.k}]:0}),gaa:b.x.a?stmAdr(sangAdr(b.x.a,b.x.t)):undefined,sok})};
  R.push({id:'sanger',navn:'Songs played',v:T.n,f:'tall',uke:V.n,pluss:true,siden,mnd:mnd(antall),sok:'plays music'},{id:'tid',navn:'Time listened',v:T.m/60,f:'tid',uke:V.m/60,pluss:true,siden,mnd:mnd(stmMin),sok:'hours music'});
  const topp=stsStoerst(stmDager(P),d=>d[1]);R.push({id:'mest-dag',navn:'Most in one day',v:topp[1],f:'tid',uke:Math.max(0,...stmDager(U).map(d=>d[1])),siden,naar:{k:topp[0]},mnd:mnd(L=>{const t=stsStoerst(stmDager(L),d=>d[1]);return t?[t[1],{k:t[0]}]:0}),sok:'longest day record music'});
  const r=stmRekke(P);if(r.b)R.push({id:'rad',navn:'Days in a row',v:r.b,f:'tall',uke:stmRekke(U).b,siden,naar:stsNaar(r),mnd:mnd(L=>stmRekke(L).b),sok:'streak record music'});
  rekord('sang-dag','Most plays of one song in a day',stmMestDag,'record repeat');rekord('om-igjen','Same song in a row',stmPaaRad,'on repeat loop record');
  R.push({id:'natt',navn:'Songs after midnight',v:natt(P),f:'tall',uke:natt(U),pluss:true,siden,mnd:mnd(natt),sok:'late night'});
  const H=Array(24).fill(0),kl=stmKlokke();for(const x of P)for(let t=x.s,e=x.s+x.m;t<e;){const n=Math.min(e,(Math.floor(t/900)+1)*900);H[kl(t)]+=n-t;t=n}
  if(T.m>=3600)R.push({id:'time',navn:'Favourite hour',v:H.indexOf(Math.max(...H))*60,f:'kl',siden,sok:'time of day music'});
  return R;
}
/* ---------- Mens du spiller ---------- */
// En sang er hørt i et spill når minst MSFULL sekunder av den gikk mens spillet var i gang. Pausene i økta er ikke med, som ellers på Music.
function stmSpill(P){
  const X=maAktive(store.sess),L=[],G=new Map,M=new Map;for(const x of X.length?P:[]){
    let A=null,m=0;maKutt(x,X,(a,b,n)=>{A||=new Map;A.set(n,(A.get(n)||0)+b-a);m+=b-a});if(m)M.set(x.k.slice(0,7),(M.get(x.k.slice(0,7))||0)+m);if(m<MSFULL)continue;L.push(x);
    for(const[n,s]of A)if(s>=MSFULL){const g=G.get(n)||{n,v:0,S:new Map};g.v++;const q=g.S.get(x.i);if(q)q[1]++;else g.S.set(x.i,[x,1]);G.set(n,g)}
  }
  return{X,L,M,G:[...G.values()].sort((a,b)=>b.v-a.v)};
}
// Minuttene med kode i hver måned, med samme regel som msImens: spill går foran.
function stmKode(P,X){
  const M=new Map;for(const[k,D]of Map.groupBy(P,x=>x.k)){const T=[...maKoding(k,D).values()].flatMap(o=>o.T);if(!T.length)continue;const U=maBiter(T);let s=0;for(const x of D)s+=maLedig(x,U,X);M.set(k.slice(0,7),(M.get(k.slice(0,7))||0)+s)}return M;
}
function stmImens(P,U){
  const siden=P[0].k,mnd=stmMaaneder(P),S=stmSpill(P),u=mandag(Date.now()),J=msImens(U),I=msImens(P),R=[],per=f=>()=>{const M=f();return mnd(()=>0)().map(([m,v])=>[m,v===null?null:M(m)])};if(I.spill>=60){
    R.push({id:'i-spill',navn:'Songs heard in games',v:S.L.length,f:'tall',uke:S.L.filter(x=>x.k>=u).length,pluss:true,siden,mnd:per(()=>{const M=stsSamlet(S.L,x=>x.k);return m=>M.get(m)?.length||0}),sok:'gaming music'},
      {id:'tid-spill',navn:'Listened while gaming',v:I.spill/60,f:'tid',uke:J.spill/60,pluss:true,siden,mnd:per(()=>m=>(S.M.get(m)||0)/60),sok:'music games hours'})}
  if(I.kode>=60)R.push({id:'tid-kode',navn:'Listened while coding',v:I.kode/60,f:'tid',uke:J.kode/60,pluss:true,siden,mnd:per(()=>{const M=stmKode(P,S.X);return m=>(M.get(m)||0)/60}),sok:'music claude code'});
  return{id:'imens',navn:'While you play',rader:R,soyler:S.G.map(g=>{const x=stsStoerst([...g.S.values()],q=>q[1])[0];return{n:g.n,v:g.v,f:'tall',til:{navn:x.t,get ikon(){return stmSang(x).ikon}}}})};
}
/* ---------- Listene ---------- */
// Sanger, artister og album står etter hvor mange ganger, for det er tallet som vises. Sjangrene står etter tid, som på Music. Bildene lages først når de skal vises.
function stmArtister(P,T,V){
  const siden=P[0].k,b=stmIgjen(P);return{id:'artister',navn:'Artists',alle:T.A.length,rader:[{id:'artister',navn:'Different artists',v:T.A.length,f:'tall',uke:V.A.length,siden,mnd:stmMaaneder(P)(L=>new Set(L.map(x=>x.ar).filter(Boolean)).size),sok:'how many artists'},
    ...(b?.d>=7?[{id:'igjen',navn:'Longest before you came back',v:b.d,f:'dager',siden,naar:{ikon:stmBilde(b.x.a),tekst:b.x.a,k:b.x.k},sok:'artist break'}]:[])],
    bilder:[...T.A].sort((a,b)=>b.c-a.c||b.m-a.m).map(a=>({navn:a.n,v:a.c,f:v=>fl(v,'play'),gaa:stmAdr(artAdr(a.n)),get bilde(){return stmBilde(a.n)}}))};
}
function stmSanger(P,T,V){
  const siden=P[0].k,mnd=stmMaaneder(P),S=store.lytt||[],R=[{id:'ulike',navn:'Different songs',v:T.S.length,f:'tall',uke:V.S.length,siden,mnd:mnd(L=>msSum(L).S.length),sok:'how many unique songs'}];
  const en=T.S.filter(s=>s.c===1).length;if(T.S.length)R.push({id:'en-gang',navn:'Heard only once',v:en,f:'tall',siden,sok:'songs played once'});
  const L=T.S.map(s=>({...s,l:S[s.i]?.[2]||0})).filter(s=>s.l>0),lengde=(id,navn,s,sok)=>R.push({id,navn,v:s.l,f:stmLen,siden,naar:{...stmSang(s),tekst:stmNavn(s)},sok});
  if(L.length>1){R.push({id:'snitt',navn:'Average song',v:add(L.map(s=>s.l))/L.length,f:stmLen,siden,sok:'length minutes song'});lengde('lengst','Longest song',stsStoerst(L,s=>s.l),'length record');lengde('kortest','Shortest song',stsStoerst(L,s=>-s.l),'length record')}
  // Hørt ut er å høre minst ni tideler. Bare avspillinger av sanger der lengden er kjent, er med.
  const ut=Q=>{let n=0,t=0;for(const x of Q){const l=S[x.i]?.[2];if(!(l>0)||!stmTalt(x))continue;t++;if(x.m>=l*.9)n++}return t?n/t*100:null},u=mandag(Date.now());
  if(ut(P)!==null)R.push({id:'ut',navn:'Heard to the end',v:ut(P),f:'pst',uke:ut(P.filter(x=>x.k>=u))??undefined,siden,mnd:mnd(ut),sok:'finished songs percent'});
  const H=stmHopp();if(H.length){const M=stsSamlet(H,h=>h.k),sum=L=>add(L.map(h=>h.v));R.push({id:'hopp',navn:'Skipped before halfway',v:sum(H),f:'tall',uke:sum(H.filter(h=>h.k>=u)),pluss:true,siden:H[0].k,mnd:()=>mnd(()=>0)().filter(([m])=>m>=H[0].k.slice(0,7)).map(([m,v])=>[m,M.has(m)?sum(M.get(m)):v]),sok:'songs skips'})}
  return{id:'sangene',navn:'Songs',alle:T.S.length,rader:R,liste:T.S.map(s=>({navn:s.t,under:s.a,v:s.c,f:v=>fl(v,'play'),gaa:s.a?stmAdr(sangAdr(s.a,s.t)):undefined,get ikon(){return stmSang(s).ikon}}))};
}
function stmAlbum(P,U){
  const samle=P=>{const M=new Map;for(const x of P){if(!x.al||!x.ar)continue;const k=x.ar+'\n'+likN(x.al),r=M.get(k)||{a:x.a,al:x.al,m:0,c:0};r.m+=x.m;if(stmTalt(x))r.c++;M.set(k,r)}return[...M.values()].sort((a,b)=>b.c-a.c||b.m-a.m)},A=samle(P);
  return{id:'album',navn:'Albums',alle:A.length,rader:A.length?[{id:'album',navn:'Different albums',v:A.length,f:'tall',uke:samle(U).length,siden:P[0].k,mnd:stmMaaneder(P)(L=>samle(L).length),sok:'how many records'}]:[],
    bilder:A.map(r=>({navn:r.al,v:r.c,f:v=>fl(v,'play'),gaa:stmAdr(albAdr(r.a,r.al)),get bilde(){return stmBilde(r.a,r.al)}}))};
}
function stmSjanger(P,U){
  const G=sjSum(P);if(G.kjent<60)return{id:'sjangere',navn:'Genres',rader:[]};const navn=new Map(P.map(x=>[x.ar,x.a]));
  return{id:'sjangere',navn:'Genres',alle:G.L.length,rader:[{id:'sjangere',navn:'Different genres',v:G.L.length,f:'tall',uke:sjSum(U).L.length,siden:P[0].k,mnd:stmMaaneder(P)(L=>sjSum(L).L.length),sok:'how many genres'}],liste:G.L.map(g=>({navn:sjNavn(g.g),under:rank(g.A).slice(0,2).map(([k])=>navn.get(k)).join(', '),v:g.m/60,f:'tid'}))};
}
// Bare når mer enn én app er brukt, for ellers er tallet det samme som tiden øverst.
function stmApper(){
  const M=new Map,S=store.lytt||[];for(const k of datoRekke()){const L=store.days[k].ly;for(let i=0;L&&i+2<L.length;i+=3)if(S[L[i]]?.[0]){const n=lyAppen({ap:S[L[i]][4]});M.set(n,(M.get(n)||0)+L[i+2]/60)}}
  return{id:'apper',navn:'Where you listen',rader:[],soyler:M.size>1?rank(M).map(([n,v])=>({navn:n,ikon:ico(n),v,f:'tid'})):[]};
}
/* ---------- Til rammen ---------- */
function stmRegn(){
  const P=msAlle();if(!P.length)return[];const u=mandag(Date.now()),U=P.filter(x=>x.k>=u),T=msSum(P),V=msSum(U);
  return[{id:'lytting',navn:'Listening',rader:stmLytting(P,U,T,V)},stmImens(P,U),stmArtister(P,T,V),stmSanger(P,T,V),stmAlbum(P,U),stmSjanger(P,U),stmApper()];
}
function stmForside(){
  const P=msAlle(),T=msSum(P);if(!T.n)return null;
  return{v:T.n,f:'tall',enhet:T.n===1?'song':'songs',under:`${dur(T.m/60)}, from ${fl(T.A.length,'artist')}`,topp:T.S.slice(0,3).map(s=>({navn:s.t,under:s.a,bilde:stmSang(s).ikon,v:fl(s.c,'play'),...(s.a?{artist:s.a,gaa:stmAdr(artAdr(s.a))}:{})}))};
}
STATOMR.music={regn:v=>v?[]:stmRegn(),forside:stmForside};
