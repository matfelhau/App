/* Daily run øverst på Gacha: ett trykk åpner det første spillet, og når du lukker det, åpnes det neste. Settes inn foran start.js av build.py. */
// Eneste unntak fra regelen om at MAYA aldri starter spill selv, og bare i en runde du har startet (Mathias 29.12.2026, codex-daily-1 A). MAYA trykker aldri i et spill eller en launcher.
// store.dagrunde={n: runden som går, h: de siste rundene [[start, slutt, [[spill, minutter eller -1 for hoppet over]]]]}.
// u er spillene du har tatt ut av runden (Mathias 1.1.2027). Bare runden er annerledes: tallene, dailies og historikken er som før.
// n={t: start, o: hvilken åpning av MAYA, i: hvilket spill, st: tilstand, s: når den begynte, h: hvorfor den spør, L: [[spill, minutter, -1 hoppet over, -2 dailies var gjort, eller null]]}.
// n.b er {spill: minuttene spilt de dagene runden går over, da det ble åpnet}, så runden viser spilt tid, målt som på kortet under. n.m og n.p er tiden det har vært åpent, og brukes bare til å se om det ble lukket for tidlig.
// Tilstandene: open (åpnes), launch (launcheren er åpen, du trykker Start der), play (spillet går), ask (venter på deg), next (teller ned; s er 0 mens et annet spill er åpent), done.
const DRNMAKS=400,DRNTELL=1e4,DRNKORT=3,DRNGAMMEL=12*36e5,DRNO=Date.now().toString(36)+Math.random().toString(36).slice(2,6),DRNST=['open','launch','play','ask','next','done'];
let drnSist=0;
const drnNaa=()=>store.dagrunde?.n||null,drnGaar=()=>{const n=drnNaa();return!!n&&n.st!=='done'};
const drnKlar=x=>x.s==='ok'&&!!(x.v?.u||startKommando(x.v));
// Spillene i en runde: de du har åpnet de siste to ukene, som MAYA kan starte, eller som venter på en oppdatering.
const drnAlle=()=>gqOrden().filter(n=>{const x=medNavn(n);return Date.now()-gqSist(n)<14*GQDAG&&(drnKlar(x)||x.s==='venter')});
const drnErUt=n=>!!store.dagrunde?.u?.some(u=>likt(u)===likt(n)),drnSpill=()=>drnAlle().filter(n=>!drnErUt(n)).slice(0,12);
// Tar et spill ut av rundene, eller inn igjen.
function drnBytt(g,ut){
  if(venterPåFil())return;const d={...store.dagrunde},U=(d.u||[]).filter(u=>likt(u)!==likt(g));if(ut)U.push(g);if(U.length)d.u=U;else delete d.u;if(Object.keys(d).length)store.dagrunde=d;else delete store.dagrunde;save();soft();
}
const drnGjort=n=>gqFerdig(n).d;
function renskDagrunde(s){
  if(s.dagrunde===undefined)return;const d=erObj(s.dagrunde)?s.dagrunde:{},rad=r=>Array.isArray(r)&&typeof r[0]==='string'&&r[0]&&(r[1]===null||Number.isFinite(r[1])&&r[1]>=-2),n=d.n,ut={};
  if(erObj(n)&&[n.t,n.s].every(Number.isFinite)&&DRNST.includes(n.st)&&Array.isArray(n.L)&&n.L.length&&n.L.every(rad)&&Number.isInteger(n.i)&&n.i>=0&&n.i<n.L.length)ut.n=n;
  const H=(Array.isArray(d.h)?d.h:[]).filter(r=>Array.isArray(r)&&Number.isFinite(r[0])&&Number.isFinite(r[1])&&Array.isArray(r[2])&&r[2].every(rad)).slice(-DRNMAKS);if(H.length)ut.h=H;const U=[...new Set((Array.isArray(d.u)?d.u:[]).filter(u=>typeof u==='string'&&u))];if(U.length)ut.u=U;
  if(ut.n||ut.h||ut.u)s.dagrunde=ut;else delete s.dagrunde;
}
const drnListe=s=>erObj(s.dagrunde)?[s.dagrunde.n?.L,...(Array.isArray(s.dagrunde.h)?s.dagrunde.h.map(r=>r?.[2]):[])].filter(Array.isArray):[];
function drnNavn(s,g,n){for(const L of drnListe(s))for(const r of L)if(r?.[0]===g)r[0]=n;const d=s.dagrunde,b=d?.n?.b;if(erObj(b)&&has(b,g)){b[n]=b[g];delete b[g]}if(erObj(d)&&Array.isArray(d.u))d.u=[...new Set(d.u.map(u=>u===g?n:u))]}
// Er spillet med i runden som går, avbrytes den.
function drnSlett(s,S){
  const d=s.dagrunde;if(!erObj(d))return;if(Array.isArray(d.n?.L)&&d.n.L.some(r=>S.has(r?.[0])))delete d.n;
  if(Array.isArray(d.h))d.h=d.h.map(r=>[r[0],r[1],(r[2]||[]).filter(x=>!S.has(x?.[0]))]).filter(r=>r[2].length);if(Array.isArray(d.u)){d.u=d.u.filter(u=>!S.has(u));if(!d.u.length)delete d.u}if(!d.n&&!d.h?.length&&!d.u)delete s.dagrunde;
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
function drnStart(){
  if(demo)return say('In the app on your PC, the first game would open now.');if(drnGaar())return;if(!child||store.off)return say('Turn on tracking first, so MAYA can see when you close a game.');
  const L=drnSpill().map(n=>[n,drnGjort(n)?-2:null]),i=L.findIndex(r=>r[1]===null);if(i<0)return;
  drnSist=Date.now();store.dagrunde={...store.dagrunde,n:{t:Date.now(),o:DRNO,i,st:'next',s:0,h:'',L}};drnAapne();
}
function drnAapne(){
  const n=drnNaa();if(!n)return;const g=n.L[n.i][0],x=medNavn(g);if(spillApent(x))return drnSett('play');if(drnOpptatt(x))return drnSett('next',{s:0});if(!drnKlar(x))return drnSett('ask',{h:'oppdatering'});
  // Fikk ikke Windows åpnet det, spør runden med en gang.
  const nei=()=>{const n=drnNaa();if(n&&['open','launch'].includes(n.st)&&n.L[n.i][0]===g)drnSett('ask',{h:'feil'})};
  drnSett(launcherFor(x)?'launch':'open');START.delete(x.id);if(!startSpill(x,x.v,nei))nei();
}
function drnNeste(pause=false){
  const n=drnNaa();if(!n)return;for(const r of n.L)if(r[1]===null&&drnGjort(r[0]))r[1]=-2;
  const i=n.L.findIndex(r=>r[1]===null);if(i<0)return drnFerdig();n.i=i;if(pause)return drnSett('ask',{h:'pause',m:0});drnSett('next',{s:drnOpptatt(medNavn(n.L[i][0]))?0:Date.now()});
}
// Runden legges bakerst i historikken. Bare det du faktisk var innom, er med.
function drnArkiv(){const n=drnNaa(),L=n?.L.filter(r=>r[1]!==null&&r[1]!==-2)||[];if(n&&n.st!=='done'&&L.length)store.dagrunde.h=[...(store.dagrunde.h||[]),[n.t,Date.now(),L.map(r=>[...r])]].slice(-DRNMAKS)}
// Runden er ferdig og ligger alt i historikken. Bare det som står i raden, blir borte: spilt tid og dailies røres ikke (Mathias 1.1.2027).
function drnReset(){const n=drnNaa();if(n?.st!=='done')return;drnBort();undone=()=>{if(!drnNaa())store.dagrunde={...store.dagrunde,n}};say('Daily run is reset. Time played and dailies stay.',true)}
function drnFerdig(){drnArkiv();drnSett('done')}
function drnBort(){drnArkiv();delete store.dagrunde.n;if(!store.dagrunde.h&&!store.dagrunde.u)delete store.dagrunde;save();soft()}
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
/* ---------- Raden ---------- */
const drnMin=n=>add(n.L.map(r=>Math.max(0,r[1]||0)));
function drnTekst(n){
  const g=n.L[n.i][0],x=medNavn(g),t=vis(g),igjen=n.L.filter(r=>r[1]===null).length,lenge=Date.now()-n.s>18e4;
  return{open:[lenge?`${t} hasn’t opened yet`:`Opening ${t}`,lenge?'It may be updating. MAYA waits until it is open':`Game ${n.i+1} of ${n.L.length}`],launch:[`Press Start in ${launcherFor(x)||'the launcher'}`,lenge?`If ${t} is updating, MAYA waits until it is done`:`${t} opens from its own launcher`],play:[`${t} is running`,n.L.some((r,i)=>i!==n.i&&r[1]===null)?'The next game opens when you close it':'The last one'],
    ask:n.h==='pause'?['Daily run is paused',`Go on with ${t}?`]:n.h==='oppdatering'?x.v&&x.s==='borte'?[ikkeSi(x).slice(0,-1),'Try again, or go on?']:[`${t} isn’t ready`,'It may be updating. Try again when it is done, or go on?']:n.h==='feil'?[`${t} didn’t open`,'Try again, or go on?']:[n.h==='krasj'?`${t} may have crashed`:`${t} closed after ${n.p>=1?`${Math.round(n.p)} min`:'less than a minute'}`,'Open it again, or go on?'],
    next:[`Next is ${t}`,n.s?`${igjen} of ${n.L.length} games left`:`Opens when you close ${vis(drnOpptatt(x))||'the other game'}`],done:[n.L.every(r=>drnGjort(r[0]))?'All done':'Daily run finished',drnMin(n)?`${dur(drnMin(n))} in ${fl(n.L.filter(r=>r[1]>0).length,'game')}`:'Nothing left in this run']}[n.st];
}
function drnDel(){
  const KD=new Map(kdrAlle().map(([g,K])=>[likt(g),kdrIgjen(K).length])),kod=g=>{const a=KD.get(likt(g));return a?`<button class="bt drnko" data-do="drnkoder" data-id="${esc(g)}" aria-haspopup="dialog" aria-label="${fl(a,'code')} for ${esc(vis(g))}">${ic('ticket')}${fl(a,'code')}</button>`:''};
  const n=drnNaa(),med=n?[]:drnSpill(),A=n?[]:drnAlle().filter(g=>drnErUt(g)||med.includes(g)),L=n?n.L:med.map(g=>[g,drnGjort(g)?-2:null]);if(!n&&A.length<2)return'';
  const igjen=L.filter(r=>r[1]===null).length,[a,b]=n?drnTekst(n):['Daily run',igjen?igjen<L.length?`${igjen} of ${L.length} games left`:fl(L.length,'game'):L.length?'Dailies are done in all of them':'No games in the run'],k=(gj,t,bl='')=>`<button class="bt ${bl}" data-do="${gj}">${t}</button>`,hopp=k('drnhopp','Skip'),stopp=k('drnstopp','Stop');
  const kn=!n?igjen?k('drnstart',ic('play')+'Start','bk'):'':n.st==='ask'?k('drnaapne',n.h==='pause'?'Go on':['oppdatering','feil'].includes(n.h)?'Try again':'Open again','bk')+(n.h==='pause'?hopp:k('drnhopp','Go on'))+stopp:n.st==='done'?`<button class="bt" data-do="drnreset" data-tip="Clears this run. Time played and dailies stay">Reset run</button>`:n.st==='next'?(n.s?k('drnaapne','Open now','bk'):'')+hopp+stopp:(['open','launch'].includes(n.st)&&Date.now()-n.s>6e4?k('drnaapne','Open again'):'')+hopp+stopp;
  const ut=g=>{const t=`Take ${vis(g)} out of Daily run`,i=`Put ${vis(g)} back in Daily run`,u=drnErUt(g);return`<button class="drnx" data-do="drn${u?'inn':'ut'}" data-id="${esc(g)}" aria-label="${esc(u?i:t)}" data-tip="${u?'Put back':'Take out'}">${ic(u?'plus':'x')}</button>`};
  const rad=([g,m],i)=>{if(!n&&drnErUt(g))return`<li class="drnute">${ico(g)}<div><b>${esc(vis(g))}</b><span class="m">Not in the run</span></div>${ut(g)}</li>`;const na=!!n&&n.st!=='done'&&n.i===i,x=medNavn(g),st=na?{play:'Running',launch:'Waiting for Start',open:'Opening',ask:n.h==='pause'?'Paused':n.h==='oppdatering'?x.s==='borte'?ikkeT(x):'Not ready':n.h==='feil'?'Didn’t open':'Closed early',next:'Up next'}[n.st]:m===-1?'Skipped':m===-2?'Dailies done':m>0?`${dur(m)}${drnGjort(g)?', dailies done':n&&n.st!=='done'&&drnLeses(g)?'. Dailies are checked when the run is done':''}`:launcherFor(x)?`Opens ${launcherFor(x)==='HoYoPlay'?'HoYoPlay':'its launcher'}`:n?'Not started':x.s==='venter'?'Not ready':'Not started';
    return`<li class="${na?'na':''}${na&&n.st==='next'&&n.s?' fyl':''}" ${na&&n.s?`style="--fra:${n.s-Date.now()}ms"`:''} ${na?'aria-current="step"':''}>${ico(g)}<div><b>${esc(vis(g))}</b><span class="m">${st}</span></div>${m===-2||m>0&&drnGjort(g)?`<i class="drnok">${ic('check')}</i>`:''}${n?n.st==='done'?'':kod(g)?'':'<i class="drnplass"></i>':ut(g)}${kod(g)}</li>`};
  return`<section class="drnrad" aria-label="Daily run"><header><div role="status"><h2>${esc(a)}</h2><p class="m">${esc(b)}</p></div><div class="drnkn">${kn}</div></header>${/* I et smalt vindu har kortene under det samme (gachasmal.js). */gsmPaa()?'':`<ul>${(n?L:A.map(g=>L.find(r=>r[0]===g)||[g,null])).map(rad).join('')}</ul>`}</section>`;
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
  // Knappen står på samme sted etterpå, så fokus blir der. Et dobbelttrykk teller som ett.
  ...Object.fromEntries([['drnut',true],['drninn',false]].map(([k,ut])=>[k,g=>{if(globalThis.event?.detail>1)return;drnBytt(g,ut);draw();document.querySelector(`.drnx[data-id="${CSS.escape(g)}"]`)?.focus({preventScroll:true});if(ut){undone=()=>drnBytt(g,false);say(`${vis(g)} is out of Daily run.`,true)}}]))};
/* Rammen glir fra spillet du lukket, til det neste i runden (Mathias valgte A 2.1.2027, an-runde). Det gjelder også når spillet ble lukket uten et trykk i MAYA, for da gikk runden videre. */
// i er plassen i runden til det spillet som er på tur. E er det som kan være i bevegelse, alltid i den samme rekkefølgen.
function drnpDel(){
  const s=page==='gacha'&&document.querySelector('#view>.drnrad');if(!s)return null;const u=s.querySelector('ul'),L=glAlle(':scope>li',u),i=L.findIndex(e=>e.matches('.na')),H=L.map(e=>e.querySelector('.drnok')),U=glAlle(':scope~*',s),t=s.querySelector('header>div'),k=s.querySelector('[data-do=drnaapne]');
  return{s,u,L,i,H,U,t,k,E:[t,k,...H,...H.map(e=>e?.firstElementChild),...U]};
}
const drnpFor=()=>{const x=drnpDel(),e=x?.L[x.i];if(!e)return null;const p=x.u.querySelector(':scope>.glplate');return{...x,r:(p||e).getBoundingClientRect(),pG:p?glGaar(p):[],y:x.U[0]?.getBoundingClientRect().top,G:x.E.map(e=>e?glGaar(e):[])}};
function drnpGli(F){
  const N=F&&drnpDel(),e=N?.L[N.i];if(!e||N.s===F.s||N.L.length!==F.L.length)return;const r=e.getBoundingClientRect(),o=N.u.getBoundingClientRect(),c=getComputedStyle(e),kant=`1px solid ${c.borderTopColor}`;
  // Rammen ligger over radene, ellers dekker kantene deres den. Raden får kanten sin tilbake uten å tone, ellers blinker den når rammen er framme.
  const ramme=spill=>{e.style.transition='none';sttPlate(N.u,e,r,o,p=>{p.style.cssText+=`;border:${kant};z-index:1;background:color-mix(in srgb,var(--d-valgt) 6%,transparent)`;spill(p)})};
  if(N.i===F.i){if(F.pG.length)ramme(p=>glVidere(p,F.pG));N.E.forEach((e,i)=>{if(e)glVidere(e,F.G[i]||[])});return}
  const y=N.U[0]?F.y-N.U[0].getBoundingClientRect().top:0;
  ramme(p=>glSpill(p,[{transform:`translate(${F.r.left-r.left}px,${F.r.top-r.top}px)`},{transform:'none'}],{duration:420,easing:GLSTOR,delay:60,fill:'backwards'}));
  N.H.forEach((e,i)=>{if(!e||F.H[i])return;glSpill(e,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],{duration:220});glSpill(e.firstElementChild,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:260,delay:60,fill:'backwards'})});
  glSpill(N.t,[{opacity:.2},{opacity:1}],{duration:260});if(N.k&&!F.k)glSpill(N.k,[{opacity:0},{opacity:1}],{duration:240});
  if(Math.abs(y)>1)for(const e of N.U)glSpill(e,[{transform:`translateY(${y}px)`},{transform:'none'}],{duration:300,easing:GLSTOR});
}
