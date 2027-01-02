/* Daily run øverst på Gacha: ett trykk åpner det første spillet, og når du lukker det, åpnes det neste. Settes inn foran start.js av build.py. */
// Eneste unntak fra regelen om at MAYA aldri starter spill selv, og bare i en runde du har startet (Mathias 29.12.2026, codex-daily-1 A). MAYA trykker aldri i et spill eller en launcher.
// store.dagrunde={n: runden som går, h: de siste rundene [[start, slutt, [[spill, minutter eller -1 for hoppet over]]]]}.
// u er spillene du har tatt ut av runden (Mathias 1.1.2027). Bare runden er annerledes: tallene, dailies og historikken er som før.
// x={spill: spillets dag} er de som bare er ute i dag, og f={spill: plassen} er de du har dratt (Mathias 2.1.2027, ga-ikkeidag, ga-rekke og ga-smartrekke).
// n={t: start, o: hvilken åpning av MAYA, i: hvilket spill, st: tilstand, s: når den begynte, h: hvorfor den spør, L: [[spill, minutter, -1 hoppet over, -2 dailies var gjort, eller null]]}.
// n.b er {spill: minuttene spilt de dagene runden går over, da det ble åpnet}, så runden viser spilt tid, målt som på kortet under. n.m og n.p er tiden det har vært åpent, og brukes bare til å se om det ble lukket for tidlig.
// Tilstandene: open (åpnes), launch (launcheren er åpen, du trykker Start der), play (spillet går), ask (venter på deg), next (teller ned; s er 0 mens et annet spill er åpent), done.
const DRNMAKS=400,DRNTELL=1e4,DRNKORT=3,DRNGAMMEL=12*36e5,DRNO=Date.now().toString(36)+Math.random().toString(36).slice(2,6),DRNST=['open','launch','play','ask','next','done'];
let drnSist=0;
const drnNaa=()=>store.dagrunde?.n||null,drnGaar=()=>{const n=drnNaa();return!!n&&n.st!=='done'};
const drnKlar=x=>x.s==='ok'&&!!(x.v?.u||startKommando(x.v));
// Spillene i en runde: de du har åpnet de siste to ukene, som MAYA kan starte, eller som venter på en oppdatering.
const drnAlle=()=>gqOrden().filter(n=>{const x=medNavn(n);return Date.now()-gqSist(n)<14*GQDAG&&(drnKlar(x)||x.s==='venter')});
const drnUalltid=n=>!!store.dagrunde?.u?.some(u=>likt(u)===likt(n)),drnIdag=n=>gqDag(gqValg(n).nt),drnUidag=n=>{const x=store.dagrunde?.x,g=x&&Object.keys(x).find(g=>likt(g)===likt(n));return!!g&&x[g]===drnIdag(n)},drnErUt=n=>drnUalltid(n)||drnUidag(n)||!!gqPause(n);
// Oppdateringen stenger spillet fem timer før den nye versjonen åpner. Tiden står i nyhetene Events leser. Bare den som er i dag eller i natt, er med.
function drnStengt(n,nå=Date.now()){
  const k=evlKilde(n);if(!k)return null;for(const x of evlL())if(x.k===k&&x.y==='v'){const til=evlMs(x.a,n),fra=til-EVLOPPD*36e5;if(til>nå&&fra<nå+18*36e5)return{fra,til,na:fra<=nå}}return null;
}
const drnSteng=s=>s.na?`Closed until ${klok(s.til)}`:`Closed ${klok(s.fra)} to ${klok(s.til)}`;
// Spillet som stenger i kveld, går først, og så det der energien er full først. Uten kjent energi kommer det etter dem, og spill på pause sist (Mathias 2.1.2027, ga-smartrekke).
// f={spill: plassen} er de du har dratt dit selv. De holder plassen sin hver dag, og de andre sorteres rundt dem.
const drnFest=n=>{const f=store.dagrunde?.f,g=f&&Object.keys(f).find(g=>likt(g)===likt(n));return g?f[g]:-1};
function drnRekke(N){
  const nå=Date.now(),T=new Map(N.map((n,i)=>{const s=drnStengt(n,nå),e=gqEnergi(n);return[n,gqPause(n)?[3,i,i]:s&&!s.na?[0,s.fra,i]:e&&e.v!==null&&!e.gammel?[1,e.full,i]:[2,i,i]]})),V=[...N].sort((a,b)=>{const p=T.get(a),q=T.get(b);return p[0]-q[0]||p[1]-q[1]||p[2]-q[2]});
  const F=V.filter(n=>!gqPause(n)&&drnFest(n)>=0).sort((a,b)=>drnFest(a)-drnFest(b)),U=V.filter(n=>!F.includes(n));for(const n of F)U.splice(Math.min(drnFest(n),U.length),0,n);return U;
}
const drnAlleR=()=>drnRekke(drnAlle()),drnSpill=()=>drnAlleR().filter(n=>!drnErUt(n)).slice(0,12);
const drnRydd=d=>{if(['n','h','u','x','f'].some(k=>d[k]))store.dagrunde=d;else delete store.dagrunde};
// Tar et spill ut av rundene, for alltid (true) eller bare i dag ('dag'), eller inn igjen.
function drnBytt(g,ut){
  if(venterPåFil())return;const d={...store.dagrunde},U=(d.u||[]).filter(u=>likt(u)!==likt(g)),X=Object.fromEntries(Object.entries(d.x||{}).filter(([n,k])=>likt(n)!==likt(g)&&k===drnIdag(n)));if(ut==='dag')X[g]=drnIdag(g);else if(ut)U.push(g);if(U.length)d.u=U;else delete d.u;if(Object.keys(X).length)d.x=X;else delete d.x;drnRydd(d);save();soft();
}
// Lagrer plassene, eller lar MAYA bestemme igjen når F er tom.
function drnSettF(F,t){
  if(venterPåFil())return false;const før=store.dagrunde?.f,sett=f=>{const d={...store.dagrunde};if(f&&Object.keys(f).length)d.f=f;else delete d.f;drnRydd(d)};sett(F);undone=()=>sett(før);save();say(t,true);return true;
}
// g er spillet du flyttet. Det og de som er festet fra før, får plassen de har i V.
const drnFestI=(g,V)=>drnSettF(Object.fromEntries(V.map((n,i)=>[n,i]).filter(([n])=>n===g||drnFest(n)>=0)),`Moved ${vis(g)}.`);
const drnGjort=n=>gqFerdig(n).d;
function renskDagrunde(s){
  if(s.dagrunde===undefined)return;const d=erObj(s.dagrunde)?s.dagrunde:{},rad=r=>Array.isArray(r)&&typeof r[0]==='string'&&r[0]&&(r[1]===null||Number.isFinite(r[1])&&r[1]>=-2),n=d.n,ut={};
  if(erObj(n)&&[n.t,n.s].every(Number.isFinite)&&DRNST.includes(n.st)&&Array.isArray(n.L)&&n.L.length&&n.L.every(rad)&&Number.isInteger(n.i)&&n.i>=0&&n.i<n.L.length)ut.n=n;
  const H=(Array.isArray(d.h)?d.h:[]).filter(r=>Array.isArray(r)&&Number.isFinite(r[0])&&Number.isFinite(r[1])&&Array.isArray(r[2])&&r[2].every(rad)).slice(-DRNMAKS);if(H.length)ut.h=H;const U=[...new Set((Array.isArray(d.u)?d.u:[]).filter(u=>typeof u==='string'&&u))];if(U.length)ut.u=U;
  // Rekkefølgen lå før i r, med alle spillene.
  const F=Object.entries(erObj(d.f)?d.f:Array.isArray(d.r)?Object.fromEntries([...new Set(d.r)].map((g,i)=>[g,i])):{}).filter(([g,i])=>g&&g!=='undefined'&&Number.isInteger(i)&&i>=0&&i<99),X=Object.entries(erObj(d.x)?d.x:{}).filter(([g,k])=>g&&DATO.test(k));if(F.length)ut.f=Object.fromEntries(F);if(X.length)ut.x=Object.fromEntries(X);
  if(Object.keys(ut).length)s.dagrunde=ut;else delete s.dagrunde;
}
const drnListe=s=>erObj(s.dagrunde)?[s.dagrunde.n?.L,...(Array.isArray(s.dagrunde.h)?s.dagrunde.h.map(r=>r?.[2]):[])].filter(Array.isArray):[];
function drnNavn(s,g,n){for(const L of drnListe(s))for(const r of L)if(r?.[0]===g)r[0]=n;const d=s.dagrunde,b=d?.n?.b;if(erObj(b)&&has(b,g)){b[n]=b[g];delete b[g]}if(Array.isArray(d?.u))d.u=[...new Set(d.u.map(u=>u===g?n:u))];for(const k of['x','f'])if(erObj(d?.[k])&&has(d[k],g)){d[k][n]=d[k][g];delete d[k][g]}}
// Er spillet med i runden som går, avbrytes den.
function drnSlett(s,S){
  const d=s.dagrunde;if(!erObj(d))return;if(Array.isArray(d.n?.L)&&d.n.L.some(r=>S.has(r?.[0])))delete d.n;
  if(Array.isArray(d.h))d.h=d.h.map(r=>[r[0],r[1],(r[2]||[]).filter(x=>!S.has(x?.[0]))]).filter(r=>r[2].length);if(Array.isArray(d.u)){d.u=d.u.filter(u=>!S.has(u));if(!d.u.length)delete d.u}for(const k of['x','f'])if(erObj(d[k])){for(const g of Object.keys(d[k]))if(S.has(g))delete d[k][g];if(!Object.keys(d[k]).length)delete d[k]}if(!d.n&&!d.h?.length&&!d.u&&!d.x&&!d.f)delete s.dagrunde;
}
/* ---------- Runden ---------- */
// Minuttene spilt siden dagen runden begynte, og de som er spilt i runden.
const drnTell=(n,g)=>{let m=0;for(let k=0;k<3;k++){const d=key(dayAt(k));if(d<key(n.t))break;m+=store.days[d]?.a?.[g]||0}return m};
const drnTid=(n,g)=>Math.max(1,Math.round(100*(drnTell(n,g)-(n.b?.[g]??0)))/100);
// Spillene MAYA leser dailies i. Opptakene leses når alle spill er lukket, så haken kommer etter runden.
const DRNLES=/genshin|star ?rail|^hsr$|neverness|^nte$|silver ?palace|wuthering|brown ?dust|zenless|(?:^|\W)nikke(?:\W|$)/i,drnLeses=g=>!!store.opptak?.paa&&store.opptak.les!==false&&evgLesPaa(g)&&DRNLES.test(g);
function drnSett(st,o={}){const n=drnNaa();if(!n)return;if(['open','launch','play'].includes(st)){const g=n.L[n.i][0];n.b=erObj(n.b)?n.b:{};if(!has(n.b,g))n.b[g]=drnTell(n,g)}Object.assign(n,{st,s:Date.now(),h:''},st==='play'?{m:0}:{},o);save();soft();drnSi()}
// Er et annet spill åpent, venter runden til det er lukket.
const drnOpptatt=x=>{const p=playing();if(p&&p.n!==x.m)return p.n;return synlige().find(y=>y.id!==x.id&&spillApent(y))?.n||''};
// Spillet som står for tur. Er det stengt akkurat nå, tas de andre først, og det til slutt.
const drnTur=L=>{const i=L.findIndex(r=>r[1]===null&&!drnStengt(r[0])?.na);return i<0?L.findIndex(r=>r[1]===null):i};
function drnStart(){
  if(demo)return say('In the app on your PC, the first game would open now.');if(drnGaar())return;if(!child||store.off)return say('Turn on tracking first, so MAYA can see when you close a game.');
  const L=drnSpill().map(n=>[n,drnGjort(n)?-2:null]),i=drnTur(L);if(i<0)return;
  drnSist=Date.now();store.dagrunde={...store.dagrunde,n:{t:Date.now(),o:DRNO,i,st:'next',s:0,h:'',L}};if(drnStengt(L[i][0])?.na)return drnSett('ask',{h:'stengt'});drnAapne();
}
function drnAapne(){
  const n=drnNaa();if(!n)return;const g=n.L[n.i][0],x=medNavn(g);if(spillApent(x))return drnSett('play');if(drnOpptatt(x))return drnSett('next',{s:0});if(!drnKlar(x))return drnSett('ask',{h:'oppdatering'});
  // Fikk ikke Windows åpnet det, spør runden med en gang.
  const nei=()=>{const n=drnNaa();if(n&&['open','launch'].includes(n.st)&&n.L[n.i][0]===g)drnSett('ask',{h:'feil'})};
  drnSett(launcherFor(x)?'launch':'open');START.delete(x.id);if(!startSpill(x,x.v,nei))nei();
}
function drnNeste(pause=false){
  const n=drnNaa();if(!n)return;for(const r of n.L)if(r[1]===null&&drnGjort(r[0]))r[1]=-2;
  const i=drnTur(n.L);if(i<0)return drnFerdig();n.i=i;if(!pause&&drnStengt(n.L[i][0])?.na)return drnSett('ask',{h:'stengt',m:0});if(pause)return drnSett('ask',{h:'pause',m:0});drnSett('next',{s:drnOpptatt(medNavn(n.L[i][0]))?0:Date.now()});
}
// Runden legges bakerst i historikken. Bare det du faktisk var innom, er med.
function drnArkiv(){const n=drnNaa(),L=n?.L.filter(r=>r[1]!==null&&r[1]!==-2)||[];if(n&&n.st!=='done'&&L.length)store.dagrunde.h=[...(store.dagrunde.h||[]),[n.t,Date.now(),L.map(r=>[...r])]].slice(-DRNMAKS)}
// Runden er ferdig og ligger alt i historikken. Bare det som står i raden, blir borte: spilt tid og dailies røres ikke (Mathias 1.1.2027).
function drnReset(){const n=drnNaa();if(n?.st!=='done')return;drnBort();undone=()=>{if(!drnNaa())store.dagrunde={...store.dagrunde,n}};say('Daily run is reset. Time played and dailies stay.',true)}
function drnFerdig(){drnArkiv();drnSett('done')}
function drnBort(){drnArkiv();delete store.dagrunde.n;drnRydd(store.dagrunde);save();soft()}
// Minuttene spillet har gått, talt mens MAYA ser det. Tiden PC-en sover, er ikke med.
const drnSpilt=n=>n.m||0;
function drnHopp(){
  const n=drnNaa();if(!n||n.st==='done')return;const m=(n.p||0)+(n.st==='play'?drnSpilt(n):0);n.L[n.i][1]=n.st==='ask'&&m>=1?drnTid(n,n.L[n.i][0]):-1;delete n.p;delete n.f;drnNeste();
}
// En målelinje fra PC-en, eller ett sekund. Kjører bare mens en runde går, og ser bare på det som alt er målt.
const DRNKRASJ=/^werfault$|crash/i;
function drnTikk(vinduer=false){
  const n=drnNaa(),nå=Date.now(),gått=drnSist?nå-drnSist:0,gap=gått>12e4;drnSist=nå;if(!n||!loaded||demo)return;if(n.st==='play'&&n.o===DRNO&&!gap&&gått>0&&child&&!store.off)n.m=(n.m||0)+gått/6e4;
  if(nå-Math.max(n.t,n.s)>DRNGAMMEL&&n.st!=='play')return drnBort();if(n.st==='done')return;
  // Startet spillet seg selv på nytt, for eksempel etter en oppdatering, går runden videre i det. Ellers venter den på deg.
  if(n.st==='ask'&&n.o===DRNO){if(n.h!=='pause'&&vinduer&&child&&!store.off&&spillApent(medNavn(n.L[n.i][0])))drnSett('play');return}
  // Startet MAYA eller PC-en på nytt, eller sov den, åpnes ingenting før du har sagt fra.
  if(n.o!==DRNO||gap&&n.st!=='play'){n.o=DRNO;if(n.st==='play')n.p=(n.p||0)+drnSpilt(n);return drnSett('ask',{h:'pause',m:0})}
  const x=medNavn(n.L[n.i][0]);if(gap)n.z=1;if(!child||store.off)return;const åpent=spillApent(x);
  // z: PC-en har sovet siden spillet sist ble sett. Er det borte når den våkner, åpnes ikke det neste av seg selv.
  if(n.st==='play'){if(!vinduer)return;const sov=n.z;if(åpent){delete n.z;return}delete n.z;const krasj=[...VINDU].some(v=>DRNKRASJ.test(v)),m=drnSpilt(n);n.p=(n.p||0)+m;if(krasj||m<DRNKORT)return drnSett('ask',{h:krasj?'krasj':'kort'});n.L[n.i][1]=drnTid(n,n.L[n.i][0]);n.f=n.i;const p=n.p;if(nå-n.t>DRNGAMMEL)return drnBort();drnNeste(sov);const q=drnNaa();if(q&&q.st==='next')q.p=0,q.fp=p;else if(q){delete q.p;delete q.f}return}
  // Kom spillet du nettopp lukket tilbake, går runden videre der.
  if(n.st==='next'&&Number.isInteger(n.f)&&n.s&&spillApent(medNavn(n.L[n.f][0]))){n.i=n.f;n.L[n.i][1]=null;n.p=n.fp||0;delete n.f;delete n.fp;return drnSett('play')}
  if(åpent)return drnSett('play');if(n.st!=='next')return;
  const opptatt=drnOpptatt(x);if(opptatt){if(n.s)drnSett('next',{s:0})}else if(!n.s)drnSett('next');else if(nå-n.s>=DRNTELL)drnGjort(n.L[n.i][0])?drnNeste():drnAapne();
}
const drnMaal=m=>{if(drnNaa()&&(m.k==='t'||m.k==='f'))drnTikk(m.k==='f')};
setInterval(()=>{if(drnGaar())drnTikk()},1e3);
// Er du et annet sted i MAYA, kommer det en liten beskjed med Stop.
function drnSi(){
  const n=drnNaa();if(!n||page==='gacha')return;const g=vis(n.L[n.i][0]);if(n.st==='next'&&n.s){undone=drnBort;say(`Next is ${g}. It opens in ${DRNTELL/1e3} seconds.`,true,'Stop')}else if(n.st==='ask'){undone=()=>{location.hash='gacha'};say(`${drnTekst(n)[0]}.`,true,'Open Gacha')}
}
/* ---------- Det MAYA leser i opptakene etter runden (Mathias valgte ga-les A 2.1.2027) ---------- */
// Opptakene fra runden står i listen til lestside.js, og det som leses nå, i BJ. Listen hentes bare når noe er nytt og raden er framme.
let drnLesF=null,drnLesS='';
function drnLes(){
  const n=drnNaa(),b=BJ?.na,f=b?b.type+b.s+b.n:'';if(b&&drnLesF?.f!==f)drnLesF={f,p:b.pst,t:Date.now()};if(!b)drnLesF=null;if(page!=='gacha'||n?.st!=='done'||playing())return;
  const s=f+'|'+(BJ?.venter||0)+'|'+(BJ?.pause||'');if(s!==drnLesS){drnLesS=s;lsNr++;return lsLes()}
  const e=document.querySelector('.drnle');if(e&&b){e.firstElementChild.style.width=(b.pst||0)+'%';const t=e.parentElement.querySelector('.m');if(t)t.textContent=drnIgjen(b)}
}
addEventListener('hashchange',()=>{if(location.hash==='#gacha'){drnLesS='';drnLes()}});
// Farten måles på det opptaket som leses. De første sekundene sier ikke nok til å gjette.
const drnIgjen=b=>{const f=drnLesF,d=f&&b.pst-f.p,s=f&&Date.now()-f.t,m=d>=5&&s>=5e3?(100-b.pst)*s/d/6e4:0;return m?`Reading, ${m<1?'less than a min':`about ${Math.round(m)} min`} left`:'Reading'};
// Opptakene av et spill i runden: {leses} er det som leses nå, {venter} hvor mange som står for tur.
function drnOpptak(n,g){const b=BJ?.na,med=x=>gsSamme(x.n,g)&&x.s>=n.t-6e4,leses=b&&b.n&&!['sky','prove'].includes(b.type)&&med(b)?b:null;return{leses,venter:(lsL||[]).filter(x=>x.st==='venter'&&med(x)&&x.s!==leses?.s).length}}
// Energien og nivået, bare når de er lest i et opptak fra runden.
function drnTall(n,g){
  const l=gqLestI(g),e=gqEnergi(g),ny=x=>x&&x.sikker!==false&&x.kl>=n.t;return[...(e&&Number.isFinite(e.v)&&e.k!=='selv'&&e.t>=n.t?[['zap',`${nf(e.naa)} of ${nf(e.tak)}`,e.navn]]:[]),...(ny(l?.pass)?[['ticket',`Level ${nf(l.pass.v)}`,'Battle pass']]:[])];
}
/* ---------- Raden ---------- */
const drnMin=n=>add(n.L.map(r=>Math.max(0,r[1]||0)));
function drnTekst(n){
  const g=n.L[n.i][0],x=medNavn(g),t=vis(g),igjen=n.L.filter(r=>r[1]===null).length,lenge=Date.now()-n.s>18e4;
  return{open:[lenge?`${t} hasn’t opened yet`:`Opening ${t}`,lenge?'It may be updating. MAYA waits until it is open':`Game ${n.i+1} of ${n.L.length}`],launch:[`Press Start in ${launcherFor(x)||'the launcher'}`,lenge?`If ${t} is updating, MAYA waits until it is done`:`${t} opens from its own launcher`],play:[`${t} is running`,n.L.some((r,i)=>i!==n.i&&r[1]===null)?'The next game opens when you close it':'The last one'],
    ask:n.h==='pause'?['Daily run is paused',`Go on with ${t}?`]:n.h==='oppdatering'?x.v&&x.s==='borte'?[ikkeSi(x).slice(0,-1),'Try again, or go on?']:[`${t} isn’t ready`,'It may be updating. Try again when it is done, or go on?']:n.h==='stengt'?(s=>s?.na?[`${t} is closed until ${klok(s.til)}`,'It is being updated. Open it later, or go on?']:[`${t} is open again`,'Open it, or go on?'])(drnStengt(g)):n.h==='feil'?[`${t} didn’t open`,'Try again, or go on?']:[n.h==='krasj'?`${t} may have crashed`:`${t} closed after ${n.p>=1?`${Math.round(n.p)} min`:'less than a minute'}`,'Open it again, or go on?'],
    next:[`Next is ${t}`,n.s?`${igjen} of ${n.L.length} games left`:`Opens when you close ${vis(drnOpptatt(x))||'the other game'}`],done:[n.L.every(r=>drnGjort(r[0]))?'All done':'Daily run finished',drnMin(n)?`${dur(drnMin(n))} in ${fl(n.L.filter(r=>r[1]>0).length,'game')}`:'Nothing left in this run']}[n.st];
}
// Spillet du er i, med energien, det som slutter snart, kodene og passet (ga-spillnaa). Rader uten noe å si er ikke med.
function drnStor(n,g,st,kod){
  const x=medNavn(g),e=gqEnergi(g),s=shrSlutter(g),p=gqPass(g)[0],t=p&&passTall(p),l=gqLestI(g)?.pass,K=kdrIgjen(kdrAlle().find(k=>likt(k[0])===likt(g))?.[1]||[]),u=d=>d?`${fl(d,'day')} left`:'Ends today',kn=K.map(k=>[k,kdrFrist(k)]).find(k=>k[1]);VIST.set(x.id,x);
  const R=[...(e&&e.v!==null?[[gqRing(e,'liten'),`${nf(e.naa)} of ${nf(e.tak)}`,gqFullT(e)]]:[]),...(s?[[ic('calendar-days'),esc(s.n),stor1(evlNaar(s))]]:[]),...(K.length?[[ic('ticket'),fl(K.length,'code'),kn?`${esc(kn[0].k)} ${lav(kn[1])}`:`Newest ${lav(nearT(Math.max(...K.map(k=>k.t))))}`,kod]]:[]),...(p?[[ic('star'),`Battle pass ${nf(t.naa)} of ${nf(p.max)}`,u(until(p.slutt))]]:l?.sikker&&l.max>0&&gqLestSlutt(l)>=Date.now()?[[ic('star'),`Battle pass ${nf(l.v)} of ${nf(l.max)}`,l.igjenMin>0?u(Math.max(0,until(gqPassDag(l)))):`Read ${gqNaar(l.kl)}`]]:[])];
  return`<li data-dri="${n.i}" class="na drnst${n.st==='next'&&n.s?' fyl':''}" aria-current="step"${n.s?` style="--fra:${n.s-Date.now()}ms"`:''}><div class="drnbi" style="--t:${spillTone(x)}">${spillPynt(x)}<div>${ico(g)}<div><b>${esc(vis(g))}</b><span class="m">${st}</span></div></div></div>${R.length?`<div class="drnin">${R.map(([i,b,m,k=''])=>`<div>${i}<span><b>${b}</b><small>${m}</small></span>${k}</div>`).join('')}</div>`:''}</li>`;
}
// Rundene du har tatt (ga-rundelogg): bare spilt tid, aldri noe om dager uten runde.
let drnLoggPaa=false,drnLoggN=7;
const drnLogg=()=>{const s=nSkjult();return(store.dagrunde?.h||[]).map(([a,b,L])=>[a,L.filter(r=>r[1]>=1&&!s(r[0]))]).filter(r=>r[1].length).reverse()};
function drnLoggH(H){
  const V=H.slice(0,drnLoggN),sum=L=>add(L.map(r=>r[1])),topp=Math.max(...V.map(r=>sum(r[1]))),dag=a=>{const d=until(key(a));return d===0?'Today':d===-1?'Yesterday':d>-7?fmt(a,{weekday:'long'}):fmt(a,{day:'numeric',month:'long',...(new Date(a).getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})})};
  return`<ol class="drnlo">${V.map(([a,L])=>`<li><div><b>${dag(a)}</b><span class="m">${klok(a)}</span></div><div class="drnba">${L.map(([g,m])=>`<span tabindex="0" style="--t:${spillTone(medNavn(g))};width:${m/topp*100}%" data-tip="${esc(`${vis(g)}\t${dur(m)}`)}" aria-label="${esc(vis(g))}, ${dur(m)}">${ico(g)}<i>${m/topp>.11?dur(m):nf(Math.round(m))}</i></span>`).join('')}</div><b>${dur(sum(L))}</b></li>`).join('')}</ol>${H.length>V.length?'<button class="bt drnmer" data-do="drnflere">Show more</button>':''}`;
}
function drnDel(){
  const KD=new Map(kdrAlle().map(([g,K])=>[likt(g),kdrIgjen(K).length])),kod=g=>{const a=KD.get(likt(g));return a?`<button class="bt drnko" data-do="drnkoder" data-id="${esc(g)}" aria-haspopup="dialog" aria-label="${fl(a,'code')} for ${esc(vis(g))}">${ic('ticket')}${fl(a,'code')}</button>`:''};
  const n=drnNaa(),med=n?[]:drnSpill(),A=n?[]:drnAlleR().filter(g=>drnErUt(g)||med.includes(g)),L=n?n.L:med.map(g=>[g,drnGjort(g)?-2:null]);if(!n&&A.length<2)return'';
  const OP=new Map(n?.st==='done'?L.filter(r=>r[1]>0).map(([g])=>[g,drnOpptak(n,g)]):[]),lesN=add([...OP.values()].map(o=>o.venter+(o.leses?1:0))),lesT=!lesN?'':[...OP.values()].some(o=>o.leses)?lesN>1?`Reading ${lesN} recordings`:'Reading the last recording':`${fl(lesN,'recording')} left to read`;
  const igjen=L.filter(r=>r[1]===null).length,[a,b]=n?(([t,u])=>[lesT||t,u])(drnTekst(n)):['Daily run',igjen?igjen<L.length?`${igjen} of ${L.length} games left`:fl(L.length,'game'):L.length?'Dailies are done in all of them':'No games in the run'],k=(gj,t,bl='')=>`<button class="bt ${bl}" data-do="${gj}">${t}</button>`,hopp=k('drnhopp','Skip'),stopp=k('drnstopp','Stop');
  const kn=!n?(drnLogg().length?`<button class="bt drnlk" data-do="drnlogg" aria-pressed="${drnLoggPaa}">${ic('history')}Earlier runs</button>`:'')+(igjen?k('drnstart',ic('play')+'Start','bk'):''):n.st==='ask'?k('drnaapne',n.h==='pause'?'Go on':['oppdatering','feil'].includes(n.h)?'Try again':n.h==='stengt'?'Open':'Open again','bk')+(n.h==='pause'?hopp:k('drnhopp','Go on'))+stopp:n.st==='done'?`<button class="bt" data-do="drnreset" data-tip="Clears this run. Time played and dailies stay">Reset run</button>`:n.st==='next'?(n.s?k('drnaapne','Open now','bk'):'')+hopp+stopp:(['open','launch'].includes(n.st)&&Date.now()-n.s>6e4?k('drnaapne','Open again'):'')+hopp+stopp;
  const H=n?[]:drnLogg(),logg=drnLoggPaa&&H.length>0,stor=n&&n.st!=='done';
  const full=g=>{const e=gqEnergi(g);return e&&e.v!==null&&!e.gammel?gqFullT(e):''};
  const ut=g=>{const u=drnErUt(g),t=u?`Put ${vis(g)} back in Daily run`:`Change ${vis(g)} in Daily run`;return`<button class="drnx" data-do="drn${u?'inn':'meny'}" data-id="${esc(g)}"${u?'':' aria-haspopup="menu"'} aria-label="${esc(t)}" data-tip="${u?'Put back':'Take out or move'}">${ic(u?'plus':'x')}</button>`},NR=new Map(L.filter(r=>!n&&r[1]===null).map(([g],i)=>[g,i+1])),flere=!n&&A.length>1;
  const rad=([g,m],i)=>{if(!n&&gqPause(g))return`<li class="drnute" data-drn="${esc(g)}">${ico(g)}<div><b>${esc(vis(g))}</b><span class="m">On a break</span></div><button class="bt" data-do="gqpause" data-id="0|${esc(g)}" aria-label="Take ${esc(vis(g))} back">Back</button></li>`;if(!n&&drnErUt(g))return`<li class="drnute" data-drn="${esc(g)}"${flere?' draggable="true"':''}>${ico(g)}<div><b>${esc(vis(g))}</b><span class="m">${drnUalltid(g)?'Not in the run':'Not today'}</span></div>${ut(g)}</li>`;const na=!!n&&n.st!=='done'&&n.i===i,ste=m===null&&!na?drnStengt(g):null,x=medNavn(g),op=OP.get(g),T=op&&!op.leses?drnTall(n,g):[],st=ste?ic('clock')+drnSteng(ste):op?.leses?drnIgjen(op.leses):op?.venter?'Waiting to be read':T.length&&drnGjort(g)?'Dailies done':na?{play:'Running',launch:'Waiting for Start',open:'Opening',ask:n.h==='pause'?'Paused':n.h==='oppdatering'?x.s==='borte'?ikkeT(x):'Not ready':n.h==='feil'?'Didn’t open':n.h==='stengt'?'Being updated':'Closed early',next:'Up next'}[n.st]:m===-1?'Skipped':m===-2?'Dailies done':m>0?`${dur(m)}${drnGjort(g)?', dailies done':n&&n.st!=='done'&&drnLeses(g)?'. Dailies are checked when the run is done':''}`:!n&&full(g)?ic('zap')+full(g):launcherFor(x)?`Opens ${launcherFor(x)==='HoYoPlay'?'HoYoPlay':'its launcher'}`:n?'Not started':x.s==='venter'?'Not ready':'Not started';
    if(stor&&na)return drnStor(n,g,st,kod(g));return`<li class="${na?'na':''}${na&&n.st==='next'&&n.s?' fyl':''}${ste?' drnstg':''}" ${n?`data-dri="${i}"`:`data-drn="${esc(g)}"${flere?' draggable="true"':''}`} ${na&&n.s?`style="--fra:${n.s-Date.now()}ms"`:''} ${na?'aria-current="step"':''}>${ico(g)}<div><b>${esc(vis(g))}</b><span class="m">${st}</span>${T.length?`<span class="drnta">${T.map(([i,t,h])=>`<span tabindex="0" data-tip="${esc(h)}">${ic(i)}${t}</span>`).join('')}</span>`:''}${op?.leses?`<i class="drnle"><i style="width:${op.leses.pst||0}%"></i></i>`:''}</div>${m===-2||m>0&&drnGjort(g)?`<i class="drnok">${ic('check')}</i>`:''}${n?n.st==='done'?'':kod(g)?'':'<i class="drnplass"></i>':(drnFest(g)>=0?`<button class="drnfe" data-do="drnslipp" data-id="${esc(g)}" aria-label="Let ${esc(vis(g))} follow the energy again" data-tip="You placed it here. Press to let it follow the energy" data-eget>${ic('pin')}</button>`:'')+ut(g)}${kod(g)}${NR.has(g)&&flere?`<span class="drnnr">${NR.get(g)}</span>`:''}</li>`};
  return`<section class="drnrad" aria-label="Daily run"><header><div role="status"><h2>${esc(a)}</h2><p class="m">${esc(b)}</p></div><div class="drnkn">${kn}</div></header>${logg?drnLoggH(H):/* I et smalt vindu har kortene under det samme (gachasmal.js). */!n&&gsmPaa()?'':`<ul${stor?' class="drnsto"':''}>${stor?[...L.entries()].map(([i,r])=>[r,i,i===n.i?0:r[1]===null?1:2]).sort((a,b)=>a[2]-b[2]||a[1]-b[1]).map(([r,i])=>rad(r,i)).join(''):(n?L:A.map(g=>L.find(r=>r[0]===g)||[g,null])).map(rad).join('')}</ul>`}</section>`;
}
// Kodene til ett spill, med de samme knappene som på Codes. MAYA løser ikke inn noe selv, og du krysser av på Codes.
function drnKoder(g){
  const e=document.querySelector(`[data-do=drnkoder][data-id="${CSS.escape(g)}"]`),id='koder'+g,a=kdrAlle().find(([n])=>likt(n)===likt(g));if(!e||tittFast&&tittVed===id||!a)return tittBort();const s=kdrSted(a[0]);
  tittVis(e,id,`<div class="drnkl" role="dialog" aria-label="Codes for ${esc(vis(g))}">${s.u?'':`<p class="m">In the game${s.s?`: ${esc(s.s)}`:''}</p>`}${kdrIgjen(a[1]).map(x=>`<div><span><b>${esc(x.k)}</b><span class="m">${esc([x.n,kdrFrist(x).replace(/^E/,'e')].filter(Boolean).join(', '))}</span></span><button class="bt${s.u?' bk':''}" data-do="kdr${s.u?'apne':'kopi'}" data-id="${esc(x.i)}" aria-label="${s.u?'Redeem':'Copy'} ${esc(x.k)}">${s.u?'Redeem':'Copy'}</button></div>`).join('')}</div>`,true);
  const b=$('titt'),r=e.getBoundingClientRect();b.style.left=Math.max(8,Math.min(innerWidth-b.offsetWidth-8,r.right-b.offsetWidth))+'px';if(e.matches(':focus-visible'))b.querySelector('button')?.focus({preventScroll:true});
}
// Escape fra knappene i boksen går tilbake til spillet.
document.addEventListener('keydown',e=>{const k=e.key==='Escape'&&e.target.closest?.('.drnkl')&&tittVed.slice(5);if(k)document.querySelector(`[data-do=drnkoder][data-id="${CSS.escape(k)}"]`)?.focus({preventScroll:true})},true);
const drnFokus=()=>{if(!$('dlg').open)document.querySelector('.drnkn button')?.focus({preventScroll:true})};
// Knappene bytter plass når runden går videre. Det andre trykket i et dobbelttrykk skal ikke treffe Stop.
// Holdes Enter nede, følger fokus med til den neste knappen. Bare det første trykket teller.
document.addEventListener('keydown',e=>{if(e.repeat&&e.target.closest?.('.drnkn'))e.preventDefault()},true);
const drnEn=f=>()=>{if(globalThis.event?.detail>1)return;f();draw();drnFokus()},DRNDO={drnkoder:drnKoder,drnstart:drnEn(drnStart),drnaapne:drnEn(drnAapne),drnhopp:drnEn(drnHopp),drnstopp:drnEn(()=>{if(drnNaa())drnBort()}),drnreset:drnEn(drnReset),
drnmeny:g=>{if(globalThis.event?.detail>1)return;const r=document.querySelector(`.drnx[data-id="${CSS.escape(g)}"]`).getBoundingClientRect();meny(drnValg(g),r.right-190,r.bottom+6)},
  // Knappen står på samme sted etterpå, så fokus blir der. Et dobbelttrykk teller som ett.
  drnlogg:()=>{drnLoggPaa=!drnLoggPaa;draw();document.querySelector('[data-do=drnlogg]')?.focus({preventScroll:true})},drnflere:()=>{drnLoggN+=10;draw()},
  drnslipp:g=>{const f={...store.dagrunde?.f};for(const k of Object.keys(f))if(likt(k)===likt(g))delete f[k];if(drnSettF(f,`${vis(g)} follows the energy again.`)){draw();drnPek(g)}},
  drninn:g=>{if(globalThis.event?.detail>1)return;drnBytt(g,false);draw();drnPek(g)}};
const drnPek=g=>document.querySelector(`.drnx[data-id="${CSS.escape(g)}"]`)?.focus({preventScroll:true});
function drnUt(g,hvor){drnBytt(g,hvor);draw();drnPek(g);undone=()=>drnBytt(g,false);say(hvor==='dag'?`${vis(g)} is out of Daily run today.`:`${vis(g)} is out of Daily run.`,true)}
// Rekkefølgen slik den står, også de som er ute.
function drnFlytt(g,ved,etter){const L=drnAlleR(),V=L.filter(n=>n!==g),i=V.indexOf(ved);if(i<0||!L.includes(g))return false;V.splice(i+(etter?1:0),0,g);if(V.join('\n')===L.join('\n'))return false;return drnFestI(g,V)}
function drnValg(g){
  const L=drnSpill(),i=L.indexOf(g),flytt=(j,e)=>()=>{drnFlytt(g,L[j],e);draw();drnPek(g)};
  return[['moon','Not today',()=>drnUt(g,'dag')],['x','Leave it out',()=>drnUt(g,true)],...(L.length>1?[null]:[]),...(i>0?[['arrow-left','Move earlier',flytt(i-1,false)]]:[]),...(i>=0&&i<L.length-1?[['arrow-right','Move later',flytt(i+1,true)]]:[]),...(store.dagrunde?.f?[['undo-2','Let MAYA choose the order',()=>{drnSettF(null,'MAYA chooses the order again.');draw();drnPek(g)}]]:[])];
}
// Dra et spill dit du vil ha det. De andre gjør plass mens du drar, og rekkefølgen lagres når du slipper.
let drnDrar='';const drnKort=e=>e.target.closest?.('.drnrad li[data-drn]');
document.addEventListener('dragstart',e=>{const k=drnKort(e);if(!k||!k.draggable)return;if(venterPåFil())return e.preventDefault();$('smeny')?.remove();drnDrar=k.dataset.drn;drar='dagrunde';e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');setTimeout(()=>drnDrar&&k.classList.add('drndras'))});
document.addEventListener('dragover',e=>{
  if(!drnDrar||!e.target.closest?.('.drnrad ul'))return;e.preventDefault();const k=drnKort(e),d=document.querySelector(`.drnrad li[data-drn="${CSS.escape(drnDrar)}"]`);if(!k||!d||k===d)return;
  const S=[...k.parentNode.children],r=k.getBoundingClientRect(),q=d.getBoundingClientRect(),rad=Math.abs(r.top-q.top)<4,fram=S.indexOf(d)<S.indexOf(k),forbi=rad?fram?e.clientX>r.right-Math.min(r.width,q.width):e.clientX<r.left+Math.min(r.width,q.width):true;if(!forbi)return;
  if(fram)k.after(d);else k.before(d);[...k.parentNode.querySelectorAll('.drnnr')].forEach((e,i)=>e.textContent=i+1);
});
document.addEventListener('drop',e=>{if(drnDrar&&e.target.closest?.('.drnrad ul')){e.preventDefault();const V=[...document.querySelectorAll('.drnrad li[data-drn]')].map(e=>e.dataset.drn),g=drnDrar;drnDrar=drar='';if(V.join('\n')!==drnAlleR().filter(n=>V.includes(n)).join('\n'))drnFestI(g,V);draw()}});
document.addEventListener('dragend',()=>{if(drnDrar){drnDrar=drar='';draw()}});
/* Det neste spillet i runden vokser fra raden sin til det store kortet, og det du lukket, får haken sin i listen (Mathias valgte A 2.1.2027, an-runde). Det gjelder også når spillet ble lukket uten et trykk i MAYA, for da gikk runden videre. */
// E er det som kan være i bevegelse, alltid i den samme rekkefølgen. sk er det forrige store kortet mens det toner ut.
function drnpDel(){
  const s=page==='gacha'&&document.querySelector('#view>.drnrad');if(!s)return null;const u=s.querySelector('ul'),L=glAlle(':scope>li:not(.drnsk)',u),na=L.find(e=>e.matches('.na')),H=L.map(e=>e.querySelector('.drnok')),U=glAlle(':scope~*',s),t=s.querySelector('header>div'),k=s.querySelector('[data-do=drnaapne]');
  return{s,u,L,na,H,U,t,k,g:na?.dataset.dri,sk:u?.querySelector(':scope>.drnsk'),E:[t,k,...L,...H,...H.map(e=>e?.firstElementChild),...U]};
}
const drnpR=e=>e.getBoundingClientRect(),drnpFor=()=>{const x=drnpDel();if(!x?.na)return null;return{...x,o:drnpR(x.u),r:drnpR(x.na),klipp:getComputedStyle(x.na).clipPath,R:new Map(x.L.map(e=>[e.dataset.dri,[drnpR(e),drnpR(e.querySelector('.app')),!!e.querySelector('.drnok')]])),y:x.U[0]&&drnpR(x.U[0]).top,G:x.E.map(e=>e?glGaar(e):[]),sG:x.sk?glGaar(x.sk):[]}};
// Det forrige kortet ligger under det nye til det er tonet ut.
function drnpSkygge(u,e,G){e.classList.remove('fyl');e.classList.add('drnsk');e.removeAttribute('aria-current');e.inert=true;u.append(e);e.getAnimations().forEach(a=>a.cancel());if(G)glVidere(e,G);else glSpill(e,[{opacity:1},{opacity:0}],{duration:300,fill:'forwards'});Promise.all(e.getAnimations().map(a=>a.finished)).then(()=>e.remove(),()=>{})}
function drnpGli(F){
  const N=F&&drnpDel(),e=N?.na;if(!e||N.s===F.s||N.L.length!==F.L.length)return;
  if(N.g===F.g){if(F.sG.length)drnpSkygge(N.u,F.sk,F.sG);N.E.forEach((e,i)=>{if(e)glVidere(e,F.G[i]||[])});return}
  const fra=F.R.get(N.g);if(!fra)return;const r=drnpR(e),i=drnpR(e.querySelector('.app')),x=fra[1].left-i.left,y=fra[1].top+fra[1].height/2-i.top-i.height/2,inn=(a,b,c,d)=>`inset(${[a,b,c,d].map(v=>Math.max(0,v)+'px').join(' ')})`,dy=N.U[0]?F.y-drnpR(N.U[0]).top:0;
  F.na.style.cssText+=`;left:${F.r.left-F.o.left}px;top:${F.r.top-F.o.top}px;width:${F.r.width}px;height:${F.r.height}px;clip-path:${F.klipp}`;drnpSkygge(N.u,F.na);
  // Kortet begynner som raden: ikonet på samme sted, og bare så mye av kortet som raden var.
  glSpill(e,[{zIndex:2,transform:`translate(${x}px,${y}px)`,clipPath:inn(fra[0].top-r.top-y,r.right+x-fra[0].right,r.bottom+y-fra[0].bottom,fra[0].left-r.left-x)},{zIndex:2,transform:'none',clipPath:'inset(0px 0px 0px 0px)'}],{duration:420,easing:GLSTOR});
  N.L.forEach((l,i)=>{if(l===e)return;const f=F.R.get(l.dataset.dri),h=N.H[i];if(l.dataset.dri===F.g||!f)glSpill(l,[{opacity:0},{opacity:1}],{duration:260,delay:120,fill:'backwards'});else{const v=f[0].top-drnpR(l).top;if(Math.abs(v)>1)glSpill(l,[{transform:`translateY(${v}px)`},{transform:'none'}],{duration:300,easing:GLSTOR})}
    if(h&&!f?.[2]){glSpill(h,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],{duration:220,delay:120,fill:'backwards'});glSpill(h.firstElementChild,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:260,delay:180,fill:'backwards'})}});
  glSpill(N.t,[{opacity:.2},{opacity:1}],{duration:260});if(N.k&&!F.k)glSpill(N.k,[{opacity:0},{opacity:1}],{duration:240});
  if(Math.abs(dy)>1)for(const e of N.U)glSpill(e,[{transform:`translateY(${dy}px)`},{transform:'none'}],{duration:300,easing:GLSTOR});
}
