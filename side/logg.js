/* Tall som ikke kan hentes bakover, og som sidene får bruk for senere. Bare lagring, ingenting vises her. Settes inn foran start.js av build.py. */
// Alt regnes ut av det MAYA leser fra før. Ingen vindustitler lagres, bare navnet på programmet.
// days[dato].o={program: {time: ganger åpnet}}, .v={program: minutter det sto åpent}, .mt={time: meter med musa},
// .l={spill: [antall målinger, sum prosessor, målinger av skjermkort, sum skjermkort, sum minne, høyeste prosessor, høyeste skjermkort]}.
// store.pris={dato: {spill: {halvtime: pris}}}, eldre dager {spill: [første, høyeste, laveste, siste]}. store.vekst={'butikk:id': [navn, [dato, GB], ...]}, bare når størrelsen endrer seg.
// store.koaar=[[spill, inn i køen, ut av køen]]. Datoen er tom for det som lå der da lagringen begynte.
const LOGGDAGER=400,PRISDAGER=30,LOGGHULL=6e4,LOGGSETT=new Map,LOGGIKKE=/^(explorer|javaw?|applicationframehost|textinputhost|systemsettings)$/;let loggSist=0,loggSlot='',loggKo=null,loggDag='';
const loggObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),loggPluss=(o,k,v)=>{o[k]=(has(o,k)?o[k]:0)+v};
// Programfilen Windows melder, og navnet MAYA bruker.
function loggNavn(){const M=new Map;for(const n in store.apps){const f=String(store.apps[n]?.p||'').split('\\').pop().replace(/\.exe$/i,'').toLowerCase();if(f&&!LOGGIKKE.test(f)&&!M.has(f))M.set(f,n)}return M}
function loggApne(W,nå=Date.now()){
  const hull=!loggSist||nå<loggSist||nå-loggSist>LOGGHULL,dt=hull?0:(nå-loggSist)/6e4;loggSist=nå;if(hull)LOGGSETT.clear();const M=loggNavn(),d=day(nå),t=new Date(nå).getHours();
  for(const f of W){
    const n=M.get(f),sist=LOGGSETT.get(f);LOGGSETT.set(f,nå);if(!n||hull||catOf(n)===HIDE)continue;
    // Et program som mister vinduet et øyeblikk mens det starter, er ikke åpnet to ganger.
    if(sist===undefined||nå-sist>LOGGHULL){loggPluss((d.o||={})[n]||={},t,1);dirty=true}loggPluss(d.v||={},n,dt);
    // Minuttene alene er ikke verdt en skriving i minuttet når ingen er ved PC-en. De blir med neste gang noe annet lagres, ellers hvert kvarter.
    if(nå-lastSave>9e5||nå<lastSave)dirty=true;
  }
}
function loggTungt(f,nå=Date.now()){
  const n=cur?.n;if(!n||catOf(n)!=='Spill'||!Number.isFinite(f.c))return;const l=(day(nå).l||={})[n]||=[0,0,0,0,0,0,0],g=Number.isFinite(f.g)&&f.g!==null;
  l[0]++;l[1]+=f.c;if(g){l[2]++;l[3]+=f.g;l[6]=Math.max(l[6],f.g)}l[4]+=Number.isFinite(f.r)?f.r:0;l[5]=Math.max(l[5],f.c);dirty=true;
}
// Prisen i Game Market hver halvtime. Bare spill som har en pris å snakke om.
function loggPris(nå=Date.now()){
  const u=new Date(nå),i=u.getHours()*2+(u.getMinutes()>=30?1:0),k=key(nå);if(loggSlot===k+i)return;loggSlot=k+i;const K=kurser(),P=(store.pris||={})[k]||={};
  for(const g of K.keys())if(catOf(g)==='Spill'){const p=naa(K,g);if(p>10.05||has(P,g)){(P[g]||={})[i]=p;dirty=true}}
}
function loggVekst(B,nå=Date.now()){
  const S=new Set(B.map(e=>e.b)),V=store.vekst||={},inn=(k,n,gb)=>{const L=V[k],sist=L?.at(-1)?.[1];if(L?Math.abs(sist-gb)<.1:!gb)return;const d=key(nå);if(!L)V[k]=[n,[d,gb]];else if(L.at(-1)[0]===d)L.at(-1)[1]=gb;else{L.push([d,gb]);if(L.length>LOGGDAGER)L.splice(1,1)}dirty=true};
  const skjult=n=>{const l=likt(n),a=Object.keys(store.apps).find(k=>likt(k)===l||store.samme?.[k]===n);return!!a&&catOf(a)===HIDE};
  for(const k in V)if(skjult(V[k][0])){delete V[k];dirty=true}
  for(const e of B)if(e.s==='ok'&&e.gb>0&&!skjult(e.n))inn(e.b+':'+e.id,e.n,e.gb);
  // Borte fra listen til butikken er avinstallert. En disk som er koblet fra, melder spillet som «borte» og endrer ingenting. Svarer ikke butikken, vet vi ikke.
  for(const k in V)if(S.has(k.split(':')[0])&&!B.some(e=>e.b+':'+e.id===k))inn(k,V[k][0],0);
}
function loggKoen(nå=Date.now()){
  const Q=(store.ko||[]).filter(n=>typeof n==='string'),t=Q.join('\n');if(t===loggKo)return;loggKo=t;const ny=!store.koaar,L=store.koaar||=[],d=key(nå);
  for(const r of L)if(!r[2]&&!Q.includes(r[0])){r[2]=d;dirty=true}for(const n of Q)if(!L.some(r=>r[0]===n&&!r[2])){L.push([n,ny?'':d]);dirty=true}if(L.length>1000)L.splice(0,L.length-1000);
}
// Én gang i døgnet: eldre tall slås sammen, så filen ikke vokser for alltid.
function loggRydd(nå=Date.now()){
  const k=key(nå);if(loggDag===k)return;loggDag=k;const g=pluss(k,-LOGGDAGER),p=pluss(k,-PRISDAGER);
  for(const q in store.days)if(q<g){const d=store.days[q];for(const n in d.o||{})if(!has(d.o[n],'s')){d.o[n]={s:add(Object.values(d.o[n]))};dirty=true}if(d.mt){delete d.mt;dirty=true}}
  for(const q in store.pris||{})if(q<g){delete store.pris[q];dirty=true}else if(q<p)for(const n in store.pris[q]){const P=store.pris[q][n];if(Array.isArray(P))continue;const v=Object.keys(P).sort((a,b)=>a-b).map(i=>P[i]);store.pris[q][n]=[v[0],Math.max(...v),Math.min(...v),v.at(-1)];dirty=true}
}
function loggMaal(m){
  if(!loaded||demo||pauset)return;if(m.k==='f'){loggApne(VINDU);loggTungt(perf);loggKoen();loggRydd();if(!playing())loggPris()}else if(m.k==='b'&&BIB.length)loggVekst(BIB);
}
const loggMus=(d,meter)=>loggPluss(d.mt||={},new Date().getHours(),meter);
// Når to navn blir ett spill.
function loggFlytt(s,g,n){
  for(const d of Object.values(s.days)){
    if(!d)continue;if(loggObj(d.o)&&has(d.o,g)){const a=d.o[g];delete d.o[g];const b=d.o[n]||={};for(const t in a)loggPluss(b,t,a[t])}if(loggObj(d.v)&&has(d.v,g)){const v=d.v[g];delete d.v[g];d.v[n]=Math.max(v,d.v[n]||0)}
    if(loggObj(d.l)&&has(d.l,g)){const a=d.l[g];delete d.l[g];const b=d.l[n];d.l[n]=b?a.map((x,i)=>i>4?Math.max(x,b[i]):x+b[i]):a}
  }
  for(const P of Object.values(s.pris||{}))if(has(P,g)){if(!has(P,n))P[n]=P[g];delete P[g]}for(const r of s.koaar||[])if(r[0]===g)r[0]=n;
}
const loggSlett=(s,uten,N)=>{const L=new Set(N.map(likt));for(const k in s.vekst||{})if(L.has(likt(s.vekst[k][0])))delete s.vekst[k];if(Array.isArray(s.koaar))s.koaar=s.koaar.filter(r=>!L.has(likt(r[0])));for(const d of Object.values(s.days||{}))if(d)for(const f of['o','v','l'])uten(d[f]);for(const P of Object.values(s.pris||{}))uten(P)};
function renskLogg(s){
  const tall=(o,ok=v=>Number.isFinite(v)&&v>=0)=>{for(const k in o)if(!ok(o[k]))delete o[k]},dato=k=>/^\d{4}-\d\d-\d\d$/.test(k);
  for(const d of Object.values(s.days)){if(!loggObj(d))continue;for(const f of['o','v','l','mt'])if(d[f]!==undefined&&!loggObj(d[f]))delete d[f];if(d.o)for(const n in d.o)loggObj(d.o[n])?tall(d.o[n]):delete d.o[n];tall(d.v||{});tall(d.mt||{});tall(d.l||{},L=>Array.isArray(L)&&L.length===7&&L.every(Number.isFinite))}
  for(const f of['pris','vekst'])if(s[f]!==undefined&&!loggObj(s[f]))delete s[f];if(s.koaar!==undefined&&!Array.isArray(s.koaar))delete s.koaar;
  for(const k in s.pris||{})if(!dato(k)||!loggObj(s.pris[k]))delete s.pris[k];else tall(s.pris[k],P=>Array.isArray(P)?P.length===4&&P.every(Number.isFinite):loggObj(P)&&Object.values(P).length>0&&Object.values(P).every(Number.isFinite));
  tall(s.vekst||{},L=>Array.isArray(L)&&L.length>1&&typeof L[0]==='string'&&L.slice(1).every(r=>Array.isArray(r)&&dato(r[0])&&Number.isFinite(r[1])));
  if(s.koaar)s.koaar=s.koaar.filter(r=>Array.isArray(r)&&typeof r[0]==='string'&&(r[1]===''||dato(r[1]))&&(r[2]===undefined||dato(r[2])));loggSist=0;loggSlot=loggDag='';loggKo=null;LOGGSETT.clear();
}
