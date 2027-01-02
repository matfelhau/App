/* Music: alt du har hørt på, uke for uke, måned for måned og år for år. Regnes av avspillingene i lytt.js. Settes inn foran start.js av build.py. */
// Fanene huskes i historikken som på Games. Artistsiden (artist.js) ligger på #musikk/<artisten>.
// «Songs played» er avspillinger på minst 30 sekunder. Kortere er med i tiden, ikke i antallet.
const MUFANER={muover:'Overview',muart:'Artists',mualb:'Albums',musang:'Songs',musjang:'Genres',muhist:'History',mulister:'Playlists'},MSFULL=30,MSPER={uke:'Week',mnd:'Month',aar:'Year',alt:'All'},MSVIS=50;
let muFane='muover',msPer='mnd',msBak=0,msAntall=1,msDag='';
const msFarge=['light-dark(#257de0,#338ced)','light-dark(#f47230,#e76624)','light-dark(#00b894,#00a888)','light-dark(#f2a600,#d28e05)','light-dark(#ee7fac,#e24d8b)','light-dark(#008a17,#0aac23)','light-dark(#6a4ce2,#9887ef)','light-dark(#ec4647,#eb6263)'],MSREST='light-dark(#a3a3ab,#6d6d77)',MSUTEN='light-dark(#dcdde2,#3c3d45)',SJUTEN='No genre yet';
const msTall=s=>{let h=7;for(const c of s)h=(h*31+c.codePointAt(0))>>>0;return h},artFarge=k=>msFarge[msTall(k)%msFarge.length],artAdr=a=>'#musikk/'+encodeURIComponent(lyHel(a));
/* ---------- Tallene ---------- */
// Alle avspillingene, eldst først, med dagen og nøkkelen til artisten. Huskes til en ny sang eller en ny dag kommer til.
// Ti år er 200 000 avspillinger, og hver måling gjør den siste litt lengre. Hver dag huskes derfor for seg, og lages på nytt bare når innholdet i den, midnatt eller navnet på en av sangene er endret. Det ses på innholdet, så sletting, retting, Undo og en sikkerhetskopi gir alltid de nye tallene.
let msHusk=[null,'',null],msLik=(a,b)=>{let i=a.length;if(i!==b.length)return false;while(i--)if(a[i]!==b[i])return false;return true},msDagH=new Map,msNavnH=[null,[],[],[]],msFerdig=[[],[]];
// MSDEL={listen: [avspillingene til og med i går, de i dag]}. Den første delen er den samme listen helt til noe i den endres.
const MSDEL=new WeakMap,MSREGN=new WeakMap;
function msAlle(){
  const D=store.days,S=store.lytt||[],t=Date.now(),nå=key(t),L=D[nå]?.ly,id=[Object.keys(D).length,nå,S.length,L?.length,L?.at(-1),store.lyttav,lyNr].join('|');
  // Regn på nytt hvis klokken gikk bakover eller har tatt igjen neste avspilling.
  if(msHusk[0]===D&&msHusk[3]===store.lytt&&msHusk[1]===id&&msHusk[4]<=t&&t<msHusk[5])return msHusk[2];
  // Har en sang fått et annet navn, kan andre sanger være lik den nå, og da lages alt. Har den bare fått et album, er det dagene den er med i.
  const[S0,T,A,AL]=msNavnH,nyttAl=new Set;let alt=S0!==store.lytt||T.length>S.length;for(let i=0;i<T.length&&!alt;i++)if(S[i]?.[0]!==T[i]||S[i]?.[1]!==A[i])alt=true;else if(S[i]?.[3]!==AL[i])nyttAl.add(i);
  if(alt)msDagH.clear();msNavnH=[store.lytt,S.map(s=>s?.[0]),S.map(s=>s?.[1]),S.map(s=>s?.[3])];
  const AR=[],H=new Map,F=[];let neste=Infinity,idag=[];
  for(const k of Object.keys(D).sort())if(k<=nå&&D[k].ly){
    const L=D[k].ly,t0=+from(k);let h=msDagH.get(k);
    if(!h||h.t0!==t0||!msLik(h.L,L)||nyttAl.size&&h.R.some(x=>nyttAl.has(x.opprinnelig)||nyttAl.has(x.i))){
      const R=[];for(const x of lyDag(k,Infinity)){const s=S[x.i];if(s[0])R.push({...x,k,t:s[0],a:s[1],ar:AR[x.i]??=sjNokkel(s[1]),al:S[x.opprinnelig]?.[3]||s[3]})}
      h={t0,L:L.slice(),R,til:R.reduce((a,x)=>Math.max(a,x.s),0)*1000};
    }
    H.set(k,h);let R=h.R;if(h.til>t)R=R.filter(x=>{if(x.s*1000>t)neste=Math.min(neste,x.s*1000);return x.s*1000<=t});if(k===nå)idag=R;else if(R.length)F.push(R);
  }
  msDagH=H;if(F.length!==msFerdig[0].length||F.some((R,i)=>R!==msFerdig[0][i])){msFerdig=[F,F.flat()];MSDEL.set(msFerdig[1],[msFerdig[1],[]])}
  const P=msFerdig[1].concat(idag);MSDEL.set(P,[msFerdig[1],idag]);
  msHusk=[D,id,P,store.lytt,t,neste];return P;
}
// Et tall som regnes ved å gå gjennom avspillingene, eldst først. ny lager det tomme svaret, legg legger avspillinger til det, og kopi lager en kopi det kan legges mer i.
// Det som er ferdig, regnes én gang, og dagen i dag legges oppå. Rekkefølgen er den samme som i ett strekk, så tallene er nøyaktig like. Svaret er felles og skal aldri endres av den som spør.
function msRegn(navn,P,ny,legg,kopi){
  const d=MSDEL.get(P);if(!d)return legg(ny(),P);let H=MSREGN.get(P);if(!H)MSREGN.set(P,H=new Map);if(H.has(navn))return H.get(navn);
  const v=d[0]!==P&&d[0].length?legg(kopi(msRegn(navn,d[0],ny,legg,kopi)),d[1]):legg(ny(),P);H.set(navn,v);return v;
}
// Første og siste dag i en periode, bak perioder tilbake. Navnet står på knappen.
function msPeriode(per=msPer,bak=msBak){
  const nå=key(Date.now()),P=msAlle(),f=P[0]?.k||nå,år=nå.slice(0,4);
  if(per==='uke'){const a=pluss(mandag(Date.now()),-7*bak);return{a,b:pluss(a,6),n:bak?bak===1?'Last week':pspenn(a,pluss(a,6)):'This week',f}}
  if(per==='mnd'){const m=mndFlytt(nå.slice(0,7),-bak);return{a:m+'-01',b:pluss(mndFlytt(m,1)+'-01',-1),n:fmt(from(m+'-01'),{month:'long',...(m.startsWith(år)?{}:{year:'numeric'})}),f}}
  if(per==='aar'){const y=String(år-bak);return{a:y+'-01-01',b:y+'-12-31',n:y,f}}
  return{a:f,b:nå,n:'All time',f};
}
// De siste periodene huskes, så tallene for dem gjør det også.
const MSINNI=new WeakMap,msFra=(P,k)=>{let a=0,b=P.length;while(a<b){const h=a+b>>1;if(P[h].k<k)a=h+1;else b=h}return a};
function msInni(p,P=msAlle()){
  const d=MSDEL.get(P);if(!d)return P.filter(x=>x.k>=p.a&&x.k<=p.b);
  let H=MSINNI.get(P);if(!H)MSINNI.set(P,H=new Map);const id=p.a+'|'+p.b;let Q=H.get(id);H.delete(id);
  if(!Q){
    const[F,I]=d,a=msFra(P,p.a),b=msFra(P,p.b+'~');
    if(!a&&b===P.length)Q=P;else if(F===P||!I.length||b<=F.length){Q=F===P?P.slice(a,Math.max(a,b)):msInni(p,F);if(F===P)MSDEL.set(Q,[Q,[]])}
    else{const q=msInni(p,F),i=a>F.length?[]:I;Q=q.concat(i);MSDEL.set(Q,[q,i])}
  }
  H.set(id,Q);if(H.size>12)H.delete(H.keys().next().value);return Q;
}
// Perioden før, like mange dager inn i den som nå. Finnes bare når hele den perioden er sporet.
function msForrige(p,per=msPer,bak=msBak){
  if(per==='alt')return null;const q=msPeriode(per,bak+1);if(q.f>q.a)return null;const nå=key(Date.now());if(per!=='uke'&&p.b>nå&&!mNok(until(nå)-until(p.a)+1))return null;return p.b<=nå?q:{...q,hel:q.b,b:[q.b,pluss(q.a,until(nå)-until(p.a))].sort()[0]};
}
function msSum(P){
  // I en kopi lages raden til en artist eller sang på nytt første gang den endres (egen), så den forrige summen står urørt.
  const T=msRegn('sum',P,()=>({m:0,n:0,A:new Map,S:new Map}),(T,P)=>{
    const{A,S,egen}=T;for(const x of P){
      T.m+=x.m;const f=x.m>=MSFULL?1:0;T.n+=f;
      if(x.ar){let r=A.get(x.ar);if(!r||egen&&!egen.has(r)){A.set(x.ar,r=r?{...r,S:new Set(r.S)}:{k:x.ar,n:x.a,m:0,c:0,S:new Set});egen?.add(r)}r.m+=x.m;if(f){r.c++;r.S.add(x.i)}}
      let s=S.get(x.i);if(!s||egen&&!egen.has(s)){S.set(x.i,s=s?{...s}:{i:x.i,t:x.t,a:x.a,al:x.al,m:0,c:0});egen?.add(s)}s.m+=x.m;s.c+=f;
    }
    return T;
  },T=>({m:T.m,n:T.n,A:new Map(T.A),S:new Map(T.S),egen:new Set}));
  return T.ut||={m:T.m,n:T.n,A:[...T.A.values()].sort((a,b)=>b.m-a.m),S:[...T.S.values()].filter(s=>s.c).sort((a,b)=>b.c-a.c||b.m-a.m),rekke:T.A};
}
const msKopi=M=>new Map(M);
// Den første dagen du hørte hver artist, og avspillingene av hele sanger: {nummeret på sangen: ganger}.
const msForst=P=>msRegn('først',P,()=>new Map,(M,P)=>{for(const x of P)if(!M.has(x.ar))M.set(x.ar,x.k);return M},msKopi);
const msGanger=P=>msRegn('ganger',P,()=>new Map,(M,P)=>{for(const x of P)if(x.m>=MSFULL)M.set(x.i,(M.get(x.i)||0)+1);return M},msKopi);
// Sekundene per album, med navnet slik det sto første gang. Nøkkelen er den samme som albKey.
const msAlbum=P=>msRegn('album',P,()=>new Map,(M,P)=>{
  const N=[],egen=new Set;for(const x of P)if(x.al){const k=N[x.opprinnelig]??=x.ar+'\n'+likN(x.al);let r=M.get(k);if(!egen.has(r)){M.set(k,r=r?{...r}:{ar:x.ar,a:x.a,al:x.al,m:0});egen.add(r)}r.m+=x.m}return M},msKopi);
// Sekundene per artist i hver måned: {måneden: {alt, A: {artisten: sekunder}}}.
const msMnd=P=>msRegn('måneder',P,()=>new Map,(M,P)=>{
  const egen=new Set;for(const x of P){const k=x.k.slice(0,7);let r=M.get(k);if(!egen.has(r)){M.set(k,r=r?{alt:r.alt,A:new Map(r.A)}:{alt:0,A:new Map});egen.add(r)}r.alt+=x.m;r.A.set(x.ar,(r.A.get(x.ar)||0)+x.m)}return M},msKopi);
/* ---------- Sjangrene ---------- */
const sjFor=ar=>{const e=sjEgen(ar);if(e)return[e];const x=has(store.sjanger||{},ar)&&store.sjanger[ar];return x&&x[1]||[]},sjNavn=g=>g?g[0].toUpperCase()+g.slice(1):'';
// Fargen følger sjangeren, ikke plassen i perioden. De åtte du har hørt mest på i alt, har hver sin.
function sjFarger(){const T=new Map;for(const x of msSum(msAlle()).rekke.values()){const g=sjFor(x.k)[0];if(g)T.set(g,(T.get(g)||0)+x.m)}const L=rank(T);return g=>{const i=L.findIndex(x=>x[0]===g);return i>=0&&i<msFarge.length?msFarge[i]:MSREST}}
// Andelen er av alt du hørte på i perioden, også det MAYA ikke kjenner sjangeren til. Det står som en egen rad, så alt blir til sammen 100 %.
// Tiden uten sjanger vises når den er minst et minutt eller synes i prosentene, så stolpen aldri er full uten den.
const sjVisU=G=>G.ukjent>=60||G.ukjent>0&&G.ukjent/G.alt>=.005;
// Regnes av artistene, for sjangrene kan komme til uten at det er en ny avspilling.
const sjAv=(A,alt)=>{const T=new Map;let kjent=0;for(const[k,m]of A){const g=sjFor(k)[0];if(!g)continue;kjent+=m;const r=T.get(g)||{g,m:0,A:new Map};r.m+=m;r.A.set(k,m);T.set(g,r)}return{kjent,ukjent:alt-kjent,alt,L:[...T.values()].sort((a,b)=>b.m-a.m)}};
const sjSum=P=>{const T=msSum(P);return sjAv([...T.rekke.values()].map(x=>[x.k,x.m]),T.m)};
/* ---------- Hva du gjorde imens ---------- */
// Artist og Music gjenbruker avspillingene fra msAlle. Rettelser lagres, men siste økt og dagens logg kan endres før lagring.
let msFordelt=null;
function msGrunnlag(H){
  const S=store.sess,s=S.at(-1),dag=key(Date.now()),d=store.days[dag],logg=JSON.stringify([d?.akt,d?.ly?.length,d?.ly?.at(-1),store.lytt?.length]);
  if(H&&H.lagring===saving&&H.dager===store.days&&H.S===S&&H.ant===S.length&&H.dag===dag&&H.logg===logg&&
    (!s||s===H.s&&s.e===H.e&&s.m===H.m&&s.n===H.n&&(s.b||[]).length===H.b.length&&!(s.b||[]).some(([a,b],i)=>a!==H.b[i][0]||b!==H.b[i][1])))return H;
  return{lagring:saving,dager:store.days,S,ant:S.length,dag,logg,s,e:s?.e,m:s?.m,n:s?.n,b:(s?.b||[]).map(p=>p.slice())};
}
// Bare her fordeles hvert sekund på én aktivitet. Spill går foran kode.
function msImens(P){
  const H=msGrunnlag(msFordelt);
  if(H.P===P&&MSDEL.has(P)||H.P?.length===P.length&&P.every((x,i)=>x===H.P[i]))return H.svar;
  const X=maAktive(store.sess),d=MSDEL.get(P),n=d?msGammelt(d[0]):0,T=n?msGamle(d[0],n,X):{G:new Map,kode:0,annet:0};msDelte(n?P.slice(n):P,X,T);
  const svar={G:T.G,spill:add([...T.G.values()]),kode:T.kode,annet:T.annet};
  H.P=MSDEL.has(P)?P:P.slice();H.svar=svar;msFordelt=H;return svar;
}
// Det som er eldre enn to døgn, huskes for seg, for økta og loggen i dag endres hele tiden. En sang er høyst ti timer, så den når aldri fram hit.
// Øktene, typene av programmene og loggen fra den tiden sammenlignes med sist, så en rettelse eller en gammel logg som kommer til, alltid regnes med.
const msGammelt=F=>{const g=key(dayAt(2));let a=0,b=F.length;while(a<b){const h=a+b>>1;if(F[h].k<g)a=h+1;else b=h}return a};
let msEldre={M:new Map,S:[],L:[]};
function msGamle(F,n,X){
  const til=+dayAt(1),E=msEldre,C=new Map,S=[],L=[];
  for(const x of store.sess)if(x.s<til){let c=C.get(x.n);if(c===undefined)C.set(x.n,c=x.n?catOf(x.n):'Spill');S.push(x.n,c,x.s,Math.min(x.e,til),x.m<1,(x.b||[]).length);for(const[a,b]of x.b||[])S.push(a,b)}
  const g=key(dayAt(1));for(const k in store.days)if(k<g){const A=store.days[k].akt;if(!A)continue;const ak=store.days[k].ak;for(const id in A){L.push(k,id,!!ak?.[id]);if(Array.isArray(A[id]))for(const v of A[id])L.push(v)}}
  const lik=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);if(!lik(S,E.S)||!lik(L,E.L))msEldre={M:new Map,S,L};
  const M=msEldre.M,id=F[0].k+'|'+F[n-1].k;let r=M.get(id);M.delete(id);
  if(r?.F!==F||r.n!==n){const T={G:new Map,kode:0,annet:0};msDelte(F.slice(0,n),X,T);r={F,n,T}}
  M.set(id,r);if(M.size>6)M.delete(M.keys().next().value);return{...r.T,G:new Map(r.T.G)};
}
function msDelte(P,X,T){
  const{G}=T,D=new Map;let{kode,annet}=T;
  for(const x of P){if(!D.has(x.k))D.set(x.k,[]);D.get(x.k).push(x)}
  for(const[k,M]of D){
    const U=maBiter([...maKoding(k,M).values()].flatMap(o=>o.T));
    for(const x of M){
      const m=maKutt(x,X,(a,b,n)=>G.set(n,(G.get(n)||0)+(b-a))),c=maLedig(x,U,X);
      kode+=c;annet+=Math.max(0,x.m-m-c);
    }
  }
  T.kode=kode;T.annet=annet;
}
/* ---------- Byggeklosser ---------- */
const msPst=(m,s)=>{const p=s>0?m/s*100:0;return p>0&&p<1?'<1%':Math.round(p)+'%'},msTid=s=>dur(s/60),artNavn=a=>esc(a||'Unknown artist');
// Uten omslag: en liten lydbølge i artistens farge, alltid den samme for samme artist.
const msBolge=(k,c='')=>{let t=msTall(k||'?');return`<span class="mqb ${c}" style="--f:${artFarge(k||'?')}" aria-hidden="true">${Array.from({length:7},(_,i)=>{t=(t*1103515245+12345)>>>0;return`<i style="height:${Math.round((30+(t>>>16)%60)*(1-Math.abs(i-3)*.09))}%"></i>`}).join('')}</span>`};
const artLenke=(a,t=esc(a))=>a?`<a class="el" href="${artAdr(a)}">${t}</a>`:`<span class="el">${artNavn(a)}</span>`;
function msListe(R){return`<ol class="mql">${R.join('')}</ol>`}
// Plassen mot perioden før. New bare når artisten aldri er hørt før.
function artFlytt(F){
  const M=F&&new Map(F.A.map((x,i)=>[x.k,i])),sett=F&&msForst(msAlle());return(k,i)=>{if(!F)return'';const j=M.get(k);if(j===undefined)return sett.get(k)<F.a?'<span class="m">Back</span>':'<span class="mqn">New</span>';return j===i?'<span class="m">Same</span>':j>i?`<span class="mqn">Up ${j-i}</span>`:`<span class="m">Down ${i-j}</span>`};
}
const artRad=(x,i,til='',nr=true)=>`<li>${nr?`<em>${i+1}</em>`:''}${artBolge(x.k)}<div>${artLenke(x.n,`<b>${esc(x.n)}</b>`)}</div><span>${msTid(x.m)}</span>${til===null?'':`<span class="mqf">${til}</span>`}</li>`;
const sangRad=(s,i,hoyre=fl(s.c,'time'),nr=true)=>`<li>${nr?lstNr(s,i+1)+omsl(s.a,s.al||s.t):lstBi(s)}<div>${sangL(s)}<small>${artLenke(s.a)}</small></div><span class="mqgn">${hoyre}</span></li>`;
const msMer=(n,av,steg=MSVIS)=>n<av?`<button class="bt mqm" data-do="msflere">Show ${Math.min(steg,av-n)} more</button>`:'';
/* ---------- Grafen ---------- */
// Punktene i en periode: timer per dag i uker og måneder, og per måned i år og alt.
function msPunkter(p,per=msPer){
  const nå=key(Date.now()),b=p.b<nå?p.b:nå;if(per==='mnder'||(per==='aar'||per==='alt')&&until(b)-until(p.a)>62){const L=[];for(let m=p.a.slice(0,7);m<=b.slice(0,7);m=mndFlytt(m,1))L.push({k:m,l:fmt(from(m+'-01'),{month:'short'}),full:fmt(from(m+'-01'),{month:'long',year:'numeric'})});return L}
  const L=[];for(let k=p.a;k<=b;k=pluss(k,1))L.push({k,l:per==='uke'?fmt(from(k),{weekday:'short'}):fmt(from(k),SH),full:k===nå?'Today':fmt(from(k),{weekday:'long',day:'numeric',month:'long'}).replace(',','')});return L;
}
const msFordel=(L,P)=>{const n=L[0]?.k.length===7?7:10,T=msRegn('fordelt'+n,P,()=>new Map,(T,P)=>{for(const x of P){const k=n===7?x.k.slice(0,7):x.k;T.set(k,(T.get(k)||0)+x.m/60)}return T},msKopi);return k=>T.get(k)||0};
function msGraf(p,P,F){
  const L=msPunkter(p),t=msFordel(L,P),mnd=L[0].k.length===7;if(L.length<2)return'';const S=[{n:p.n,f:'var(--acc)',D:L.map(x=>x.k<(mnd?p.f.slice(0,7):p.f)?null:t(x.k))}];
  // Perioden før vises dag for dag ved siden av, stiplet. I et år er det måned mot måned når det har gått to måneder.
  if(F){const b=mnd&&F.hel||F.b,Q=msPunkter({a:F.a,b},mnd?'mnder':'mnd'),q=msFordel(Q,msInni({a:F.a,b}));S.push({n:F.n,f:'var(--mut)',stipl:true,D:L.map((_,i)=>Q[i]?q(Q[i].k):null)})}
  return`<section class="mqg">${hdr(mnd?'Hours a month':'Hours a day','',F?`<div class="mqt"><span><i style="--f:var(--acc)"></i>${esc(p.n)}</span><span><i class="pr2"></i>${esc(F.n)}</span></div>`:'')}${linjer(S,L,{flate:true,tekst:true,naa:mnd&&!F&&L.at(-1).k===key(Date.now()).slice(0,7),ord:'Listened',tom:'Not counted yet'})}</section>`;
}
/* ---------- Når på dagen, og hva du gjorde imens ---------- */
// Sekundene i hver time på klokka, for hver ukedag fra mandag. Et vanlig døgn er 24 like timer fra midnatt. Der klokka stilles, og etter midnatt, leses timen av klokka.
const msTimer=P=>msRegn('uketimer',P,()=>Array.from({length:7},()=>Array(24).fill(0)),(H,P)=>{
  let k='',t0=0,helt=false,u=0;for(const x of P){if(x.k!==k){k=x.k;const d=from(k);u=(d.getDay()+6)%7;t0=+d/1e3;helt=+from(pluss(k,1))/1e3-t0===86400}
    for(let t=x.s,e=x.s+x.m;t<e;){const q=helt&&t>=t0&&t-t0<86400?Math.floor((t-t0)/3600):-1,d=q<0&&new Date(t*1e3),n=Math.min(e,q<0?new Date(t*1e3).setMinutes(60,0,0)/1e3:t0+(q+1)*3600);H[q<0?(d.getDay()+6)%7:u][q<0?d.getHours():q]+=n-t;t=n}}
  return H},H=>H.map(r=>[...r]));
const UKEDAGER=['Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays','Sundays'];
function msNaar(P){
  const H=msTimer(P),M=Math.max(1,...H.flat()),d=H.findIndex(r=>r.includes(M)),h=d<0?0:H[d].indexOf(M),I=msImens(P),s=I.spill+I.kode+I.annet,rad=(i,n,m)=>m>=60?`<li>${ic(i)}<div>${n}</div><span>${msTid(m)}</span><span class="mqf m">${msPst(m,s)}</span></li>`:'',kl=h=>p2(h%24)+':00',naar=`on ${UKEDAGER[d]} between ${kl(h)} and ${kl(h+1)}`;
  return`<section>${hdr('When you listen',d<0?'':'Most '+naar)}<div class="mukr" role="img" aria-label="Hours of the week${d<0?'':', most '+naar}">${H.map((r,u)=>`<b>${WD[u]}</b>${r.map((m,i)=>`<i${m>=60?` style="--v:${Math.round(16+84*m/M)}%"`:''} data-tip="${UKEDAGER[u]}, ${kl(i)} to ${kl(i+1)}\nListened\t${m>=60?msTid(m):'Nothing'}"></i>`).join('')}`).join('')}<b></b>${H[0].map((_,i)=>`<s>${i%6?'':p2(i)}</s>`).join('')}</div>${msListe([rad('gamepad-2','While gaming',I.spill),rad('terminal','While coding',I.kode),rad('monitor','Everything else',I.annet)])}</section>`;
}
const sjVenter=P=>`${hdr('Genres','')}<p class="m">${lyPaa()&&P.length?'Your genres show up here soon.':'No genres in this period.'}</p>`;
function msSjanger(P){
  const G=sjSum(P),f=sjFarger();if(G.kjent<60)return`<section>${sjVenter(P)}</section>`;const V=G.L.slice(0,6),rest=add(G.L.slice(6).map(x=>x.m)),R=[...V.map(x=>[sjNavn(x.g),x.m,f(x.g)]),...(rest?[['Other genres',rest,MSREST]]:[]),...(sjVisU(G)?[[SJUTEN,G.ukjent,MSUTEN]]:[])];
  return`<section>${hdr('Genres','')}<div class="mqs" role="img" aria-label="${esc(R.map(r=>`${r[0]} ${msPst(r[1],G.alt)}`).join(', '))}">${R.map(r=>`<i style="flex:${Math.max(1,Math.round(r[1]))};--f:${r[2]}" data-tip="${esc(`${r[0]}\t${msTid(r[1])}`)}"></i>`).join('')}</div>${msListe(R.map((r,i)=>`<li><i class="mqp" style="--f:${r[2]}"></i><div>${i<V.length?sjKnapp(V[i].g):esc(r[0])}</div><span>${msTid(r[1])}</span><span class="mqf m">${msPst(r[1],G.alt)}</span></li>`))}</section>`;
}
/* ---------- Fanene ---------- */
function msOversikt(p,P,F){
  const T=msSum(P),Q=F&&{...msSum(msInni(F)),...{a:F.a}},G=sjSum(P),nå=key(Date.now()),dager=Math.max(1,until(p.b<nå?p.b:nå)-until(p.a>p.f?p.a:p.f)+1),førD=msForst(msAlle()),før={size:[...førD.values()].filter(k=>k<p.a).length},nye=T.A.filter(x=>!(førD.get(x.k)<p.a)).length,fl_=artFlytt(Q);
  const topp=G.L[0]&&G.kjent>=60,mest=T.S[0];
  sangListe=sangMusNk();return igRad()+kpi([['clock','bl','Listened',msTid(T.m),Q?delta(T.m,Q.m):'',`${msTid(T.m/dager)} a day`],['music','li','Songs played',nf(T.n),Q?delta(T.n,Q.n):'',fl(T.S.length,'different song')],['mic-vocal','or','Artists',nf(T.A.length),'',før.size?`${nye?nf(nye):'None'} new ${msPer==='uke'?msBak?'that week':'this week':'in '+esc(p.n)}`:T.A[0]?`Most: ${esc(T.A[0].n)}`:'None yet'],
    topp?['sparkles','gr','Top genre',`<span class="${G.L[0].g.length>12?'mqlg':''}" title="${esc(sjNavn(G.L[0].g))}">${esc(sjNavn(G.L[0].g))}</span>`,'',`${msPst(G.L[0].m,G.alt)} of your listening`]:['repeat','gr','Most played',mest?fl(mest.c,'time'):'–','',mest?esc(mest.t):'No songs yet']])+nypRad(p)+msGraf(p,P,F)+
    `<div class="r lik"><section>${hdr('Top artists','',T.A.length>5?'<button class="bt" data-do="msfane" data-id="muart">See all</button>':'')}${msListe(T.A.slice(0,5).map((x,i)=>artRad(x,i,Q?fl_(x.k,i):null)))}</section><section>${hdr('Top songs','',T.S.length>5?'<button class="bt" data-do="msfane" data-id="musang">See all</button>':'')}${msListe(T.S.slice(0,5).map((s,i)=>sangRad(s,i)))}</section></div>`+
    `<div class="r lik">${msSjanger(P)}${msNaar(P)}</div>`;
}
const msIPer=p=>msPer==='alt'?`since ${fmt(from(p.f),{day:'numeric',month:'long',year:'numeric'})}`:msPer==='uke'?/week/.test(p.n)?p.n.toLowerCase():esc(p.n):'in '+esc(p.n);
// Andelen hver sjanger har av hver måned, som bånd som følger hverandre.
function sjBaand(p,P,G,f){
  const L=msPunkter(p,'mnder').filter(x=>x.k>=p.f.slice(0,7));if(L.length<3)return'';const N=G.L.slice(0,7).map(x=>x.g),M=msMnd(P),D=L.map(l=>{const q=M.get(l.k),S=sjAv(q?.A||[],q?.alt||0);return S.kjent?[...N.map(g=>(S.L.find(x=>x.g===g)?.m||0)/S.alt),add(S.L.filter(x=>!N.includes(x.g)).map(x=>x.m))/S.alt,sjVisU(S)?S.ukjent/S.alt:0]:null}),I=D.map((d,i)=>d?i:-1).filter(i=>i>=0);if(I.length<3)return'';
  const x=i=>i/(L.length-1)*100,navn=[...N,'',null],bn=g=>g?sjNavn(g):g===''?'Other genres':SJUTEN;let under=I.map(()=>0);const B=navn.map((g,j)=>{const over=I.map((i,n)=>under[n]+D[i][j]),pkt=A=>A.map((v,n)=>[x(I[n]),100-v*100]),ned=curve(pkt(under).reverse()),h=over.some((v,n)=>v>under[n]+1e-6)?`<path style="fill:${g?f(g):g===''?MSREST:MSUTEN}" d="${curve(pkt(over))}L${ned.slice(1)}Z"/>`:'';under=over;return h}).join('');
  return`<section>${hdr('How your taste moved','')}<div class="mqv"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${B}</svg>${L.map((l,i)=>`<u style="left:${x(i)}%;width:${100/L.length}%" tabindex="0" role="img" data-tip="${esc([l.full,...(D[i]?navn.map((g,j)=>[g,D[i][j]]).filter(q=>q[1]>0).sort((a,b)=>b[1]-a[1]).map(q=>`${bn(q[0])}\t${Math.round(q[1]*100)}%`):['No music'])].join('\n'))}"><s>${l.l}</s></u>`).join('')}</div></section>`;
}
function msSjangrer(p,P){
  const G=sjSum(P),f=sjFarger();if(G.kjent<60)return`<section>${sjVenter(P)}</section>`;const flere=until(p.b)-until(p.a)>62,navn=msRegn('navn',P,()=>new Map,(M,P)=>{for(const x of P)M.set(x.ar,x.a);return M},msKopi);
  const A=new Map,SM=new Map;if(flere)for(const[m,q]of msMnd(P)){A.set(m,q.alt);for(const[k,v]of q.A){const s=sjFor(k)[0];if(!s)continue;const M=SM.get(s)||new Map;M.set(m,(M.get(m)||0)+v);SM.set(s,M)}}
  const best=g=>{const[m,v]=[...SM.get(g)].map(([m,v])=>[m,v/A.get(m)]).sort((a,b)=>b[1]-a[1])[0];return`Biggest in ${fmt(from(m+'-01'),{month:'long'})}, ${Math.round(v*100)}%`};
  const OV=sjSanger(msSum(P).S);
  return(flere?sjBaand(p,P,G,f):'')+`<section>${hdr('All genres','')}${msListe(G.L.map(x=>`<li class="sj">${sjSpill(x.g)}<i class="mqp" style="--f:${f(x.g)}"></i><div data-tip="${esc(`${sjNavn(x.g)}\n${fl(x.A.size,'artist')}${flere?'\n'+best(x.g):''}`)}">${sjKnapp(x.g)}</div><span class="sja">${rank(x.A).slice(0,2).map(([k])=>`<a href="${artAdr(navn.get(k))}">${artBolge(k)}<span class="el">${esc(navn.get(k))}</span></a>`).join('')}</span><span class="sjb">${sjTopp(OV.get(x.g)?.[0])}</span><span>${msTid(x.m)}</span><span class="mqf m">${msPst(x.m,G.alt)}</span></li>`).concat(sjVisU(G)?`<li class="sj">${lstKan()?'<span class="sjtom"></span>':''}<i class="mqp" style="--f:${MSUTEN}"></i><div class="m">${SJUTEN}</div><span class="sja"></span><span class="m sjb"></span><span>${msTid(G.ukjent)}</span><span class="mqf m">${msPst(G.ukjent,G.alt)}</span></li>`:[]))}</section>`+sjDoegn(P,G,f);
}
/* ---------- Den første uka ---------- */
function msForste(P,f){
  const T=msSum(P),n=-until(f)+1,S=msFordel([{k:f}],P),D=Array.from({length:7},(_,i)=>{const k=pluss(f,i);return{k,m:S(k),nå:!until(k),ute:until(k)>0}}),M=Math.max(1,...D.map(d=>d.m)),mest=T.S[0],mm=mndFlytt(f.slice(0,7),f.endsWith('-01')?1:2)+'-01',helt=until(mm)-until(f);
  const neste=(t,u,p)=>`<div><b>${t}</b><span class="m">${u}</span>${bar(p)}</div>`;
  return kpi([['clock','bl','Listened',msTid(T.m),'',n===1?'On your first day':`In your first ${n} days`],['music','li','Songs played',nf(T.n),'',fl(T.S.length,'different song')],['mic-vocal','or','Artists',nf(T.A.length),'',T.A[0]?`Most: ${esc(T.A[0].n)}`:'None yet'],['repeat','gr','Most played',mest?fl(mest.c,'time'):'–','',mest?esc(mest.t):'No songs yet']])+
  `<section>${hdr('Your first week','')}<div class="mq7">${D.map(d=>`<div class="${d.ute?'ute':''}"><b>${d.ute?'':d.m>=1?dur(d.m):'None'}</b><i style="height:${d.ute?16:Math.max(1,d.m/M*100)}%"></i><span class="m">${d.nå?'Today':fmt(from(d.k),{weekday:'short'})+' '+from(d.k).getDate()}</span></div>`).join('')}</div></section>
  <div class="r lik"><section>${hdr('Artists so far','')}${msListe(T.A.slice(0,5).map((x,i)=>artRad(x,i,null,false)))}</section><section>${hdr('Last played','')}${msListe([...P].reverse().slice(0,5).map(x=>sangRad(x,0,`${x.k===key(Date.now())?'':fmt(from(x.k),{weekday:'short'})+' '}${klok(x.s*1e3)}`,false)))}</section></div>
  <section>${hdr('What comes next','')}<div class="mqk">${neste('Top artists and songs',`After a week. ${n} of 7 days`,n/7*100)}${neste('Compared with last month',`From ${fmt(from(mm),{day:'numeric',month:'long'})}`,n/Math.max(1,helt)*100)}</div></section>`;
}
/* ---------- Siden ---------- */
const msFaner=N=>`<nav class="fnr pcfn mqn2" aria-label="Pages in Music">${N.map(k=>`<button data-do="msfane" data-id="${k}" aria-pressed="${muFane===k}">${MUFANER[k]}</button>`).join('')}</nav>`;
const msValg=()=>`<button class="bt" data-do="msinnst">${ic('settings')}Settings</button>`;
// Undersidene som har noe å vise. Uten avspillinger er det bare listene.
// Menyen spør om sidene flere ganger per tegning, så artistene i en liste over avspillinger samles én gang.
const msArH=new WeakMap,msArNokler=P=>{let A=msArH.get(P);if(!A)msArH.set(P,A=[...msForst(P).keys()]);return A};
const msSider=(P=msAlle())=>P.length?Object.keys(MUFANER).filter(k=>k==='musjang'?msArNokler(P).some(a=>sjFor(a).length):k!=='mualb'||msAlbum(P).size):store.lister?.length?['mulister']:[];
// Er perioden tom, sier siden når du sist hørte på noe. Ser du bakover, går knappen tilbake til nå.
const msTom=(p,P)=>tomSide('music',`No music ${msIPer(p)}`,`You last listened ${muSist(P.at(-1).k)}.`,msBak?`<button class="bt bk" data-do="msper" data-id="${msPer}">Go to this ${MSPER[msPer].toLowerCase()}</button>`:'');
function musikkside(){
  const q=muAdr(),l=lstSide();if(l)return l.auto?alSide(l):listeside(l);if(sgHer())return sjangerside(sgHer());if(mpHer())return mpSide(mpHer());if(q.a)return q.hva==='vs'?motside(q.a,q.n):q.hva==='album'?albumside(q.a,q.n):q.hva==='song'?sangside(q.a,q.n):artistside(q.a);const P=msAlle(),idag=MSDEL.get(P)?.[1]||[],f=P[0]?.k;
  const under=idag.length?`${msTid(add(idag.map(x=>x.m)))} today, ${fl(idag.filter(x=>x.m>=MSFULL).length,'song')}`:'No music today yet';
  if(!f&&!store.lister?.length)return['Music','What you listen to on this PC',msValg(),`<section>${lyPaa()?tomSide('music','No music yet','Play a song in Spotify, Apple Music, TIDAL or YouTube Music, and it shows up here. Everything stays on this PC.'):tomSide('music','Music is turned off','MAYA doesn’t remember what you listen to.','<button class="bt bk" data-do="lypaa">Turn on</button>')}</section>`];
  abPeriode();const første=!!f&&-until(f)<7,av=lyPaa()?'':'<section class="mqa"><span>MAYA isn’t counting your music right now.</span><button class="bt" data-do="lypaa">Turn on</button></section>',N=msSider(P);if(f&&!N.includes(muFane))muFane='muover';if(!f)muFane='mulister';if(muFane==='mulister')return['Music',under,msValg(),av+msFaner(N)+lstFane()];
  if(første){const p={...msPeriode('alt',0)},per=msPer;msPer='alt';try{return['Music',under,muFane==='muhist'?hiValg():msValg(),av+msFaner(N)+(muFane==='muart'?msArtister(p,P,null):muFane==='mualb'?msAlbumer(p,P):muFane==='musang'?msSanger(p,P):muFane==='musjang'?msSjangrer(p,P):muFane==='muhist'?msHistorie():msForste(P,f))]}finally{msPer=per}}
  const p=msPeriode(),I=msInni(p,P),F=msForrige(p),eldre=msPer!=='alt'&&p.a>f,velg=`<span class="mqper"><div class="ss" role="group" aria-label="Period">${Object.entries(MSPER).map(([k,t])=>`<button data-do="msper" data-id="${k}" aria-pressed="${msPer===k}">${t}</button>`).join('')}</div>${msPer==='alt'?'':`<button class="bt" data-do="msvelg" id="msvelg" aria-haspopup="menu">${esc(p.n)}${ic('chevron-down')}</button><button class="bt ikon" data-do="msbla" data-id="1" aria-label="Earlier" title="Earlier" ${eldre?'':'disabled'}>${ic('chevron-left')}</button><button class="bt ikon" data-do="msbla" data-id="-1" aria-label="Later" title="Later" ${msBak?'':'disabled'}>${ic('chevron-right')}</button>`}</span>`;
  const inn=muFane==='muhist'?msHistorie():!I.length?`<section>${msTom(p,P)}</section>`:muFane==='muart'?msArtister(p,I,F):muFane==='mualb'?msAlbumer(p,I):muFane==='musang'?msSanger(p,I):muFane==='musjang'?msSjangrer(p,I):msOversikt(p,I,F);
  return['Music',under,muFane==='muhist'?hiValg():velg,av+msFaner(N)+inn];
}
const MSDO={msfane:k=>{muFane=k;msAntall=1;abVis=ABMER;mabVis=MABMER;if(page==='musikk'&&!muDyp())draw();else location.hash='musikk'},msper:k=>{msPer=k;msBak=0;msAntall=1;draw()},msbla:d=>{msBak=Math.max(0,msBak+ +d);msAntall=1;draw()},msflere:()=>{msAntall++;draw()},msinnst:()=>tilInnst('Music history','Menu and bars')(),
  msvelg:()=>{const r=$('msvelg')?.getBoundingClientRect(),f=msAlle()[0]?.k;if(!r||!f)return;const L=[];for(let i=0;i<24;i++){const p=msPeriode(msPer,i);if(p.b<f)break;L.push(['calendar',p.n,()=>{msBak=i;msAntall=1;draw()},{valgt:msBak===i}])}meny(L,r.left,r.bottom+6)}};
/* Timene over tid på Overview: kurven former seg om til den nye perioden, og tallene på aksen kommer til slutt (Mathias valgte A 2.1.2027, an-musgraf). */
// k er perioden. Pilene og måneden du velger, rører den ikke, for da glir hele siden. Flaten følger kurven, og den stiplede fra perioden før toner inn.
function mskuDel(){
  const g=page==='musikk'&&document.querySelector('#view .mqg'),c=g&&g.querySelector('path.c:not(.us)'),k=document.querySelector('[data-do=msper][aria-pressed=true]')?.dataset.id;
  return c&&k?{g,k,E:[c,g.querySelector('path.fl'),...glAlle('.gl em,.col s,.naap,.naad,path.c~path',g)]}:null;
}
const mskuFor=()=>{const x=mskuDel();return x&&{...x,d:cmkuNaa(x.E[0]),G:x.E.map(e=>e?glGaar(e):[])}};
function mskuGli(F){
  const N=F&&mskuDel();if(!N||N.g===F.g)return;if(N.k===F.k){N.E.forEach((e,i)=>{if(e)glVidere(e,F.G[i]||[])});return}if(!glFersk())return;
  const[c,f,...L]=N.E,d=c.getAttribute('d'),T={duration:440,easing:GLSTOR},a=cmkuFin(F.d),b=cmkuFin(d),O=L.map(e=>getComputedStyle(e).opacity);if(!a||!b||d===F.d)return;
  glSpill(c,[{d:a},{d:b}],T);if(f)glSpill(f,[{d:cmkuFin(F.d,true)},{d:cmkuFin(d,true)}],T);L.forEach((e,i)=>glSpill(e,[{opacity:0},{opacity:0,offset:.4},{opacity:O[i]}],{duration:440,easing:'linear'}));
}
