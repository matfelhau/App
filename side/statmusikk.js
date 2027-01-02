/* Tallene om musikk på All stats: lytting, sanger, artister, album og sjangere. Eies av Team Diktering. Bare utregning, allstat.js tegner. Formatet står i samordning/stats-bygging.md. Settes inn foran start.js av build.py. */
// Reglene er de samme som på Music: avspillingene er de i msAlle(), en sang er spilt når den er hørt i minst MSFULL sekunder, og alt som er hørt, er med i tiden.
// Avspillingene står i kolonner og ikke som ett objekt hver, for med ti år er det 200 000 av dem. Alt regnes på stykket fra avspilling a til b, så hele tiden, uka og en måned går samme vei.
const stmLen=s=>{const t=Math.round(s),h=Math.floor(t/3600),m=Math.floor(t/60)%60;return(h?h+':'+p2(m):m)+':'+p2(t%60)};
const stmNavn=x=>x.a?`${x.t}, ${x.a}`:x.t,stmBilde=(a,al='')=>al?omsl(a,al,'app'):stmArt(sjNokkel(a)),stmSang=x=>({ikon:x.al?omsl(x.a,x.al,'app'):stmBilde(x.a),tekst:x.t});
// Uten bilde av artisten står coveret til albumet du har hørt mest på av dem. Det er alt regnet ut her, så settArtister slipper å gå gjennom alle avspillingene én gang til.
let stmT=null,stmCov=[null,null];
function stmArt(k){
  const h=artBolge(k,'app');if(!own||demo||!stmT||mbBilde('a|'+k)!==undefined)return h;if(stmCov[0]!==stmT){const M=new Map;for(const r of stmT.L){const a=sjNokkel(r.a),q=M.get(a);if(!q||r.m>q.m||r.m===q.m&&r.j<q.j)M.set(a,r)}stmCov=[stmT,M]}
  const r=stmCov[1].get(k);return h.replace('<span ',`<span data-cov=""${r?` data-omsl="${esc(r.a+'\n'+r.al)}"`:''} `);
}
const stmAdr=h=>h.slice(1),stmPlay=v=>fl(v,'play');
/* ---------- Avspillingene ---------- */
// Kolonnene: o er nummeret i store.lytt, i den samme sangen uansett app, s starten, m sekundene hørt og d dagen. AR og AL er numrene til artisten og albumet, i den rekkefølgen de først ble spilt. K er dagene, F den første avspillingen i hver, NR dagen som et løpende tall, og T0 midnatt (0 når klokka stilles den dagen).
// Huskes til en ny sang eller en ny dag kommer til, med den samme nøkkelen som msAlle. Den siste avspillingen kan ligge fram i tid når klokka er stilt tilbake, og da teller den først når tiden er der.
let stmHusk=[null,null,'',0,0,null];
function stmKol(){
  const DD=store.days,S=store.lytt,t=Date.now(),nå=key(t),L=DD[nå]?.ly,id=[Object.keys(DD).length,nå,S?.length,L?.length,L?.at(-1),store.lyttav,lyNr,new Date(t).getTimezoneOffset()].join('|');if(stmHusk[0]===DD&&stmHusk[1]===S&&stmHusk[2]===id&&stmHusk[3]<=t&&t<stmHusk[4])return stmHusk[5];
  const D=stmLes();stmHusk=[DD,S,id,t,D.neste*1e3,D];return D;
}
function stmLes(){
  let neste=Infinity;const S=store.lytt||[],DD=store.days,t=Date.now(),nå=key(t),K=Object.keys(DD).sort().filter(k=>k<=nå&&DD[k].ly);let N=0;for(const k of K)N+=Math.floor(DD[k].ly.length/3);
  const o=new Int32Array(N),i=new Int32Array(N),s=new Float64Array(N),m=new Float64Array(N),d=new Int32Array(N),KAN=new Int32Array(S.length).fill(-1),AR=new Int32Array(S.length).fill(-1),AL=new Int32Array(S.length).fill(-1),AK=[],AM=new Map,LM=new Map,D=[],F=[],NR=[],T0=[];let n=0;
  for(const k of K){
    const L=DD[k].ly,f=from(k),t0=+f/1e3,for0=n;
    for(let j=0;j+2<L.length;j+=3){
      const r=L[j],x=t0+L[j+1];if(!S[r]||!(x*1e3<=t)){if(x*1e3>t&&x<neste)neste=x;continue}
      let q=KAN[r];if(q<0){q=KAN[r]=lyKan(S,r);if(S[q][0]){const ar=sjNokkel(S[q][1]),al=S[r][3]||S[q][3];
        let a=AM.get(ar);if(a===undefined){AM.set(ar,a=AK.length);AK.push(ar)}AR[q]=a;if(al&&ar){const nk=ar+'\n'+likN(al);let l=LM.get(nk);if(l===undefined)LM.set(nk,l=LM.size);AL[r]=l}}}
      if(!S[q][0])continue;o[n]=r;i[n]=q;s[n]=x;m[n]=L[j+2];d[n++]=D.length;
    }
    if(n>for0){D.push(k);F.push(for0);const[y,mn,dg]=k.split('-');NR.push(Date.UTC(y,mn-1,dg)/864e5);T0.push(new Date(f.getFullYear(),f.getMonth(),f.getDate()+1)-f===864e5?t0:0)}
  }
  F.push(n);return{S,N:n,o,i,s,m,d,AR,AL,AK,nAL:LM.size,K:D,F,NR,T0,neste,H:new Map};
}
// Kolonnene endres aldri etterpå, så det som bare regnes av dem, huskes sammen med dem.
const stmEn=(D,k,f)=>{if(!D.H.has(k))D.H.set(k,f());return D.H.get(k)};
// Én avspilling som den står i msAlle().
const stmX=(D,j)=>{const s=D.S[D.i[j]];return{i:D.i[j],k:D.K[D.d[j]],t:s[0],a:s[1],al:D.S[D.o[j]]?.[3]||s[3]}};
// Den første avspillingen på dagen k eller senere.
const stmFra=(D,k)=>{let a=0,b=D.K.length;while(a<b){const h=a+b>>1;if(D.K[h]<k)a=h+1;else b=h}return D.F[a]};
const stmTime=(D,j)=>{const t0=D.T0[D.d[j]],q=D.s[j]-t0;return t0&&q<86400?Math.floor(q/3600):new Date(D.s[j]*1e3).getHours()};
// Verdien i hver måned fra den første sangen. En måned uten måling og uten musikk er null, og en målt måned uten musikk er 0.
function stmMaaneder(D){
  let maalt=null;const V=()=>{if(!maalt){maalt=new Set;for(const k of datoRekke()){const m=k.slice(0,7);if(!maalt.has(m)&&maaltDag(k))maalt.add(m)}}return maalt};
  return f=>()=>D.N?stsMaaneder(D.K[0],m=>{const a=stmFra(D,m),b=stmFra(D,m+'~');return b>a?f(a,b):V().has(m)?f(0,0):null}):[];
}
/* ---------- Sum og rekorder ---------- */
// Alt du har hørt, per sang, artist, album og sjanger.
function stmSum(D){
  const{S,N,o,i,m:M,AR,AL,AK}=D,ny=n=>[new Float64Array(n),new Int32Array(n),new Int32Array(n).fill(-1)],[sm,sc,sf]=ny(S.length),[am,ac,af]=ny(AK.length),[lm,lc,lf]=ny(D.nAL),as=new Int32Array(AK.length),so=[],G=new Map,GA=AK.map(a=>{const g=sjFor(a)[0];if(!g)return null;let r=G.get(g);if(!r)G.set(g,r={g,m:0,A:[]});return r});let m=0,n=0,kjent=0;
  for(let j=0;j<N;j++){
    const x=M[j],q=i[j],a=AR[q],l=AL[o[j]],f=x>=MSFULL?1:0;m+=x;n+=f;if(sf[q]<0){sf[q]=j;so.push(q)}sm[q]+=x;sc[q]+=f;if(af[a]<0){af[a]=j;GA[a]?.A.push(a)}am[a]+=x;ac[a]+=f;as[a]=j;
    if(l>=0){if(lf[l]<0)lf[l]=j;lm[l]+=x;lc[l]+=f}const g=GA[a];if(g){g.m+=x;kjent+=x}
  }
  const flest=(a,b)=>b.c-a.c||b.m-a.m,navn=j=>S[i[j]][1];
  return{m,n,A:AK.map((k,a)=>({k,n:navn(af[a]),m:am[a],c:ac[a]})).filter(a=>a.k).sort(flest),S:so.filter(q=>sc[q]).map(q=>({...stmX(D,sf[q]),m:sm[q],c:sc[q]})).sort(flest),
    L:Array.from(lf,(j,l)=>{const x=stmX(D,j);return{a:x.a,al:x.al,m:lm[l],c:lc[l],j}}).sort(flest),kjent,G:[...G.values()].map(g=>({g:g.g,m:g.m,A:g.A.sort((a,b)=>am[b]-am[a]).slice(0,2).map(a=>navn(as[a]))})).sort((a,b)=>b.m-a.m)};
}
const stmAntall=(D,a,b)=>{let n=0;for(let j=a;j<b;j++)if(D.m[j]>=MSFULL)n++;return n},stmMin=(D,a,b)=>{let m=0;for(let j=a;j<b;j++)m+=D.m[j];return m/60},stmNatt=(D,a,b)=>{let n=0;for(let j=a;j<b;j++)if(D.m[j]>=MSFULL&&stmTime(D,j)<5)n++;return n};
// Hvor mange ulike det er. nr gir nummeret, og under null er ikke med.
const stmUlike=(D,a,b,nr)=>{const H=new Set;for(let j=a;j<b;j++){const n=nr(j);if(n>=0)H.add(n)}return H.size};
const stmUlSang=D=>(a,b)=>stmUlike(D,a,b,j=>D.m[j]>=MSFULL?D.i[j]:-1),stmUlArt=D=>(a,b)=>stmUlike(D,a,b,j=>D.AK[D.AR[D.i[j]]]?D.AR[D.i[j]]:-1),stmUlAlb=D=>(a,b)=>stmUlike(D,a,b,j=>D.AL[D.o[j]]);
// Den dagen du hørte lengst: [dagen, minutter], eller null.
function stmMestTid(D,a,b){let r=null;for(let j=a;j<b;){const d=D.d[j];let m=0;for(;j<b&&D.d[j]===d;j++)m+=D.m[j]/60;if(!r||m>r[1])r=[D.K[d],m]}return r}
// Den sangen som ble spilt flest ganger på én dag: {n: ganger, x: avspillingen}.
function stmMestDag(D,a,b){let n=0,x=-1;const H=new Int32Array(D.S.length),T=new Int32Array(D.S.length).fill(-1);for(let j=a;j<b;j++)if(D.m[j]>=MSFULL){const i=D.i[j];if(T[i]!==D.d[j]){T[i]=D.d[j];H[i]=0}if(++H[i]>n){n=H[i];x=j}}return x<0?null:{n,x:stmX(D,x)}}
// Den samme sangen om igjen, uten en annen sang eller mer enn en time imellom.
function stmPaaRad(D,a,b){let r=0,i=-1,til=0,n=0,x=-1;for(let j=a;j<b;j++){if(!(D.m[j]>=MSFULL))continue;r=D.i[j]===i&&D.s[j]-til<3600?r+1:1;i=D.i[j];til=D.s[j]+D.m[j];if(r>n){n=r;x=j}}return x<0?null:{n,x:stmX(D,x)}}
// Dager på rad med minst én sang. En dag uten måling vet vi ikke noe om, og den bryter. Dagen i dag bryter ikke før den er over.
function stmRekke(D,a,b){
  const nå=key(Date.now());let r=0,best=0,slutt='',f=-1;
  for(let j=a;j<b;j++){const d=D.d[j];if(d===f||!(D.m[j]>=MSFULL))continue;r=f>=0&&D.NR[f]+1===D.NR[d]?r+1:1;f=d;if(r>=best){best=r;slutt=D.K[d]}}return{b:best,slutt,naa:best>1&&(slutt===nå||slutt===pluss(nå,-1))};
}
// Den lengste tiden mellom to dager du hørte på den samme artisten.
function stmIgjen(D){
  const f=new Int32Array(D.AK.length).fill(-1);let n=0,x=-1;for(let j=0;j<D.N;j++){const a=D.AR[D.i[j]],d=D.d[j],q=f[a];if(q===d||!D.AK[a])continue;if(q>=0&&D.NR[d]-D.NR[q]>n){n=D.NR[d]-D.NR[q];x=j}f[a]=d}return x<0?null:{d:n,x:stmX(D,x)};
}
// Sekundene i hver time på klokka. Dagen klokka stilles, og sanger over midnatt, slås opp for hvert kvarter, for noen tidssoner er en halv time forskjøvet.
function stmTimer(D){
  const H=Array(24).fill(0);for(let j=0;j<D.N;j++){
    const t0=D.T0[D.d[j]];let t=D.s[j];const e=t+D.m[j];if(t0&&e-t0<=86400)while(t<e){const h=Math.floor((t-t0)/3600),n=Math.min(e,t0+(h+1)*3600);H[h]+=n-t;t=n}
    else while(t<e){const q=Math.floor(t/900),n=Math.min(e,(q+1)*900);H[new Date(q*9e5).getHours()]+=n-t;t=n}}return H;
}
function stmHopp(){const L=[];for(const k of datoRekke()){const h=store.days[k].hs;if(h){const v=add(Object.values(h));if(v)L.push({k,v})}}return L}
function stmLytting(D,u,T){
  const N=D.N,siden=D.K[0],mnd=stmMaaneder(D),R=[],alt=f=>stmEn(D,f,()=>f(D,0,N)),uke=f=>f(D,u,N),rekord=(id,navn,f,sok)=>{const b=alt(f);if(b?.n>1)R.push({id,navn,v:b.n,f:'tall',uke:uke(f)?.n||0,siden,naar:{...stmSang(b.x),k:b.x.k},mnd:mnd((a,b)=>{const m=f(D,a,b);return m?[m.n,{...stmSang(m.x),k:m.x.k}]:0}),gaa:b.x.a?stmAdr(sangAdr(b.x.a,b.x.t)):undefined,sok})},paa=f=>mnd((a,b)=>f(D,a,b));
  R.push({id:'sanger',navn:'Songs played',v:T.n,f:'tall',uke:uke(stmAntall),pluss:true,siden,mnd:paa(stmAntall),sok:'plays music'},{id:'tid',navn:'Time listened',v:T.m/60,f:'tid',uke:uke(stmMin),pluss:true,siden,mnd:paa(stmMin),sok:'hours music'});
  const topp=alt(stmMestTid);R.push({id:'mest-dag',navn:'Most in one day',v:topp[1],f:'tid',uke:uke(stmMestTid)?.[1]||0,siden,naar:{k:topp[0]},mnd:mnd((a,b)=>{const t=stmMestTid(D,a,b);return t?[t[1],{k:t[0]}]:0}),sok:'longest day record music'});
  const r=alt(stmRekke);if(r.b)R.push({id:'rad',navn:'Days in a row',v:r.b,f:'tall',uke:uke(stmRekke).b,siden,naar:stsNaar(r),mnd:mnd((a,b)=>stmRekke(D,a,b).b),sok:'streak record music'});
  rekord('sang-dag','Most plays of one song in a day',stmMestDag,'record repeat');rekord('om-igjen','Same song in a row',stmPaaRad,'on repeat loop record');
  R.push({id:'natt',navn:'Songs after midnight',v:alt(stmNatt),f:'tall',uke:uke(stmNatt),pluss:true,siden,mnd:paa(stmNatt),sok:'late night'});
  if(T.m>=3600){const H=alt(stmTimer);R.push({id:'time',navn:'Favourite hour',v:H.indexOf(Math.max(...H))*60,f:'kl',siden,sok:'time of day music'})}
  return R;
}
/* ---------- Mens du spiller ---------- */
// Spill og kode med de samme reglene som msImens: spill går foran, og pausene i økta er ikke med. En sang er hørt i et spill når minst MSFULL sekunder av den gikk mens spillet var i gang.
// L er sangene hørt i spill, M og KM sekundene i hver måned, og G spillene med sangene sine.
function stmSpill(D,X,fra=0){
  const{N,K,F,s,m}=D,L=[],M=new Map,KM=new Map,G=new Map,T=new Map,til=(M,d,v)=>{const k=K[d].slice(0,7);M.set(k,(M.get(k)||0)+v)};let kode=0,xi=0;
  for(let d=fra<N?D.d[fra]:K.length;d<K.length;d++){
    const a=F[d],b=F[d+1];let mot=false,slutt=0;for(let j=a;j<b;j++){if(j>a&&s[j]<s[j-1])mot=true;if(s[j]+m[j]>slutt)slutt=s[j]+m[j]}
    if(a&&s[a]<s[a-1])xi=0;while(xi<X.length&&X[xi][1]<=s[a]&&!mot)xi++;
    if(mot||X[xi]?.[0]<slutt)for(let j=a;j<b;j++){ // de aller fleste dagene har bare noen få økter, så resten av sangene er ferdige her
      if(!mot){let p=xi;while(p<X.length&&X[p][1]<=s[j])p++;if(!(X[p]?.[0]<s[j]+m[j]))continue}
      let A=null,sek=0;maKutt({s:s[j],e:s[j]+m[j]},X,(p,q,n)=>{A||=new Map;A.set(n,(A.get(n)||0)+q-p);sek+=q-p;T.set(n,(T.get(n)||0)+(q-p))});if(sek)til(M,d,sek);if(sek<MSFULL)continue;L.push(j);
      for(const[n,v]of A)if(v>=MSFULL){const g=G.get(n)||{n,v:0,S:new Map};g.v++;const q=g.S.get(D.i[j]);if(q)q[1]++;else g.S.set(D.i[j],[j,1]);G.set(n,g)}
    }
    // Uten noe arbeid den dagen er det ingenting å lete i. En sang over midnatt tar også med det som skjedde dagen etter.
    const over=!D.T0[d]||slutt>D.T0[d]+86400;if(!over&&!store.days[K[d]].akt)continue;const U=maBiter([...maKoding(K[d],[{e:slutt}]).values()].flatMap(o=>o.T));if(!U.length)continue;let v=0,p=0;
    for(let j=a;j<b;j++){const x={s:s[j],e:s[j]+m[j]};if(!mot){while(p<U.length&&U[p][1]<=x.s)p++;if(!(U[p]?.[0]<x.e))continue}const c=maLedig(x,U,X);kode+=c;v+=c}til(KM,d,v);
  }
  return{L,M,KM,kode,spill:add([...T.values()]),G:[...G.values()].sort((a,b)=>b.v-a.v)};
}
function stmImens(D,u){
  const siden=D.K[0],X=maAktive(store.sess),I=stmSpill(D,X),J=stmSpill(D,X,u),R=[],per=f=>()=>stmMaaneder(D)(()=>0)().map(([m,v])=>[m,v===null?null:f(m)]);if(I.spill>=60){
    R.push({id:'i-spill',navn:'Songs heard in games',v:I.L.length,f:'tall',uke:J.L.length,pluss:true,siden,mnd:per(m=>I.L.filter(j=>D.K[D.d[j]].startsWith(m)).length),sok:'gaming music'},
      {id:'tid-spill',navn:'Listened while gaming',v:I.spill/60,f:'tid',uke:J.spill/60,pluss:true,siden,mnd:per(m=>(I.M.get(m)||0)/60),sok:'music games hours'})}
  if(I.kode>=60)R.push({id:'tid-kode',navn:'Listened while coding',v:I.kode/60,f:'tid',uke:J.kode/60,pluss:true,siden,mnd:per(m=>(I.KM.get(m)||0)/60),sok:'music claude code'});
  return{id:'imens',navn:'While you play',rader:R,soyler:I.G.map(g=>{const x=stmX(D,stsStoerst([...g.S.values()],q=>q[1])[0]);return{n:g.n,v:g.v,f:'tall',til:{navn:x.t,get ikon(){return stmSang(x).ikon}}}})};
}
/* ---------- Listene ---------- */
// Sanger, artister og album står etter hvor mange ganger, for det er tallet som vises. Sjangrene står etter tid, som på Music. Bildene og adressene lages først når de skal vises.
function stmArtister(D,u,T){
  const siden=D.K[0],b=stmEn(D,stmIgjen,()=>stmIgjen(D)),ulike=stmUlArt(D);return{id:'artister',navn:'Artists',alle:T.A.length,rader:[{id:'artister',navn:'Different artists',v:T.A.length,f:'tall',uke:ulike(u,D.N),siden,mnd:stmMaaneder(D)(ulike),sok:'how many artists'},
    ...(b?.d>=7?[{id:'igjen',navn:'Longest before you came back',v:b.d,f:'dager',siden,naar:{ikon:stmBilde(b.x.a),tekst:b.x.a,k:b.x.k},sok:'artist break'}]:[])],
    bilder:T.A.map(a=>({navn:a.n,v:a.c,f:stmPlay,get gaa(){return stmAdr(artAdr(a.n))},get bilde(){return stmBilde(a.n)}}))};
}
function stmSanger(D,u,T){
  const siden=D.K[0],N=D.N,mnd=stmMaaneder(D),S=D.S,ulike=stmUlSang(D),R=[{id:'ulike',navn:'Different songs',v:T.S.length,f:'tall',uke:ulike(u,N),siden,mnd:mnd(ulike),sok:'how many unique songs'}];
  const en=T.S.filter(s=>s.c===1).length;if(T.S.length)R.push({id:'en-gang',navn:'Heard only once',v:en,f:'tall',siden,sok:'songs played once'});
  const len=s=>S[s.i]?.[2]||0,L=T.S.filter(s=>len(s)>0),lengde=(id,navn,s,sok)=>R.push({id,navn,v:len(s),f:stmLen,siden,naar:{...stmSang(s),tekst:stmNavn(s)},sok});
  if(L.length>1){R.push({id:'snitt',navn:'Average song',v:add(L.map(len))/L.length,f:stmLen,siden,sok:'length minutes song'});lengde('lengst','Longest song',stsStoerst(L,len),'length record');lengde('kortest','Shortest song',stsStoerst(L,s=>-len(s)),'length record')}
  // Hørt ut er å høre minst ni tideler. Bare avspillinger av sanger der lengden er kjent, er med.
  const ut=(a,b)=>{let n=0,t=0;for(let j=a;j<b;j++){const l=S[D.i[j]]?.[2];if(!(l>0)||!(D.m[j]>=MSFULL))continue;t++;if(D.m[j]>=l*.9)n++}return t?n/t*100:null},alt=stmEn(D,'ut',()=>ut(0,N));
  if(alt!==null)R.push({id:'ut',navn:'Heard to the end',v:alt,f:'pst',uke:ut(u,N)??undefined,siden,mnd:mnd(ut),sok:'finished songs percent'});
  const H=stmHopp(),man=mandag(Date.now());if(H.length){const sum=L=>add(L.map(h=>h.v));R.push({id:'hopp',navn:'Skipped before halfway',v:sum(H),f:'tall',uke:sum(H.filter(h=>h.k>=man)),pluss:true,siden:H[0].k,mnd:()=>{const M=stsSamlet(H,h=>h.k);return mnd(()=>0)().filter(([m])=>m>=H[0].k.slice(0,7)).map(([m,v])=>[m,M.has(m)?sum(M.get(m)):v])},sok:'songs skips'})}
  return{id:'sangene',navn:'Songs',alle:T.S.length,rader:R,liste:T.S.map(s=>({navn:s.t,under:s.a,v:s.c,f:stmPlay,get gaa(){return s.a?stmAdr(sangAdr(s.a,s.t)):undefined},get ikon(){return stmSang(s).ikon}}))};
}
function stmAlbum(D,u,T){
  const ulike=stmUlAlb(D),A=T.L;return{id:'album',navn:'Albums',alle:A.length,rader:A.length?[{id:'album',navn:'Different albums',v:A.length,f:'tall',uke:ulike(u,D.N),siden:D.K[0],mnd:stmMaaneder(D)(ulike),sok:'how many records'}]:[],
    bilder:A.map(r=>({navn:r.al,v:r.c,f:stmPlay,get gaa(){return stmAdr(albAdr(r.a,r.al))},get bilde(){return stmBilde(r.a,r.al)}}))};
}
function stmSjanger(D,u,T){
  if(T.kjent<60)return{id:'sjangere',navn:'Genres',rader:[]};const nr=new Map(T.G.map((g,n)=>[g.g,n])),GN=D.AK.map(a=>nr.get(sjFor(a)[0])??-1),ulike=(a,b)=>stmUlike(D,a,b,j=>GN[D.AR[D.i[j]]]);
  return{id:'sjangere',navn:'Genres',alle:T.G.length,rader:[{id:'sjangere',navn:'Different genres',v:T.G.length,f:'tall',uke:ulike(u,D.N),siden:D.K[0],mnd:stmMaaneder(D)(ulike),sok:'how many genres'}],liste:T.G.map(g=>({navn:sjNavn(g.g),under:g.A.join(', '),v:g.m/60,f:'tid'}))};
}
// Bare når mer enn én app er brukt, for ellers er tallet det samme som tiden øverst.
function stmApper(D){
  const M=stmEn(D,'apper',()=>{const M=new Map,A=(store.lytt||[]).map(s=>s?.[0]?lyAppen({ap:s[4]}):'');for(let j=0;j<D.N;j++){const n=A[D.o[j]];M.set(n,(M.get(n)||0)+D.m[j]/60)}return M});
  return{id:'apper',navn:'Where you listen',rader:[],soyler:M.size>1?rank(M).map(([n,v])=>({navn:n,ikon:ico(n),v,f:'tid'})):[]};
}
/* ---------- Til rammen ---------- */
// Summene er de samme til en ny sang er spilt, eller en artist får en sjanger.
const stmAlt=D=>{const g=JSON.stringify(D.AK.map(a=>sjFor(a)[0])),h=D.H.get('sum');if(h?.g===g)return stmT=h.T;stmT=stmSum(D);D.H.set('sum',{g,T:stmT});return stmT};
function stmRegn(){
  const D=stmKol();if(!D.N)return[];const u=stmFra(D,mandag(Date.now())),T=stmAlt(D);
  return[{id:'lytting',navn:'Listening',rader:stmLytting(D,u,T)},stmImens(D,u),stmArtister(D,u,T),stmSanger(D,u,T),stmAlbum(D,u,T),stmSjanger(D,u,T),stmApper(D)];
}
function stmForside(){
  const D=stmKol(),T=D.N?stmAlt(D):null;if(!T?.n)return null;
  return{v:T.n,f:'tall',enhet:T.n===1?'song':'songs',under:`${dur(T.m/60)}, from ${fl(T.A.length,'artist')}`,topp:T.S.slice(0,3).map(s=>({navn:s.t,under:s.a,bilde:stmSang(s).ikon,v:fl(s.c,'play'),...(s.a?{artist:s.a,gaa:stmAdr(artAdr(s.a))}:{})}))};
}
STATOMR.music={regn:v=>v?[]:stmRegn(),forside:stmForside};
