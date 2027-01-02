/* Tall som ikke kan hentes bakover, og som sidene får bruk for senere. Bare lagring, ingenting vises her. Settes inn foran start.js av build.py. */
// Alt regnes ut av det MAYA leser fra før. Ingen vindustitler lagres, bare navnet på programmet.
// days[dato].o={program: {time: ganger åpnet}}, .v={program: minutter det sto åpent}, .mt={time: meter med musa},
// .l={spill: [antall målinger, sum prosessor, målinger av skjermkort, sum skjermkort, sum minne, høyeste prosessor, høyeste skjermkort]}.
// .f={program: [start, slutt, start, slutt, ...]}, sekunder etter midnatt, for når det var foran. .ak={økt: [c eller x, prosjekt, start, slutt]} for Claude Code og Codex.
// .akt={økt: [start, slutt, ...]}, stykkene den økta var i arbeid. Ligger for seg, så en eldre utgave ikke kaster økta.
// .aap={spill: [start, slutt, ...]}, sekunder etter midnatt, for hele tiden et spill var åpent, også når det lå foran. Et stykke som er lagret, endres aldri, det siste blir bare lengre.
// Økta til et spill får .ap={program: minutter det sto åpent ved siden av}.
// store.pris={dato: {spill: {halvtime: pris}}}, eldre dager {spill: [første, høyeste, laveste, siste]}. store.vekst={'butikk:id': [navn, [dato, GB], ...]}, bare når størrelsen endrer seg.
// store.koaar=[[spill, inn i køen, ut av køen]]. Datoen er tom for det som lå der da lagringen begynte.
const LOGGDAGER=400,PRISDAGER=30,LOGGHULL=6e4,LOGGSETT=new Map,LOGGIKKE=/^(explorer|javaw?|applicationframehost|textinputhost|systemsettings)$/;let loggSist=0,loggVaken=0,loggSlot='',loggKo=null,loggDag='';
const loggObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),loggPluss=(o,k,v)=>{o[k]=(has(o,k)?o[k]:0)+v};
// Programfilen Windows melder, og navnet MAYA bruker.
function loggNavn(){const M=new Map;for(const n in store.apps){const f=(String(store.apps[n]?.p||'').split('\\').pop().replace(/\.exe$/i,'')||String(store.apps[n]?.f||'')).toLowerCase();if(f&&!LOGGIKKE.test(f)&&!M.has(f))M.set(f,n)}return M}
// Kommer listen sent fordi PC-en har det travelt, var programmene åpne hele tiden. b er sekundene PC-en har vært våken, så dvale regnes aldri med.
function loggApne(W,nå=Date.now(),b=forrige?.b||0){
  const før=loggSist,travel=b>loggVaken&&loggVaken>0&&b-loggVaken<=HULL&&Math.abs(nå-før-(b-loggVaken)*1e3)<6e4,hull=!før||nå<før||nå-før>LOGGHULL&&!travel;loggVaken=b;const dt=hull?0:(nå-loggSist)/6e4;loggSist=nå;if(hull)LOGGSETT.clear();const M=loggNavn(),d=day(nå),t=new Date(nå).getHours();const g=cur&&catOf(cur.n)==='Spill'&&store.sess.findLast(x=>x.n===cur.n),økt=g&&nå-g.e<6e4?g:null;
  for(const f of W){
    const n=M.get(f),sist=LOGGSETT.get(f);LOGGSETT.set(f,nå);if(!n||hull||catOf(n)===HIDE)continue;
    // Et program som mister vinduet et øyeblikk mens det starter, er ikke åpnet to ganger.
    if(sist===undefined||nå-sist>LOGGHULL&&sist!==før){loggPluss((d.o||={})[n]||={},t,1);dirty=true}loggPluss(d.v||={},n,dt);if(catOf(n)==='Spill'&&sist!==undefined)loggAapent(n,sist,nå);if(økt&&n!==økt.n&&catOf(n)!=='Spill')(økt.ap||={})[n]=Math.round(((økt.ap[n]||0)+dt)*100)/100;
    // Minuttene alene er ikke verdt en skriving i minuttet når ingen er ved PC-en. De blir med neste gang noe annet lagres, ellers hvert kvarter.
    if(nå-lastSave>9e5||nå<lastSave)dirty=true;
  }
}
// Hører sekundet x til det siste stykket i L? Klokka kan rettes litt bakover, men er den flyttet mer, er PC-en i en ny tidssone eller stilt, og da begynner et nytt stykke. Ellers ble tiden etter en reise vestover borte.
const loggSamme=(L,x,hull)=>x>=L.at(-2)&&x-L.at(-1)<hull&&L.at(-1)-x<60;
// Når et program var foran. Kommer det tilbake innen ett minutt, er det det samme stykket, så et raskt bytte ikke fyller filen.
function loggForan(n,fra,til){
  for(let a=fra;a<til;){const midnatt=+new Date(new Date(a).setHours(0,0,0,0)),neste=+new Date(new Date(midnatt).setDate(new Date(midnatt).getDate()+1)),b=Math.min(til,neste),L=(day(a).f||={})[n]||=[],x=Math.round((a-midnatt)/1e3),y=Math.round((b-midnatt)/1e3);
    if(L.length&&loggSamme(L,x,60))L[L.length-1]=Math.max(L.at(-1),y);else L.push(x,y);a=b}
}
// Når et spill var åpent. Sommertid og midnatt deles som i loggForan.
function loggAapent(n,fra,til){
  for(let a=fra;a<til;){const D=new Date(a),midnatt=+new Date(D.getFullYear(),D.getMonth(),D.getDate()),neste=+new Date(D.getFullYear(),D.getMonth(),D.getDate()+1),b=Math.min(til,neste),L=(day(a).aap||={})[n]||=[],y=Math.round((b-midnatt)/1e3);let x=Math.round((a-midnatt)/1e3);
    // Listen over vinduer kommer sjeldnere enn det som er foran, og kan begynne litt før stykket.
    if(L.length&&x<L.at(-2)&&L.at(-2)-x<60)x=L.at(-2);if(L.length&&loggSamme(L,x,60)){if(y>L.at(-1)){L[L.length-1]=y;dirty=true}}else if(y>x){L.push(x,y);dirty=true}a=b}
}
// Minuttene et spill var åpent uten å ligge foran, fra dag a til dag b siden. Dager uten .aap er fra før det ble målt, og gir ingenting.
// Mens siden tegnes, finnes dagene med .aap én gang for hver periode, og ikke for hvert spill.
const aapDager=(a,b)=>{const T=bibBuf&&(bibBuf.AP||=new Map),i=a+'|'+b;let D=T?.get(i);if(!D){D=[];for(let k=a;k>=b;k--){const d=store.days[dagNk(k)];if(d?.aap)D.push(d)}T?.set(i,D)}return D};
function bareAapent(n,a,b=a){
  let m=0;for(const d of aapDager(a,b)){const L=has(d.aap,n)?d.aap[n]:null;if(!L)continue;let s=0;for(let i=0;i<L.length;i+=2)s+=L[i+1]-L[i];m+=Math.max(0,s/60-(has(d.a,n)?d.a[n]:0))}return m;
}
// Under fem minutter er bare det å starte og lukke, og nevnes ikke.
const AAPENTMIN=5,aapentTekst=(m,x)=>x>=AAPENTMIN?`, open ${dur(m+x)}`:'';
// Da spillet som er åpent nå, ble åpnet. 0 når det ikke er åpent.
function aapentSiden(n,nå=Date.now()){
  let D=new Date(nå),t=0,til=nå;for(;;){const midnatt=+new Date(D.getFullYear(),D.getMonth(),D.getDate()),L=store.days[key(midnatt)]?.aap?.[n];if(!L?.length||til-(midnatt+L.at(-1)*1e3)>=6e4)return t;t=midnatt+L.at(-2)*1e3;if(L.at(-2)>0)return t;til=midnatt;D=new Date(midnatt-36e5)}
}
// Stykker som ligger nærmere hverandre enn hull, blir ett. De som er kortere enn minst etterpå, tas bort.
function loggSlaaI(L,hull,minst=0){
  const P=[];for(let i=0;i+1<L.length;i+=2)P.push([L[i],L[i+1]]);P.sort((a,b)=>a[0]-b[0]);const U=[];for(const[a,b]of P){const s=U.at(-1);if(s&&a-s[1]<hull)s[1]=Math.max(s[1],b);else U.push([a,b])}return U.filter(([a,b])=>b-a>=minst).flat();
}
// Øktene i Claude Code og Codex. Prosjektet er navnet på mappen, som alt vises i MAYA.
// Er loggen skrevet i to ganger med under fem minutter mellom, jobbet økta i mellomtiden. Stykkene ligger i days[dato].akt, i sekunder etter midnatt.
const AIHULL=3e5;
// Datoen, midnatt og slutten på døgnet der klokka sto da. Et stykke som går over et bytte av tidssone, deles ved byttet.
function soneDogn(t){
  const Z=store.soner||[],D=new Date(t),i=Z.findLastIndex(z=>z[0]<=t);if(i<0||i===Z.length-1)return[key(t),+new Date(D.getFullYear(),D.getMonth(),D.getDate()),+new Date(D.getFullYear(),D.getMonth(),D.getDate()+1)];
  const F=new Intl.DateTimeFormat('en-GB',{timeZone:Z[i][1],hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}),ur=u=>{const p=Object.fromEntries(F.formatToParts(u).map(x=>[x.type,x.value]));return[`${p.year}-${p.month}-${p.day}`,(p.hour*3600+p.minute*60+ +p.second)*1e3+u%1e3]};
  // Timen kan være stilt siden midnatt, så klokka leses én gang til der.
  const midt=u=>{const[d]=ur(u);let m=u-ur(u)[1];const[e,r]=ur(m);return m+(e===d?-r:864e5-r)},[dag]=ur(t),m=midt(t);let n=midt(m+30*36e5);if(n<=t)n=t+864e5;return[dag,m,Math.min(n,Z[i+1][0])];
}
function loggAiTid(id,x,fra){
  for(let a=fra;a<x.t;){const[dag,midnatt,neste]=soneDogn(a),b=Math.min(x.t,neste),L=((store.days[dag]||day(a)).akt||={})[id]||=[],p=Math.round((a-midnatt)/1e3),q=Math.round((b-midnatt)/1e3);litenDag(dag);if(L.length&&loggSamme(L,p,2))L[L.length-1]=Math.max(L.at(-1),q);else L.push(p,q);a=b}
}
// Etter en reise vestover over midnatt ligger det siste stykket på dagen etter.
function loggAi(){
  soneSjekk();
  for(const x of ais){
    const id=x.a+x.id,fra=aiSlettT(id);if(x.t<fra)continue;const d=store.days[key(x.t)]||day(x.t),A=d.ak||={},g=A[id],[før,etter]=[-1,1].map(n=>store.days[pluss(key(x.t),n)]?.ak?.[id]?.[3]),sist=Math.max(g?.[3]??før??0,etter||0),s=x.s>0&&x.s<=x.t&&key(x.s)===key(x.t)?x.s:g?.[2]??x.t;
    if(g&&g[3]===x.t&&g[1]===(x.w||''))continue;litenDag(key(x.t));if(sist<x.t&&x.t-sist<AIHULL)loggAiTid(id,x,Math.max(fra,sist));A[id]=[x.a,x.w||'',Math.max(fra,Math.min(s,g?.[2]??s)),x.t];dirty=true}
}
function loggTungt(f,nå=Date.now()){
  ymoLogg(f,nå);const n=cur?.n;if(!n||catOf(n)!=='Spill'||!Number.isFinite(f.c))return;const l=(day(nå).l||={})[n]||=[0,0,0,0,0,0,0],g=Number.isFinite(f.g)&&f.g!==null;
  l[0]++;l[1]+=f.c;if(g){l[2]++;l[3]+=f.g;l[6]=Math.max(l[6],f.g)}l[4]+=Number.isFinite(f.r)?f.r:0;l[5]=Math.max(l[5],f.c);dirty=true;
}
// Prisen i Game Market hver halvtime. Bare spill som har en pris å snakke om. Med den nye regelen kan den alltid regnes ut, så da lagres ingenting.
function loggPris(nå=Date.now()){
  const u=new Date(nå),i=u.getHours()*2+(u.getMinutes()>=30?1:0),k=key(nå);if(nyKurs(k)||loggSlot===k+i)return;loggSlot=k+i;const K=kurser(),P=(store.pris||={})[k]||={};
  for(const g of K.keys())if(catOf(g)==='Spill'){const p=naa(K,g);if(p>10.05||has(P,g)){(P[g]||={})[i]=p;dirty=true}}
}
function loggVekst(B,nå=Date.now()){
  const S=new Set(B.map(e=>e.b)),V=store.vekst||={},inn=(k,n,gb)=>{const L=V[k],sist=L?.at(-1)?.[1];if(L?Math.abs(sist-gb)<.1:!gb)return;const d=key(nå);if(!L)V[k]=[n,[d,gb]];else if(L.at(-1)[0]===d)L.at(-1)[1]=gb;else{L.push([d,gb]);if(L.length>4e3)L.splice(1,1)}dirty=true};
  const skjult=n=>{const l=likt(n),a=Object.keys(store.apps).find(k=>likt(k)===l||store.samme?.[k]===n);return!!a&&catOf(a)===HIDE};
  for(const k in V)if(skjult(V[k][0])){delete V[k];dirty=true}
  for(const e of B)if(e.s==='ok'&&e.gb>0&&!skjult(e.n))inn(e.b+':'+e.id,e.n,e.gb);
  // Borte fra listen til butikken er avinstallert. En disk som er koblet fra, melder spillet som «borte» og endrer ingenting. Svarer ikke butikken, vet vi ikke.
  for(const k in V)if(S.has(k.split(':')[0])&&!B.some(e=>e.b+':'+e.id===k))inn(k,V[k][0],0);
}
function loggKoen(nå=Date.now()){
  const Q=(store.ko||[]).filter(n=>typeof n==='string'),t=Q.join('\n');if(t===loggKo)return;loggKo=t;const ny=!store.koaar,L=store.koaar||=[],d=key(nå);
  for(const r of L)if(!r[2]&&!Q.includes(r[0])){r[2]=d;dirty=true}for(const n of Q)if(!L.some(r=>r[0]===n&&!r[2])){L.push([n,ny?'':d]);dirty=true}if(L.length>1e4)L.splice(0,L.length-1e4);
}
// Én gang i døgnet: gamle priser slås sammen. Tidene, musa og åpningene per time beholdes for alltid (Mathias, 28.12.2026), for de kan ikke hentes igjen. Det venter så lenge Undo etter en sletting står framme.
function loggRydd(nå=Date.now()){
  const k=key(nå);if(loggDag===k||$('slu')&&$('dlg').open)return;loggDag=k;const g=pluss(k,-LOGGDAGER),p=pluss(k,-PRISDAGER);
  for(const q in store.pris||{})if(q<g){delete store.pris[q];dirty=true}else if(q<p)for(const n in store.pris[q]){const P=store.pris[q][n];if(Array.isArray(P))continue;const v=Object.keys(P).sort((a,b)=>a-b).map(i=>P[i]);store.pris[q][n]=[v[0],Math.max(...v),Math.min(...v),v.at(-1)];dirty=true}
}
function loggMaal(m){
  if(!loaded||demo)return;if(pauset){loggSist=0;return}
  hverFor(()=>pxMaal(m),()=>{if(m.k==='w')stmMaal(m)},()=>{
    if(m.k==='f')hverFor(()=>stmSkriv(),()=>laTungt(m),()=>laValg(),()=>laDaglig(),()=>loggApne(VINDU),()=>loggTungt(perf),()=>ytLogg(perf),()=>loggKoen(),()=>loggRydd(),()=>{if(!playing())loggPris()});
    else if(m.k==='b'&&BIB.length)loggVekst(BIB);else if(m.k==='x')plMaal(m.i);else if(m.k==='a')hverFor(()=>loggAi(),()=>aiSjekk())});
}
const loggMus=(d,meter)=>loggPluss(d.mt||={},new Date().getHours(),meter);
// Når to navn blir ett spill.
function loggFlytt(s,g,n){
  adFlytt(s,g,n);
  for(const d of Object.values(s.days)){
    if(!d)continue;if(loggObj(d.o)&&has(d.o,g)){const a=d.o[g];delete d.o[g];const b=d.o[n]||={};for(const t in a)loggPluss(b,t,a[t])}if(loggObj(d.v)&&has(d.v,g)){const v=d.v[g];delete d.v[g];d.v[n]=Math.max(v,d.v[n]||0)}
    for(const f of['mic','cam'])if(loggObj(d[f])&&has(d[f],g)){loggPluss(d[f],n,d[f][g]);delete d[f][g]}
    pbFlytt(d,g,n);if(loggObj(d.f)&&has(d.f,g)){const a=d.f[g];delete d.f[g];d.f[n]=loggSlaaI([...a,...(d.f[n]||[])],60)}if(loggObj(d.lo)&&has(d.lo,g)){const a=d.lo[g];delete d.lo[g];const b=d.lo[n];d.lo[n]=b?a.map((x,i)=>x+b[i]):a}if(loggObj(d.aap)&&has(d.aap,g)){const a=d.aap[g];delete d.aap[g];d.aap[n]=d.aap[n]?loggSlaaI([...a,...d.aap[n]],1):a}
    if(loggObj(d.l)&&has(d.l,g)){const a=d.l[g];delete d.l[g];const b=d.l[n];d.l[n]=b?a.map((x,i)=>i>4?Math.max(x,b[i]):x+b[i]):a}
  }
  for(const P of Object.values(s.pris||{}))if(has(P,g)){if(!has(P,n))P[n]=P[g];delete P[g]}for(const r of s.koaar||[])if(r[0]===g)r[0]=n;
  for(const x of s.sess||[])if(x?.ap&&has(x.ap,g)){loggPluss(x.ap,n,x.ap[g]);delete x.ap[g]}
}
const loggSlett=(s,uten,N)=>{if(s.aistopp&&(N.includes('Claude')||N.includes('ChatGPT'))){s.aistopp=undefined;s.varsler=(s.varsler||[]).filter(v=>v.id!=='ai')}musSlett(s,N);tpSlett(s,N);adSlett(s,uten,N);laSlett(s,N);plSlett(s,N);stmSlett(s,N);const L=new Set(N.map(likt));for(const k in s.vekst||{})if(L.has(likt(s.vekst[k][0])))delete s.vekst[k];if(Array.isArray(s.koaar))s.koaar=s.koaar.filter(r=>!L.has(likt(r[0])));for(const d of Object.values(s.days||{}))if(d){for(const f of['o','v','l','lo','f','aap','fs','mic','cam'])uten(d[f]);for(const[n,a]of[['Claude','c'],['ChatGPT','x']])if(N.includes(n))for(const id in d.ak||{})if(d.ak[id][0]===a){delete d.ak[id];delete d.akt?.[id]}}for(const[n,a]of[['Claude','c'],['ChatGPT','x']])if(N.includes(n))aiForSlett(s,a);for(const x of s.sess||[])if(x?.ap)uten(x.ap);for(const P of Object.values(s.pris||{}))uten(P)};
function renskLogg(s){
  aiForRens(s);laRens(s);plRens(s);stmRens(s);pxRens(s);pbRens(s);adRens(s);ytRens(s);ymoRens(s);
  const tall=(o,ok=v=>Number.isFinite(v)&&v>=0)=>{for(const k in o)if(!ok(o[k]))delete o[k]},dato=dekDato;
  for(const d of Object.values(s.days)){if(!loggObj(d))continue;for(const f of['o','v','l','mt','f','aap','ak','akt'])if(d[f]!==undefined&&!loggObj(d[f]))delete d[f];if(d.o)for(const n in d.o)loggObj(d.o[n])?tall(d.o[n]):delete d.o[n];tall(d.v||{});tall(d.mt||{});tall(d.l||{},L=>Array.isArray(L)&&L.length===7&&L.every(Number.isFinite));tall(d.f||{},L=>Array.isArray(L)&&L.length>1&&L.length%2===0&&L.every(Number.isFinite));tall(d.aap||{},L=>Array.isArray(L)&&L.length>1&&L.length%2===0&&L.every(v=>Number.isFinite(v)&&v>=0));tall(d.akt||{},L=>Array.isArray(L)&&L.length>1&&L.length%2===0&&L.every(Number.isFinite));tall(d.ak||{},L=>Array.isArray(L)&&L.length===4&&/^[cx]$/.test(L[0])&&typeof L[1]==='string'&&L[2]>0&&L[3]>0)}
  for(const x of s.sess||[])if(x?.ap!==undefined)loggObj(x.ap)?tall(x.ap):delete x.ap;
  for(const f of['pris','vekst'])if(s[f]!==undefined&&!loggObj(s[f]))delete s[f];if(s.koaar!==undefined&&!Array.isArray(s.koaar))delete s.koaar;
  for(const k in s.pris||{})if(!dato(k)||!loggObj(s.pris[k]))delete s.pris[k];else tall(s.pris[k],P=>Array.isArray(P)?P.length===4&&P.every(Number.isFinite):loggObj(P)&&Object.values(P).length>0&&Object.values(P).every(Number.isFinite));
  tall(s.vekst||{},L=>Array.isArray(L)&&L.length>1&&typeof L[0]==='string'&&L.slice(1).every(r=>Array.isArray(r)&&dato(r[0])&&Number.isFinite(r[1])));
  if(s.koaar)s.koaar=s.koaar.filter(r=>Array.isArray(r)&&typeof r[0]==='string'&&(r[1]===''||dato(r[1]))&&(r[2]===undefined||dato(r[2])));loggSist=0;loggSlot=loggDag='';loggKo=null;LOGGSETT.clear();
}
