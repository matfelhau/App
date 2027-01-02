/* Game Market: slik settes prisene. Settes inn etter marked.js av build.py. */
// Grunnverdien følger hvor mye du spiller, målt mot det du pleier. Svingningen ligger oppå, og snittet av den er null. Prisen er grunnverdi * e^svingning.
// store.nykurs={d: dagen regelen kom, f: et tilfeldig tall som lagres én gang, n: {nytt navn: navnet svingningen begynte med}}. Regelen gjelder fra midnatt etter d. Dagene før regnes som før og endres aldri.
const BK={
  K:.03,        // en helt vanlig uke gir 3 %
  TAK:100,      // til den nye balansen kom, var økningen over 100 coins like stor i coins, ikke i prosent
  MINUKE:120,   // børsen venter aldri mindre enn to timer i uken når den regner økning
  HALV:30,      // halveringstid i dager for det børsen venter
  FALL:.02,     // høyst 2 % av avstanden ned til gulvet per dag
  GULV:.5,      // gulvet er halvparten av det høyeste grunnverdien har vært
  NY:20,NYDAGER:28,NYGANG:2, // et nytt spill starter på 20 og stiger dobbelt så fort de første 28 dagene
  SVING:.02,TILBAKE:10, // en vanlig dag svinger prisen rundt 2 %, og halve utslaget er borte etter ti dager
  APENT:.1};    // ti minutter der spillet bare er åpent, flytter prisen like mye som ett minutt der du spiller
// store.nykurs.m er dagen det levende markedet kom (markedet.js): rolige og urolige tider, nyheter, og handlene til de andre flytter prisen. Gjelder fra midnatt etter den.
const levende=k=>typeof store.nykurs?.m==='string'&&k>store.nykurs.m&&k>store.nykurs.d;
// store.nykurs.o er dagen åpen tid begynte å telle i prisen. Gjelder fra midnatt etter den. Det er ikke noe tak på den.
const bkApenPaa=k=>typeof store.nykurs?.o==='string'&&k>store.nykurs.o;
// Når spillet er åpent uten å ligge foran, i sekunder etter midnatt: days[k].aap[spill] er hele tiden det er åpent, og days[k].f[spill] det som lå foran.
const bkApenHusk=new WeakMap,bkListe=(o,g)=>o&&has(o,g)&&Array.isArray(o[g])&&o[g].every(Number.isFinite)?o[g]:[];
function bkApen(g,k){
  const d=store.days[k],A=bkListe(d?.aap,g),F=bkListe(d?.f,g);if(!A.length)return A;const merke=`${A.length}|${A.at(-1)}|${F.length}|${F.at(-1)}`,h=bkApenHusk.get(A);if(h?.merke===merke)return h.U;
  const foran=loggSlaaI(F,0),U=[];for(let[i,L]=[0,loggSlaaI(A,0)];i<L.length;i+=2){let a=L[i];const b=L[i+1];for(let j=0;j<foran.length&&foran[j]<b;j+=2)if(foran[j+1]>a){if(foran[j]>a)U.push(a,foran[j]);a=foran[j+1]}if(a<b)U.push(a,b)}
  bkApenHusk.set(A,{merke,U});return U;
}
// Minuttene det bare har vært åpent fram til sekundet s den dagen, og det de teller for prisen.
const bkApenMin=(g,k,s=Infinity)=>{const U=bkApen(g,k);let m=0;for(let i=0;i<U.length&&U[i]<s;i+=2)m+=Math.min(s,U[i+1])-U[i];return m/60},bkTillegg=(g,k,s)=>bkApenPaa(k)?BK.APENT*bkApenMin(g,k,s):0;
const nyKurs=k=>!!store.nykurs&&k>store.nykurs.d,bkBunn=()=>nyKurs(key(Date.now()))?1:10;
/* ---------- Svingningen ---------- */
// bkHak kan begynne der en annen tekst sluttet, så det som er likt i mange kast, bare regnes én gang.
const bkHak=(t,h=2166136261)=>{for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return h};
const bkKast=(t,fra)=>{let h=bkHak(t,fra);h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^h>>>16)>>>0)/4294967296};
const bkNorm=(t,fra)=>{const u=Math.max(1e-9,bkKast(t+'a',fra)),v=bkKast(t+'b',fra);return Math.max(-2.5,Math.min(2.5,Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)))};
const bkFro=(g,k)=>`${store.nykurs.f}|${store.nykurs.n?.[g]??g}|${k}`;
const BKHALV=2**(-1/BK.TILBAKE),bkNeste=(S,norm)=>S*BKHALV+BK.SVING*norm;
// Dagens kast for et spill, regnet én gang.
const bkDagN=new Map,bkKastene=g=>{const b=bkFro(g,'');let M=bkDagN.get(b);if(!M)bkDagN.set(b,M=new Map);return k=>{let v=M.get(k);if(v===undefined)M.set(k,v=bkNorm(b+k));return v}};
// Svingningen når f av dagen er gått. Halver tiden igjen og igjen, så samme sekund alltid gir samme svar, uansett hva som vises.
// Dagene som er over, regnes med de samme klokkeslettene hver gang All tegnes. bkTegnet har svaret for dem, bare mens bsRegn tegner, og bare for ett spill. Handlene de andre har gjort, legges til utenom.
let bkTegnet=null;
function bkSving(S,fro,f,o){
  if(bkTegnet&&o){let h=bkTegnet.get(o);if(h?.S!==S)bkTegnet.set(o,h={S,M:new Map});let v=h.M.get(f);if(v===undefined)h.M.set(f,v=bkSvingFor(S,fro,f,o));return v+lmHopp(o,f)}
  return bkSvingFor(S,fro,f,o)+(o?lmHopp(o,f):0);
}
function bkSvingFor(S,fro,f,o){
  const V=BK.SVING*(o?o.u:1);let a=0,b=1,A=S,B=o?S*LM.HALV+V*o.n+(o.r||0):bkNeste(S,bkNorm(fro)),i=1;
  for(let n=0;n<17&&f!==a;n++){const m=(a+b)/2,M=(A+B)/2+V*Math.sqrt(b-a)/2*(o?lmBit(o,fro,i):bkNorm(fro+':'+i));if(f<m){b=m;B=M;i=2*i}else{a=m;A=M;i=2*i+1}}
  return A+(B-A)*(f-a)/(b-a);
}
/* ---------- Grunnverdien ---------- */
const bkTeller=(x,U)=>Math.min(x,2*U)+.5*Math.max(0,Math.min(x-2*U,2*U)); // fullt til dobbel uke, halvt til firedobbel, så ingenting
// s.ny er dager med den nye balansen (mynt.js): ingen rett linje over 100 coins, og w er minuttene så langt denne uken, fra mandag, akkurat som for coins.
// s er spillet da dagen begynte: L grunnverdien, E minutter i en vanlig uke, topp det høyeste L har vært, w og w14 minuttene de siste 6 og 13 dagene, alder i dager, S svingningen.
function bkGrunn(s,m,f=1,pause=false){
  const ff=s.fra?knFra(s.fra,f):f; // så mye av dagens fall som er kommet
  const U=Math.max(BK.MINUKE,s.E),opp=BK.K*(s.alder<BK.NYDAGER&&!s.mm?BK.NYGANG:1)*(s.ny?s.L:Math.min(s.L,BK.TAK))*(s.o?lmVane(s,m,f,U):bkTeller(s.w+m,U)-bkTeller(s.w,U))/U;
  const gulv=Math.min(s.L,Math.max(10,BK.GULV*s.topp)),savn=pause||s.alder<14||s.E<=0?0:Math.max(0,1-(s.w14+m)/s.E);
  return(s.L+opp-(s.L-gulv)*BK.FALL*savn*ff)*(s.o?Math.exp(lmNytt(s.o,m)):1)*(s.fall&&!pause?knFall(s,m,ff):1);
}
// spilt er minuttene du har spilt, uten tiden spillet bare var åpent. En ny versjon (versjonpris.js) løfter prisen bare for dem.
const bkPris=(s,m,f,fro,pause,spilt=m)=>Math.max(s.r?RT.BUNN:1,bkGrunn(s,m,f,pause)*Math.exp(s.fra<1&&s.r?knSving(s,fro,f):bkSving(s.S,fro,f,s.o))*Math.exp(vrNaa(s,spilt,f))),bkSum=(Z,n)=>{let s=0;for(let i=Math.max(0,Z.length-n);i<Z.length;i++)s+=Z[i];return s};
// PC-en var aldri på: alt står stille. Dager i rad på pause uten spilling: bare fallet venter.
const bkAv=k=>typeof store.hvile==='string'&&k>=store.hvile&&k<key(Date.now())&&!has(store.days,k)&&!store.pausedag?.includes(k),bkPause=k=>rpPaa(k)&&mins(-until(k),'c:Spill')<1;
// Prisene for ett spill fra dag i0, som er den første med den nye regelen. M er minuttene hver dag, P prisene før, og fra dagen spillet kom på børsen.
// Hver dag åpnes, og lukkes når den er over. Mellom dem handler de andre spillerne, i det levende markedet.
function bkGang(g,M,P,i0,fra,D,del){
  const n=M.length,T=[],Z=fra<i0?M.slice(Math.max(0,i0-13),i0):[],a=1-2**(-1/BK.HALV),kast=bkKastene(g),VD=vrDager(g),G={T,Z,s:null,kon:[]};
  G.apne=i=>{
    const x=G.kon.at(-1);if(x&&x[1]===null){if(!(i>x[0]&&(mxEr(g)?mxNok(g,D[x[0]].k,D[i-1].k):M[i]>=1))){P[i]=0;return}x[1]=i;Z.length=0;G.s={L:BK.NY,E:0,topp:BK.NY,alder:0,S:0}}
    if(!G.s){if(fra<0||i<fra){P[i]=BK.NY;return}G.s=fra<i0?{L:P[i0-1],E:add(M.slice(Math.max(0,i0-28),i0))/4,topp:P[i0-1],alder:99,S:0}:{L:BK.NY,E:0,topp:BK.NY,alder:0,S:0}}
    const s=G.s={...G.s,w:bkSum(Z,6),w14:bkSum(Z,13)};if(mxEr(g))s.mm=true; // ny musikk vokser ikke dobbelt, som nye spill gjør
    if(D[i].ny){s.ny=true;s.w=0;for(let j=i-D[i].ud;j<i;j++)s.w+=M[j]||0}if(D[i].liv)s.o=lmDag(g,D[i].k,s,kast);else delete s.o;s.kts||=0;s.fall=knPaa(D[i].k)&&s.tom>=KN.KORT&&s.tom>=knVent(M,i);const vent=s.fall&&D[i].st?D[i].av?1:D[i].fra:0;if(vent)s.fra=vent;else delete s.fra;if(D[i].tr){s.r=rtNeste(g,D[i].k,s.r,s);s.o.r=rtDrag(s.r);if(s.fall&&vent!==1)s.o.u*=RT.FALLURO}if(VD?.has(D[i].k))s.vd=true;else delete s.vd;T[i]=s;
  };
  G.lukk=i=>{
    let s=G.s;if(!T[i])return;const m=M[i],{k,av,pause}=D[i];
    if(i===n-1){P[i]=bkPris(s,m,del,bkFro(g,k),pause,G.M?.[i]??m);return}
    const v=vrNaa(s,G.M?.[i]??m,1);
    const neste=()=>s.o?s.S*LM.HALV+BK.SVING*s.o.u*s.o.n+(s.o.r||0)+lmHopp(s.o,2):bkNeste(s.S,kast(k));
    // Et spill som er lagt til, men ikke spilt ennå, er fortsatt nytt den dagen du begynner.
    if(!m&&!s.alder&&!s.E&&!Z.length){if(!av||s.r)s={...s,S:neste()}}
    // Dager PC-en var av, regnes som en dag uten bruk, men vanen din står. Da er kursen den samme før og etter at dagen er over.
    else if(av&&s.r){const L=bkGrunn(s,m,1,pause);s={...s,L,topp:Math.max(s.topp,L),S:neste()}}
    else if(!av){const L=bkGrunn(s,m,1,pause);Z.push(m);s={L,E:s.alder<14?bkSum(Z,13)/Math.min(13,Z.length)*7:s.E+a*((s.ny?Math.min(bkSum(Z,7),GM.VANE*Math.max(BK.MINUKE,s.E)):7*m)-s.E),topp:Math.max(s.topp,L),alder:s.alder+1,S:neste(),...(s.r?{r:s.r}:{}),...knTell(s,m,k,pause)}}
    if(v>1e-4)s={...s,v};else if(s.v){s={...s};delete s.v}
    G.s=s;P[i]=Math.max(s.r?RT.BUNN:1,s.L*Math.exp(s.S)*Math.exp(s.v||0));const k1=D[i+1].k,lås=knLaast(g);if(lås.includes(k1)||s.L<=KN.BUNN&&T[i].fall&&T[i].fra!==1&&k1>(lås.at(-1)||''))G.kon.push([i+1,null]);
  };
  for(let i=0;fra>=i0&&i<fra;i++)P[i]=BK.NY; // før det kom på børsen, står det på startprisen
  return G;
}
// Når på dagen PC-en først ble brukt, som en del av dagen, og 1 i dag til den er brukt. Da ender en dag ingen brukte den, likt enten MAYA sto åpen eller ikke.
const bkForste=k=>{if(!has(store.days,k))return k===key(Date.now())?1:0;const i=(store.days[k].h||[]).findIndex(x=>x>0);return i>0?i/24:0};
// Dagene med den nye regelen, regnet én gang for alle spillene. i0 er den første av dem.
function bkDager(n){
  const N=Array.from({length:n},(_,i)=>dagNk(n-1-i)),i0=store.nykurs?N.findIndex(nyKurs):-1;if(i0<0)return null;
  return{i0,D:N.map((k,i)=>i<i0?null:{k,av:bkAv(k),pause:bkPause(k),liv:levende(k),tr:rtPaa(k),ny:myPaa(k)&&levende(k),st:knStille(k),fra:knStille(k)?bkForste(k):0,ud:(from(k).getDay()+6)%7})};
}
// Den ekte prisen på et klokkeslett den dagen.
function bkBane(K,g,k,S,graf){
  const P=K.get(g)||[],i=P.length-1-dgSiden(k),s=K.st?.get(g)?.[i],m=dagBit(g,k,S,graf),mf=mxF(g);if(!s)return Object.assign(()=>P[i]??BK.NY*mf,{okter:m.okter,m});
  if((bkAv(k)||mxEr(g)&&mxStille(k))&&!s.r){const p=Math.max(1,s.L*Math.exp(s.S)*Math.exp(s.v||0))*mf;return Object.assign(()=>p,{okter:m.okter,m})}
  const fro=bkFro(g,k),pause=bkPause(k),a=+from(k);return Object.assign(T=>mf*bkPris(s,m(T)+bkTillegg(g,k,(T-a)/1e3),dagdel(T,k),fro,pause,m(T)),{okter:m.okter,m});
}
// Var spillet på børsen da dagen for d dager siden var over?
const paaBors=(K,g,d,min=10)=>{const P=K.get(g),i=P?P.length-1-d:-1;return i>=0&&i>=(K.spfra?.get(g)??K.fra?.get(g)??0)&&!knVed(K,g,i)&&(P[i]>min||nyKurs(key(dayAt(d))))};
// Settes én gang, og så lenge dagen varer, gjelder den gamle regelen.
function bkStart(nå=Date.now()){if(demo||!loaded||store.nykurs?.m)return;store.nykurs={d:key(nå),f:Math.floor(Math.random()*2**32).toString(36),...store.nykurs,m:key(nå)};dirty=true}
function bkStartApen(nå=Date.now()){if(demo||!loaded||!store.nykurs?.m||store.nykurs.o)return;store.nykurs={...store.nykurs,o:key(nå)};dirty=true}
function bkRensk(s){
  const o=s.nykurs;if(o===undefined)return;if(!o||typeof o!=='object'||typeof o.d!=='string'||!/^\d{4}-\d\d-\d\d$/.test(o.d)||typeof o.f!=='string'||!o.f){delete s.nykurs;return}
  const N=o.n&&typeof o.n==='object'&&!Array.isArray(o.n)?Object.fromEntries(Object.entries(o.n).filter(([,v])=>typeof v==='string')):{};s.nykurs={d:o.d,f:o.f,...(typeof o.m==='string'&&/^\d{4}-\d\d-\d\d$/.test(o.m)?{m:o.m}:{}),...(typeof o.o==='string'&&/^\d{4}-\d\d-\d\d$/.test(o.o)?{o:o.o}:{}),...knRensk(o),...rtRensk(o),...stRensk(o),...vrRensk(o),...(Object.keys(N).length?{n:N}:{})};
}
// Et spill som får nytt navn, beholder svingningen sin. Slås det sammen med et som finnes, gjelder den til det som finnes.
function bkNavn(s,g,n){const o=s.nykurs;if(!o||has(s.apps,n))return;o.n={...o.n,[n]:o.n?.[g]??g};if(o.kn?.[g]){o.kn[n]=o.kn[g];delete o.kn[g]}vrFlytt(o,g,n)}
