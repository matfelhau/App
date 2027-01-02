/* Gacha: energi, dailies, weeklies, battle pass, månedskort, events, penger og tid for hvert gacha-spill. MAYA fører bare tallene, og gjør aldri noe i spillet. Settes inn foran start.js av build.py. */
// store.gacha = [{n: spill, av?: skjult, lagt?: når du la det til selv, e?: {v, t} energien du skrev og når, d?: dagen dailies ble haket av, u?: uken (mandagen),
//   hd, hu, he: dagene, ukene og energien bakover (lagrealt.js),
//   ul, uo: listen for uken (gachauke.js),
//   nei?: [nøkler på lesinger du har tatt bort haken for], ev?: [[id, navn, siste dag]], c?: det du har rettet: {nt, uk, e: [navn, tak, minutter] eller false}}]. Dagene er spillets egne, regnet i UTC.
const GQDAG=864e5,gqErNt=v=>Number.isInteger(v)&&v>=0&&v<1440,gqErE=e=>Array.isArray(e)&&e.length===3&&pzTekst(e[0],40)&&Number.isInteger(e[1])&&e[1]>0&&e[1]<=9999&&Number.isFinite(e[2])&&e[2]>0&&e[2]<=1440;
const gqEv=x=>Array.isArray(x)&&typeof x[0]==='string'&&pzTekst(x[1],60)&&pzErDag(x[2]);
const gqOk=x=>erObj(x)&&pzTekst(x.n,120)&&(x.e===undefined||erObj(x.e)&&Number.isInteger(x.e.v)&&x.e.v>=0&&x.e.v<=9999&&Number.isFinite(x.e.t))&&['d','u','ps'].every(k=>x[k]===undefined||pzErDag(x[k]))&&(x.nei===undefined||Array.isArray(x.nei)&&x.nei.every(y=>typeof y==='string'))&&(x.ev===undefined||Array.isArray(x.ev)&&x.ev.every(gqEv))
  &&(x.c===undefined||erObj(x.c)&&(x.c.nt===undefined||gqErNt(x.c.nt))&&(x.c.uk===undefined||x.c.uk===null||Number.isInteger(x.c.uk)&&x.c.uk>=0&&x.c.uk<7)&&(x.c.e===undefined||x.c.e===false||gqErE(x.c.e)));
/* ---------- Filen: det som er skadet, hentes fra kopien ---------- */
const helGacha=s=>s.gacha===undefined||Array.isArray(s.gacha)&&s.gacha.every(gqOk);
function reddGacha(s,K){
  if(helGacha(s))return;const k=(Array.isArray(K?.gacha)?K.gacha:[]).filter(gqOk);if(!Array.isArray(s.gacha)){s.gacha=structuredClone(k);return}
  s.gacha=s.gacha.map(x=>gqOk(x)?x:structuredClone(k.find(y=>y.n===x?.n))||(erObj(x)&&pzTekst(x.n,120)?{n:x.n,...(x.av?{av:true}:{})}:null)).filter(Boolean);
}
function renskGacha(s){
  if(s.gacha===undefined)return;reddGacha(s);const M=new Map;for(const x of s.gacha){if(!M.has(likt(x.n)))M.set(likt(x.n),x);laGachaRens(x);gqUkeRens(x);if(x.nei)x.nei=x.nei.slice(-60)}s.gacha=[...M.values()];if(!s.gacha.length)delete s.gacha;
}
// Får et spill et annet navn, følger alt med. Finnes det nye fra før, gjelder det, men hakene i dag og denne uken, det nyeste tallet for energien og tidene du har rettet, blir med.
const gqFlytt=(s,g,n)=>{if(!Array.isArray(s.gacha))return;const x=s.gacha.find(x=>x?.n===g);if(!x)return;const y=s.gacha.find(y=>y?.n===n);if(y){laGachaFlytt(x,y);for(const k of['d','u'])if(x[k]&&!(y[k]>=x[k]))y[k]=x[k];if(x.e&&!(y.e?.t>=x.e.t))y.e=x.e;if(x.c&&!y.c)y.c=x.c;if(x.ps&&!y.ps)y.ps=x.ps;if(x.ul||x.uo)gqUkeFlytt(x,y);s.gacha=s.gacha.filter(y=>y!==x)}else x.n=n};
/* ---------- Tid: alt regnes fra når en ny dag begynner hos spillet, i minutter etter midnatt UTC ---------- */
// Asia begynner dagen 20.00 UTC, og det er da allerede neste dag hos dem.
const gqSkift=nt=>(nt<=720?-nt:1440-nt)*6e4,gqIso=t=>new Date(t).toISOString().slice(0,10);
const gqDag=(nt,t=Date.now())=>gqIso(t+gqSkift(nt)),gqNyDag=(nt,t=Date.now())=>(Math.floor((t+gqSkift(nt))/GQDAG)+1)*GQDAG-gqSkift(nt);
// Dagen hos deg som spillets dag begynte. Et kort lest kl. 01 hører til dagen før.
const gqStart=(nt,t)=>key(gqNyDag(nt,t)-GQDAG);
const gqUke=(nt,uk,t=Date.now())=>{const s=t+gqSkift(nt),n=(new Date(s).getUTCDay()+6-uk+7)%7;return gqIso(s-n*GQDAG)},gqNyUke=(nt,uk,t=Date.now())=>Date.parse(gqUke(nt,uk,t))+7*GQDAG-gqSkift(nt);
const gqNaar=t=>{const d=until(key(t));return`${d===0?'':d===1?'tomorrow ':d===-1?'yesterday ':d>1&&d<7?fmt(t,{weekday:'short'})+' ':fmt(t,SH)+', '}${klok(t)}`};
const gqOm=ms=>{const m=Math.max(0,Math.round(ms/6e4)),h=Math.floor(m/60);return h>47?`${Math.floor(h/24)} days`:h?`${h} h${m%60?` ${m%60} min`:''}`:`${m} min`};
/* ---------- Spillene ---------- */
// Tallene fra opptakene for spillet, uansett hvilket av navnene sine det har på PC-en.
const gqLestI=n=>gqLest[n]||gqLest[gachaInfo(n)?.[0]];
let gqLest={},gqHend=[],gqRad=[],gqApen='',gqLiten=false;
const gqL=()=>Array.isArray(store.gacha)?store.gacha:demo?gqProve():[],gqX=n=>gqL().find(x=>likt(x.n)===likt(n))||{n};
// Kjente spill du har spilt, kommer av seg selv, bare med navnet de har hos deg. Et spill du har tatt bort, kommer ikke tilbake.
function gqSpill(){
  const M=new Map(gqL().map(x=>[likt(x.n),x])),skjult=nSkjult();
  for(const n in store.apps)if(catOf(n)==='Spill'&&erGacha(n)){const k=likt(n);if(!M.has(k))M.set(k,{n})}
  return[...M.values()].filter(({n,av,lagt})=>!av&&!skjult(n)&&(has(store.apps,n)||lagt||gsNavn(n)===n)).map(x=>x.n);
}
// Et spill som følger klokken et sted, får tiden den neste dagen begynner. Den er en annen når klokken stilles der i natt.
const gqNt=v=>{const a=gsNyDag(v);if(!Array.isArray(v))return a;const b=gsNyDag(v,gqNyDag(a));return gqDag(b)===gqDag(a)?b:a};
function gqValg(n,x=gqX(n)){const g=gachaInfo(n),c=x.c||{};let e=c.e===undefined?g?.[1]:c.e;const nt=c.nt??gqNt(g?.[2]),l=gqLestI(n)?.energi,tak=(l?.sikker?l:l?.forrige)?.tak;/* I noen spill går taket opp med nivået på kontoen. Da gjelder det som sto i det siste opptaket. */if(e&&!c.e)e=tak>0||e[1]?[e[0],tak>0?tak:e[1],e[2]]:null;/* Har du rettet farten selv, følger taket likevel det som leses. */else if(e&&tak>0&&g?.[1]&&g[1][1]===null)e=[e[0],tak,e[2]];return{nt:nt??180,vet:nt!==null,uk:c.uk===undefined?g?.[3]??null:c.uk,e:e?{navn:e[0],tak:e[1],min:e[2]}:null}}
// Det nyeste sikre tallet gjelder, enten du skrev det eller det ble lest fra et opptak. Er det nyeste usikkert, vises det ved siden av.
function gqEnergi(n,x=gqX(n),I=gqValg(n,x)){
  const l=gqLestI(n)?.energi,E=I.e;if(!E)return null;const sikker=l&&(l.sikker?l:l.forrige)||null;let v=null;
  if(x.e)v={v:x.e.v,t:x.e.t,k:'selv'};/* o er selve lesingen, for den som vil se bildet (gachabevis.js). */if(sikker&&Number.isFinite(sikker.kl)&&(!v||sikker.kl>v.t))v={v:sikker.v,t:sikker.kl,k:sikker.rettet?'rettet':'opptak',res:sikker.res,o:sikker};
  let tvil=l&&!l.sikker&&(!v||l.kl>v.t)?l:null;if(!v){if(!tvil)return{...E,v:null};v={v:tvil.v,t:tvil.kl,k:'opptak'}}
  const nå=Date.now(),full=v.t+Math.max(0,E.tak-v.v)*E.min*6e4,S=gameSess().filter(s=>s.n===n).at(-1),slutt=playing()?.n===n?nå:S?.e||0;
  return{...E,...v,tvil,ca:gsCa(n),naa:v.v>=E.tak?v.v:Math.min(E.tak,Math.floor(v.v+Math.max(0,nå-v.t)/6e4/E.min)),full,gammel:nå-v.t>E.tak*E.min*6e4,spilt:slutt-v.t>6e5};
}
// Energi som fylles helt opp én gang i døgnet: når det skjedde sist, aldri en teller som øker. Et tall lest av et opptak etter det går foran.
function gqFylt(n,x=gqX(n),I=gqValg(n,x)){
  const F=gachaInfo(n)?.[5];if(!F||I.e||x.c?.e===false)return null;const t=gqNyDag(I.nt)-GQDAG,l=gqLestI(n)?.energi,s=l&&(l.sikker?l:l.forrige);
  return s&&s.kl>=t?{T:`${nf(s.v)} left at ${klok(s.kl)}`,s:F[0][0]}:{T:`Refilled ${gqNaar(t)}`,s:F.map(([m,v])=>`${nf(v)} ${m}`).join(', ')};
}
// Hendelsen fra et opptak som haker av: ukens bosser eller dagens oppdrag, bare i den uken eller dagen den skjedde.
const gqAuto=(n,x,I,k='u')=>k==='u'&&I.uk===null?null:gqHend.find(h=>gsSamme(h.spill,n)&&h.bevis&&!x.nei?.includes(h.nokkel)&&(k==='u'?h.type==='ukesboss'&&h.igjen===0&&gqUke(I.nt,I.uk,h.kl)===gqUke(I.nt,I.uk):h.type==='dailies'&&gqDag(I.nt,h.kl)===gqDag(I.nt)));
// Har spillet en liste for uken (gachauke.js), er Weeklies ferdig når alt på den er det.
const gqFerdig=(n,x=gqX(n),I=gqValg(n,x),L=gqUkeL(n,x,I))=>({d:x.d===gqDag(I.nt)||!!gqAuto(n,x,I,'d'),u:I.uk===null?null:x.u===gqUke(I.nt,I.uk)||(L.length?L.every(r=>r.ferdig):!!gqAuto(n,x,I))});
const gqPass=n=>passer().filter(p=>gsSamme(p.n,n)&&until(p.slutt)>=0).sort((a,b)=>a.slutt.localeCompare(b.slutt)),gqKortet=n=>pzKort().filter(k=>gsSamme(k.x.n,n)&&until(k.slutt)>=0).sort((a,b)=>a.slutt<b.slutt?-1:1)[0],/* De du har haket av på Events, er ikke med, bortsett fra når alle skal være det. */gqEvs=(x,alle)=>(x.ev||[]).filter(e=>until(e[2])>=0&&(alle||!evlGjortI('o:'+e[0],e[2]))).sort((a,b)=>a[2]<b[2]?-1:1);
// Sist du åpnet spillet, eller skrev noe om det her.
const gqSist=(n,x=gqX(n))=>Math.max(medNavn(n).sist||0,x.e?.t||0,x.lagt||0,x.d?Date.parse(x.d):0,playing()?.n===n?Date.now():0);
// Spill på pause: ps er dagen pausen begynte. De er ikke med i Daily run, Next, oppgavene eller beskjedene, og kortet står sist. Alt som er målt og lest, går som før.
const gqPause=n=>gqX(n).ps||'',gqPauseT=n=>{const d=until(gqPause(n));return`Since ${d===0?'today':d===-1?'yesterday':fmt(from(gqPause(n)),{day:'numeric',month:'long'})}`};
function gqPauseSett(n,på){if(!!gqPause(n)===på||!gqEndre(n,x=>{if(på)x.ps=key(Date.now());else delete x.ps},på?`${vis(n)} is on a break.`:`${vis(n)} is back.`))return;if(på&&own&&!demo&&loaded)varselBorte(i=>i==='energi-'+n);document.querySelector(`.gqk [data-do=gqpause][data-id$="|${CSS.escape(n)}"]`)?.focus({preventScroll:true})}
/* Alt som gjenstår, for den som viser det andre steder (Next): én rad per spill du har åpnet de siste 14 dagene.
   {n, dag: {ferdig, slutt}, uke: {ferdig, slutt} eller null, energi: {navn, naa, tak, full, sikker} eller null, spilt: minutter siden ny dag}. Hak av med gqHak(n,'d') eller gqHak(n,'u'). */
const gqOppgaver=()=>gqSpill().filter(n=>!gqPause(n)&&Date.now()-gqSist(n)<14*GQDAG).map(n=>{const x=gqX(n),I=gqValg(n,x),F=gqFerdig(n,x,I),e=gqEnergi(n,x,I),ny=gqNyDag(I.nt),fra=ny-GQDAG;
  return{n,dag:{ferdig:F.d,slutt:ny,vet:I.vet},uke:I.uk===null?null:{ferdig:F.u,slutt:gqNyUke(I.nt,I.uk)},energi:e&&e.v!==null?{navn:e.navn,ca:e.ca,naa:e.naa,tak:e.tak,full:e.full,sikker:!e.tvil&&!e.spilt&&!e.gammel}:null,spilt:add(gameSess().filter(s=>s.n===n&&s.e>fra).map(s=>Math.min(s.m,(s.e-Math.max(s.s,fra))/6e4)))}});
// Et pass uten kjent fart er nytt, og da vet ingen om det rekkes før den siste dagen.
const gqPassSen=(p,t=passTall(p))=>!t.klarer&&(t.fart!==null||!until(p.slutt)),gqSnart=e=>!e.gammel&&e.full-Date.now()<144e5;
// Haster, i denne rekkefølgen: energien er full innen fire timer, passet rekkes ikke, noe slutter innen tre dager. Gir [hvor mye, når]. Dailies alene haster ikke, ellers hastet alle hver morgen.
function gqHast(n){
  if(gqPause(n))return[-1,0];
  const x=gqX(n),e=gqEnergi(n,x),ut=d=>+from(pluss(d,1));if(e&&e.v!==null&&gqSnart(e))return[3,e.full];const p=gqPass(n).find(p=>gqPassSen(p));if(p)return[2,ut(p.slutt)];
  const S=[gqKortet(n)?.slutt,gqEvs(x)[0]?.[2]].filter(d=>d&&until(d)<=3).sort();return S.length?[1,ut(S[0])]:[0,0];
}
// Haster to like mye, står det som skjer først, øverst. Haster ingenting, kommer spillene der dailies er gjort, sist. Rekkefølgen settes når du kommer inn på siden, så ingenting hopper mens du haker av.
function gqOrden(){
  // Mens du skriver i en ring, står kortene i ro. Et nytt spill kommer sist til du er ferdig.
  const N=gqSpill();if(gqiN&&gqRad.length)gqRad.push(...N.filter(n=>!gqRad.includes(n)));else if(!gqRad.length||N.some(n=>!gqRad.includes(n))){const uke=n=>{let m=0;for(let k=0;k<7;k++)m+=store.days[key(dayAt(k))]?.a[n]||0;return m},T=new Map(N.map(n=>{const[h,t]=gqHast(n);return[n,[h,h?t:+gqFerdig(n).d,uke(n),gqSist(n)]]}));
    gqRad=N.sort((a,b)=>{const p=T.get(a),q=T.get(b);return q[0]-p[0]||p[1]-q[1]||q[2]-p[2]||q[3]-p[3]})}
  return gqRad.filter(n=>N.includes(n));
}
addEventListener('hashchange',()=>{gqRad=[];gqApen=gqiN='';if(['#gacha','#next','#oversikt'].includes(location.hash))gqLes()});
// Tallene teller videre mens siden står åpen, men aldri midt i et trykk.
setInterval(()=>{if(page==='gacha'&&loaded&&!roBorte())soft()},6e4);
// Tallene fra opptakene ligger på PC-en. Eldre utgaver av programmet kjenner ikke lesingen, og da er det bare tomt.
async function gqLes(){
  if(!own||!loaded)return;const st=store,runde=laRunde,les=async(k,tom)=>{try{return JSON.parse(await desk.fs.readFile(k))||tom}catch{return tom}},L=await les('lestsiste:',{}),H=await les('lesthendelser:',[]);
  if(st!==store||runde!==laRunde)return;
  const f=JSON.stringify([gqLest,gqHend]);gqTaImot(L,H);sistGjem('gachalest',{L:gqLest,H:gqHend.filter(h=>Date.now()-h.kl<8*GQDAG)});laLest(gqHend);if(!demo){gqPassRett();pzForslag(gqLest)}if(['gacha','next','oversikt'].includes(page)&&f!==JSON.stringify([gqLest,gqHend])&&!$('dlg').open)draw();
}
// Det som ble lest sist, står der med en gang etter omstart (sistInn). Ellers er energien tom et øyeblikk, og kortene bytter plass når den kommer. Ingenting føres før det er lest på nytt.
function gqLestInn(){if(!gqiN)gqRad=[];const v=sistTa('gachalest');if(v&&!Object.keys(gqLest).length&&!gqHend.length)try{gqTaImot(v.L,v.H)}catch{gqLest={};gqHend=[];sistGlem('gachalest')}if(['gacha','next','oversikt'].includes(page))gqLes()}
function gqTaImot(L,H){
  gqLest={};for(const n in erObj(L)?L:{}){const x=L[n],g={},tall=y=>erObj(y)&&Number.isFinite(y.v)&&Number.isFinite(y.kl);if(!erObj(x)||laVenter(n)||laVenter(gsNavn(n)))continue;if(tall(x.energi)){g.energi={...x.energi};if(!tall(x.energi.forrige))delete g.energi.forrige}if(tall(x.pass))g.pass={...x.pass,max:x.pass.max||x.pass.tak};for(const k of['daglig','kort','passkjop','hall','fiksjon','skygge'])if(tall(x[k])&&x[k].sikker!==false)g[k]=x[k];if(erObj(x.eksp))g.eksp=x.eksp;gqLest[n]=g}gqHend=Array.isArray(H)?H.filter(h=>erObj(h)&&typeof h.nokkel==='string'&&Number.isFinite(h.kl)&&!laVenter(h.spill)&&!laVenter(gsNavn(h.spill||''))):[];
}
/* ---------- Kortet ---------- */
function gqRing(e,liten='',tall=''){const o=2*Math.PI*42,d=Math.min(1,e.naa/e.tak);return`<div class="gqr ${liten} ${d>=1?'full':e.full-Date.now()<144e5?'snart':''}" ${liten?`data-tip="${esc(`${e.navn}\t${nf(e.naa)} of ${nf(e.tak)}`)}"`:''}><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/>${d?`<circle class="f" cx="50" cy="50" r="42" stroke-dasharray="${o*d} ${o}"/>`:''}</svg>${tall||`<b>${nf(e.naa)}</b>`}${liten?'':`<span>of ${nf(e.tak)}</span>`}</div>`}
const gqFullT=e=>e.gammel?'Probably full':e.naa>=e.tak?'Full':`Full ${e.ca?gqNaar(e.full).replace(/\d+:\d+$/,'around $&'):gqNaar(e.full)}`;
// Hvor tallet kommer fra: et lite ikon og et klokkeslett, eller bare dagen når det er eldre enn i dag, så navnet på energien får plass. Hele setningen står ved peking, og for skjermlesere.
function gqKilde(e,n){
  const når=t=>{const x=until(key(t))?gqNaar(t).replace(/,? \d+:\d+$/,''):gqNaar(t);return x[0].toUpperCase()+x.slice(1)},tid=(i,t,tip,c='')=>`<span class="gqk1 ${c}" tabindex="0" ${i==='video'?`data-gqb="${esc(n)}"`:''} data-tip="${esc(tip)}">${ic(i)}${når(t)}</span>`;
  if(e.tvil)return tid('video',e.tvil.kl,`Not sure your recording said ${nf(e.tvil.v)}, ${gqNaar(e.tvil.kl)}`,'us');
  return tid(e.k==='selv'?'pencil':'video',e.t,`${e.k==='selv'?'You typed it':e.k==='rettet'?'You corrected it':'Read from your recording'}${e.spilt?', before you last played':''}, ${gqNaar(e.t)}`);
}
function gqHake(n,k,ferdig,under,liten,lest,L=[]){const t=k==='d'?'Dailies':'Weeklies';return`<button class="${liten?'gqh':'gqH'}" data-do="gqhak" data-id="${k}|${esc(n)}" aria-pressed="${!ferdig&&L.some(r=>r.ferdig)?'mixed':ferdig}" ${liten?`aria-label="${t} in ${esc(vis(n))}" data-tip="${t}\t${ferdig?'Done':under||'Not done'}"`:ferdig&&lest?'data-tip="Read from your recording"':''}><i ${gqUkeP(L,ferdig)}>${ic('check')}</i>${liten?'':`<span><b>${t}</b><small>${ferdig?'Done':under||'Not done'}</small></span>`}</button>`}
const gqDagT=I=>I.vet?`Until ${klok(gqNyDag(I.nt))}`:'',gqUkeT=I=>I.uk===null?'':`Until ${fmt(gqNyUke(I.nt,I.uk),{weekday:'long'})}`;
// Alle rutene er like store og har det samme på samme sted: navnet, tallet, en liten linje og en strek. Mangler noe, står ruten der likevel, rolig, og et trykk legger det til.
const gqLinje=(navn,under,tall,{strek=null,knapp='',c='',x=''}={})=>`<li class="gqt ${x}"><span class="gqtn el">${navn}</span><b>${tall||''}</b>${under?`<small class="${c}">${under}</small>`:''}${knapp}${strek===null||knapp?'':`<i class="gqst"><i style="width:${Math.max(0,Math.min(100,strek))}%"></i></i>`}</li>`;
const gqTom=(navn,gjor,n,x='')=>`<li class="gqt gqt0 ${x}"><button data-do="${gjor}" data-id="${esc(n)}"><span class="gqtn">${navn}</span><b>${ic('plus')}Add</b></button></li>`;
// Flere hendelser i samme spill: den som slutter først, vises, og resten ligger bak et trykk.
let gqFlere='';
// Tid og penger for spillene, i én runde over dagene.
function gqSum(fra){const iDag=key(Date.now()),T=new Map,B=new Map;for(const k in store.days)if(k<=iDag&&k.startsWith(fra))for(const n in store.days[k].a)T.set(likt(n),(T.get(likt(n))||0)+store.days[k].a[n]);for(const q of pzAlt())if(q.t!=='abo'&&q.d.startsWith(fra)){const b=B.get(likt(q.n))||[0,0];b[0]+=q.b;if(q.d>=pzDag1())b[1]+=q.b;B.set(likt(q.n),b)}return n=>({t:T.get(likt(n))||0,b:B.get(likt(n))?.[0]||0,m:B.get(likt(n))?.[1]||0})}
// Når det som er lest, slutter å gjelde: når runden er ferdig, eller to uker etter lesingen når slutten ikke er kjent.
const gqLestSlutt=l=>l.kl+(l.igjenMin>0?l.igjenMin*6e4:14*GQDAG);
// Viste ikke bildet hvor lenge runden varer, slutter den når den neste begynner. Datoene fra spillets egne nyheter ligger i statvideo.js.
const gqRundeL=(n,f,l)=>l.igjenMin>0||typeof gqRundeSlutt!=='function'?gqLestSlutt(l):Math.min(gqLestSlutt(l),gqRundeSlutt(n,f,l.kl));
// Siste dag i et pass. Slutter det før kl. 06, er kvelden før den siste.
const gqPassDag=l=>key(gqLestSlutt(l)-216e5);
// Et pass som ble lagt inn med datoen det slutter om natten, får rett siste dag. Bare én gang, så en dato du retter selv, står.
function gqPassRett(){
  for(const n in gqLest){
    const l=gqLest[n].pass;if(!l?.sikker||!(l.igjenMin>0))continue;
    // Er nivået lavere og sluttdagen mer enn en uke senere, har et nytt pass begynt, og det gamle er over.
    for(const p of passer())if(gsSamme(p.n,n)&&until(p.slutt)>=0&&l.kl>p.L.at(-1)[0]&&l.v<p.L.at(-1)[1]&&gqPassDag(l)>pluss(p.slutt,7)){p.slutt=pluss(key(l.kl),-1);p.rettet=true;dirty=true}
    const d=key(gqLestSlutt(l)),ny=gqPassDag(l);if(d===ny)continue;
    for(const p of passer())if(gsSamme(p.n,n)&&p.slutt===d&&!p.rettet){p.slutt=ny;p.rettet=true;dirty=true}
  }
}
// Et trykk på navnet viser regnestykket under raden. Er passet ferdig, kan det neste legges inn derfra.
const gqPassNavn=p=>`<button class="gql gqpn" data-do="pvis" data-id="${p.id}" aria-expanded="${pvalgt===p.id}">Battle pass${ic('chevron-down')}</button>`;
function gqPassFerdig(n){
  const p=passer().filter(p=>gsSamme(p.n,n)).sort((a,b)=>b.slutt.localeCompare(a.slutt))[0];if(!p)return'';
  return gqLinje(gqPassNavn(p),'',`Ended ${fmt(from(p.slutt),SH)}`,{knapp:`<button class="bt" data-do="pneste" data-id="${p.id}">Add the next one</button>`})+(pvalgt===p.id?`<li class="gqpd"><p class="m">You got to level ${nf(passTall(p).naa)} of ${nf(p.max)}</p><div class="ctl"><button class="bt" data-do="pslett" data-id="${p.id}">Remove this pass</button></div></li>`:'');
}
// Det du ellers kan legge til for spillet, bak «…» på bildet.
const gqMeny=n=>{const k=document.querySelector(`[data-do=gqmeny][data-id="${CSS.escape(n)}"]`).getBoundingClientRect(),e=gqEnergi(n);meny([...(e?.naa>0?[['zap',gqBrukt(e),()=>gqLagreE(n,0)]]:[]),['calendar-days','Add event',()=>gqEvent('|'+n)],['ticket','Add battle pass',()=>GQDO.gqnypass(n)],...(gqKortet(n)?[]:[['calendar','Add monthly card',()=>GQDO.gqkjop(n)]]),['coins','Add purchase',()=>pzKjopI(n)],.../* Har spillet en liste, ligger dette nederst i den. */(gqValg(n).uk!==null&&!gqUkeTing(n).length?[['check','Add weekly task',()=>gqUkApne(n,true)]]:[]),['clock','When it resets',()=>gqTider(n)]],k.right-190,k.bottom+6)};
/* ---------- Ruten med energien ---------- */
// Reserven står til du lagrer, så ruten er like høy. Trykker du på tallet, Update eller Add, skriver du rett i ringen. gqiN er spillet du skriver i, og gqiV det som står i feltet. Alt tegnes fra de to, så en ny tegning midt i tar ikke bort noe.
let gqiN='',gqiV='';
function gqEnergiH(n,x=gqX(n),I=gqValg(n,x)){
  const e=gqEnergi(n,x,I),fy=e?null:gqFylt(n,x,I),id=esc(n),tomR=i=>`<div class="gqr gqr0"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/></svg>${ic(i)}</div>`,ut=h=>`<div class="gqe" data-gqe="${id}">${h}</div>`;
  // Energien har alltid ringen til venstre, teksten i midten og knappen til høyre. Uten tall er ringen tom.
  if(!e)return ut(fy?`${tomR('clock')}<div><b>${fy.T}</b><span class="m">${esc(fy.s)}</span></div>`:`${tomR('zap')}<div><b>Energy</b></div><div class="gqup"><button class="bt" data-do="gqtider" data-id="${id}">Add</button></div>`);
  if(gqiN===n){
    const v=gqiV===''?e:gqEnergi(n,{...x,e:{v:+gqiV,t:Date.now()}},I);
    return ut(`${gqRing(v.v===null?{...e,naa:0}:v,'',`<input class="in gqri" id="gqri" inputmode="numeric" autocomplete="off" required maxlength="6" aria-label="${esc(e.navn)} you have now" value="${esc(gqiV)}">`)}<div>${v.v===null?`<b>${esc(e.navn)}</b>`:`<b>${gqFullT(v)}</b><span class="m">${esc(e.navn)}</span>${e.res?`<span class="m">${nf(e.res)} in reserve</span>`:''}`}</div><div class="gqup"><button class="bt bk" data-do="gqrlagre">Save</button><span class="gqk1">or Enter</span></div>`);
  }
  if(e.v===null)return ut(`${tomR('zap')}<div><b>${esc(e.navn)}</b></div><div class="gqup"><button class="bt" data-do="gqring" data-id="${id}">Add</button></div>`);
  return ut(`${gqRing(e,'',`<button class="gqrb" data-do="gqring" data-id="${id}" aria-label="Change ${esc(e.navn)}, ${nf(e.naa)} of ${nf(e.tak)}"><b>${nf(e.naa)}</b></button>`)}<div><b ${e.naa>=e.tak||e.gammel?'':`tabindex="0" data-tip="In ${e.ca?'about ':''}${gqOm(e.full-Date.now())}"`}>${gqFullT(e)}</b><span class="m">${esc(e.navn)}</span>${e.res?`<span class="m">${nf(e.res)} in reserve</span>`:''}</div><div class="gqup"><button class="bt" data-do="${e.tvil?'gqsjekk':'gqring'}" data-id="${id}">${e.tvil?'Check':'Update'}</button>${gqKilde(e,n)}</div>`);
}
const gqiRute=n=>document.querySelector(`[data-gqe="${CSS.escape(n)}"]`),gqiNy=n=>{const t=document.createElement('template');t.innerHTML=gqEnergiH(n);for(const e of t.content.querySelectorAll('[data-tip]'))e.setAttribute('aria-label',e.dataset.tip);return t.content.firstChild};
// Bare ruten byttes, så et trykk et annet sted på siden treffer det du trykket på.
function gqiBytt(n){gqiRute(n)?.replaceWith(gqiNy(n))}
const gqiFokus=n=>gqiRute(n)?.querySelector('[data-do=gqring]')?.focus({preventScroll:true});
function gqiApne(n){
  const e=gqEnergi(n);if(!e||!gqiRute(n))return;gqiAv();gqiN=n;gqiV=e.v===null?'':String(e.naa);gqiBytt(n);$('gqri').focus({preventScroll:true});$('gqri').select();
}
function gqiAv(fokus){const n=gqiN;if(!n)return;gqiN='';gqiBytt(n);if(fokus)gqiFokus(n)}
function gqiLagre(){
  const n=gqiN,f=$('gqri');if(!n||!f?.reportValidity())return;gqiN='';if(gqLagreE(n,+gqiV))gqiFokus(n);else gqiN=n;
}
// Mens du skriver, følger ringen og «Full …» med. Feltet selv røres ikke.
addEventListener('input',e=>{
  const f=e.target;if(f.id!=='gqri'||!gqiN)return;const t=f.value.trim();if(!/^\d{0,4}$/.test(t))f.value=gqiV;else{gqiV=t;if(f.value!==t)f.value=t}
  const A=gqiRute(gqiN),B=gqiNy(gqiN),r=A.querySelector('.gqr'),q=B.querySelector('.gqr');r.className=q.className;r.querySelector('svg').replaceWith(q.querySelector('svg'));A.children[1].replaceWith(B.children[1]);
});
addEventListener('keydown',e=>{
  // Holdes Enter inne, skal ikke feltet åpnes igjen av det samme trykket.
  if(e.key==='Enter'&&e.repeat&&e.target.closest?.('.gqe'))return e.preventDefault();
  if(!gqiN||e.isComposing||$('smeny')||!e.target.closest?.('.gqe'))return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();gqiAv(true)}else if(e.key==='Enter'&&e.target.id==='gqri'){e.preventDefault();gqiLagre()}
},true);
// Et trykk eller et steg med Tab utenfor ringen og Save lar det gamle stå. Går du ut av MAYA og tilbake, står det du skrev.
for(const t of['pointerdown','focusin'])addEventListener(t,e=>{if(gqiN&&!gqiRute(gqiN)?.contains(e.target.closest?.('.gqr,.gqup')))gqiAv()},true);
addEventListener('mousedown',e=>{if(gqiN&&e.target.id!=='gqri'&&e.target.closest?.('.gqe'))e.preventDefault()});
// Alt du kan legge til, bak Add øverst. Event og månedskort hører til et gacha-spill. Har du ingen, velger du først, og går rett videre.
function gqLegg(){
  const k=document.querySelector('[data-do=gqlegg]').getBoundingClientRect(),medSpill=f=>()=>gqSpill().length?f():gqVelg(()=>gqSpill().length&&f());
  meny([['ticket','Battle pass',()=>passSkjema()],['calendar','Monthly card',medSpill(gqKortSkjema)],['calendar-days','Event',medSpill(()=>gqEvent('|'))],['coins','Purchase',()=>pzSkjema()]],k.right-190,k.bottom+6);
  $('smeny').style.left=Math.max(8,k.right-$('smeny').offsetWidth)+'px';
}
const gqSpillFelt=(N,n)=>`<label>Game<select class="in" id="gqs">${N.map(g=>`<option value="${esc(g)}" ${g===n?'selected':''}>${esc(vis(g))}</option>`).join('')}</select></label>`;
// Spillet først, så det samme vinduet som Add på kortet åpner. Har du bare ett spill, er det valgt.
function gqKortSkjema(){
  const N=gqOrden();if(N.length<2)return N[0]&&pzKjopI(N[0]);
  skjema('Add monthly card',gqSpillFelt(N,N.find(n=>!gqKortet(n))),'Next',()=>pzKjopI($('gqs').value));$('gqs').focus();
}
function gqKort(n,M=gqSum(key(Date.now()).slice(0,7)),bred=false){
  const ps=gqPause(n),x=gqX(n),I=gqValg(n,x),UL=gqUkeL(n,x,I),F=gqFerdig(n,x,I,UL),p=gqPass(n),k=gqKortet(n),y=medNavn(n),idag=iDag('a:'+n),l=gqLestI(n)||{},lp=l.pass,ld=l.daglig?.tak>0&&gqDag(I.nt,l.daglig.kl)===gqDag(I.nt)?l.daglig:null,m=M(n);VIST.set(y.id,y);
  const igjen=u=>u?`${fl(u,'day')} left`:'Ends today';
  const P=p.map(p=>{const t=passTall(p),u=until(p.slutt),ny=lp&&lp.sikker&&p===gqPass(n)[0]&&lp.v>t.naa&&lp.v<=p.max&&lp.kl>p.L.at(-1)[0],sen=gqPassSen(p,t);
    return gqLinje(gqPassNavn(p),ny?'':sen?`<span tabindex="0" data-tip="${esc(t.tekst)}">${igjen(u)}</span>`:igjen(u),`${nf(t.naa)} of ${nf(p.max)}`,{strek:t.naa/p.max*100,c:sen&&!ny?'us':'',knapp:ny?`<button class="bt" data-do="gqniva" data-id="${p.id}|${lp.v}">Use level ${nf(lp.v)}</button>`:''})+(pvalgt===p.id?`<li class="gqpd">${passDetalj(p,t,true)}</li>`:'')}),/* To pass i samme spill: det som slutter først, vises, og det andre ligger med hendelsene. */pass=P[0]||(lp&&lp.sikker&&lp.max>0&&gqLestSlutt(lp)>=Date.now()?gqLinje(`<button class="gql" data-do="gqnypass" data-id="${esc(n)}">Battle pass</button>`,lp.igjenMin>0?igjen(Math.max(0,until(gqPassDag(lp)))):`Read ${gqNaar(lp.kl)}`,`${nf(lp.v)} of ${nf(lp.max)}`,{strek:lp.v/lp.max*100}):gqPassFerdig(n)||gqTom('Battle pass','gqnypass',n));
  // Dagene som er lest fra spillet, gjelder foran dem som er regnet ut fra kjøpet, om de er lest etter det.
  const lk=l.kort&&(!k||key(l.kort.kl)>k.x.d||k.x.k==='opptak'&&key(l.kort.kl)===k.x.d)?key(+from(gqStart(I.nt,l.kort.kl))+l.kort.v*GQDAG+GQDAG/2):'',ks=lk&&until(lk)>=0?lk:k?.slutt,u=ks&&until(ks),snart=k&&u<=3,kr=u?`${fl(u,'day')} left`:'Last day',/* Knappen tar plassen til den lille linjen og streken. */kort=ks?gqLinje(`<span tabindex="0" data-tip="${esc(k?.x.p||'Monthly card')}">${esc(k?.x.p||'Monthly card')}</span>`,snart?'':`Runs out ${fmt(from(ks),SH)}`,kr,{strek:(u+1)/30*100,knapp:snart?`<button class="bt" data-do="pzigjen" data-id="${k.x.id}">Bought again</button>`:''}):gqTom('Monthly card','gqkjop',n);
  // Stjernene i utfordringene samles i én rad, så lenge runden de ble lest i, kan vare.
  const R=[['hall','Forgotten Hall'],['fiksjon','Pure Fiction'],['skygge','Apocalyptic Shadow']].filter(([k])=>l[k]?.tak>0&&gqRundeL(n,k,l[k])>=Date.now()),stj=R.length?gqLinje(`<span tabindex="0" data-tip="${R.map(([k,t])=>`${t}: ${nf(l[k].v)} of ${nf(l[k].tak)}`).join(', ')}">${R.length>1?'Stars':R[0][1]}</span>`,R.length>1?`From ${R.length} challenges`:'Stars',`${nf(add(R.map(([k])=>l[k].v)))} of ${nf(add(R.map(([k])=>l[k].tak)))}`,{x:'lav'}):'';
  const E=[...gqEvs(x).map(v=>()=>gqLinje(`<button class="gql" data-do="gqev" data-id="${v[0]}|${esc(n)}" data-tip="${esc(v[1])}">${esc(v[1])}</button>`,`Ends ${fmt(from(v[2]),SH)}`,until(v[2])?`${fl(until(v[2]),'day')} left`:'Last day',{x:'lav'})),...(stj?[()=>stj]:[]),...P.slice(1).map(t=>()=>t)],åpne=gqFlere===n;
  const rest=E.slice(1),flere=rest.length?`<button class="gqfl" data-do="gqflere" data-id="${esc(n)}" aria-expanded="${åpne}" aria-label="${åpne?'Show fewer':`${nf(rest.length)} more`} in ${esc(vis(n))}">${åpne?'':`+${nf(rest.length)}`}${ic('chevron-down')}</button>`:'',hend=E.length?E[0]().replace('</li>',flere+'</li>'):gqTom('Event','gqnyev',n,'lav');
  return`<article class="gqk ${bred?'bred':''}${ps?' gqps':''}" style="--t:${spillTone(y)}"><header>${spillPynt(y)}<div>${spillIko(y)}<div><h2 class="el">${tilSpill(sideFor(y),esc(visX(y)))}</h2><span>${playing()?.n===n?'Playing now':ps?'On a break':idag>=1?`Played ${dur(idag)} today`:'Not played today'}</span></div></div>${ps?'':`<button class="gqmn gqpk" data-do="gqpause" data-id="1|${esc(n)}" aria-label="Take a break from ${esc(vis(n))}" data-tip="Out of Daily run and Next until you take it back" data-eget>${ic('pause')}Break</button>`}<button class="gqmn" data-do="gqmeny" data-id="${esc(n)}" aria-haspopup="menu" aria-label="More for ${esc(vis(n))}">${ic('ellipsis')}</button></header>
  <div class="gqm">${ps?`<div class="gqe"><div class="gqr gqr0"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/></svg>${ic('pause')}</div><div><b>On a break</b><span class="m">${gqPauseT(n)}</span></div><div class="gqup"><button class="bt bk" data-do="gqpause" data-id="0|${esc(n)}" aria-label="Take ${esc(vis(n))} back">Back</button></div></div>`:gqEnergiH(n,x,I)}<div class="gqd"${ps?' inert':''} data-gqd="${esc(n)}">${gqHake(n,'d',F.d,[ld?`${nf(ld.v)} of ${nf(ld.tak)}`:'',gqDagT(I)].filter(Boolean).join(', ').replace(', U',', u'),false,x.d!==gqDag(I.nt))}${I.uk===null?'':UL.length?gqUkeH(n,F.u,UL):gqHake(n,'u',F.u,gqUkeT(I),false,x.u!==gqUke(I.nt,I.uk))}</div></div>
  <ul class="gqi"${ps?' inert':''}>${pass}${kort}${hend}${gqLinje(fmt(Date.now(),{month:'long'}),`${m.t>=1?dur(m.t):'0 min'} played`,pzKr(m.b),{x:'lav'})}${åpne?rest.map(f=>f()).join(''):''}</ul></article>`;
}
/* ---------- Raden, for alle spillene som ikke får plass øverst ---------- */
function gqRadH(n,M){
  const x=gqX(n),I=gqValg(n,x),e=gqEnergi(n,x,I),UL=gqUkeL(n,x,I),F=gqFerdig(n,x,I,UL),fy=e?null:gqFylt(n,x,I),p=gqPass(n)[0],t=p&&passTall(p),b=M(n).b,å=gqApen===n;
  return`<li><div class="gqR"><button class="gqn" data-do="gqapne" data-id="${esc(n)}" aria-expanded="${å}">${ico(n)}<b class="el">${esc(vis(n))}</b></button>${gqPause(n)?`<div class="gqre"><button class="bt" data-do="gqpause" data-id="0|${esc(n)}" aria-label="Take ${esc(vis(n))} back">Back</button><span>On a break</span></div>`:e&&e.v!==null?`<button class="gqre" data-do="${e.tvil?'gqsjekk':'gqsett'}" data-id="${esc(n)}" aria-label="${e.tvil?'Check':'Update'} ${esc(e.navn)} in ${esc(vis(n))}, ${nf(e.naa)} of ${nf(e.tak)}, ${gqFullT(e)}">${gqRing(e,'liten')}<span class="${gqSnart(e)?'us':''}">${gqFullT(e)}</span></button>`:`<div class="gqre">${fy?`<span class="el">${fy.T}</span>`:''}</div>`}${gqHake(n,'d',F.d,gqDagT(I),true)}${I.uk===null?'<span></span>':gqHake(n,'u',F.u,UL.length?gqUkeDel(UL):gqUkeT(I),true,false,UL)}<span class="gqp ${t&&gqPassSen(p,t)?'us':''}">${p?`Level ${nf(t.naa)}, ${until(p.slutt)?fl(until(p.slutt),'day')+' left':'ends today'}`:''}</span><span class="gqb">${b?pzKr(b):''}</span><button class="gqv" data-do="gqapne" data-id="${esc(n)}" tabindex="-1" aria-hidden="true">${ic('chevron-down')}</button></div>${å?gqKort(n,M,true):''}</li>`;
}
/* ---------- Siden ---------- */
function gachaside(){
  if(gqUkN||gqbN)queueMicrotask(gqEtter);
  const N=gqOrden(),inn='<a class="bt" href="#innstillinger" data-del="Gacha games">'+ic('settings')+'Choose games</a>',legg=`<button class="bt" data-do="gqlegg" aria-haspopup="menu">${ic('plus')}Add${ic('chevron-down')}</button>`;
  if(!N.length)return['Gacha','',legg,`<section>${tomSide('star','No gacha games yet','Play one MAYA knows, like Genshin Impact, or choose your own.','<button class="bt bk" data-do="gqvelg">Choose games</button>')}</section>${passDel1()}`];
  const nå=Date.now(),få=N.length<4,A=få?N:N.filter(n=>nå-gqSist(n)<14*GQDAG||gqPass(n).length),S=få?[]:N.filter(n=>!A.includes(n)),K=få?N:A.slice(0,3),R=A.filter(n=>!K.includes(n)),M=gqSum(key(nå).slice(0,7));
  const liste=L=>`<ul class="gqL">${L.map(n=>gqRadH(n,M)).join('')}</ul>`;
  return['Gacha','',inn+legg,drnDel()+(K.length?`<section class="gqs3"><div class="gq" style="--k:${K.length}">${K.map(n=>gqKort(n,M)).join('')}</div></section>`:'')+gtrDel()+(R.length?`<section>${hdr('Other games','')}${liste(R)}</section>`:'')+
    (S.length?`<section class="gqS"><button data-do="gqliten" aria-expanded="${gqLiten}"><b>Not played lately</b><span class="m">${fl(S.length,'game')}</span>${ic('chevron-down')}</button>${gqLiten?liste(S):''}</section>`:'')+
    passDel1(N)];
}
/* ---------- Endringer ---------- */
// Alle endringer går her, så alt kan angres på samme måte.
function gqEndre(n,f,t,så){
  if(venterPåFil())return false;const før=store.gacha&&structuredClone(store.gacha);store.gacha=structuredClone(gqL());let x=store.gacha.find(x=>likt(x.n)===likt(n));if(!x)store.gacha.push(x={n});f(x);undone=tilFør({gacha:før},så);if($('dlg').open)$('dlg').close();if(loaded)save();draw();if(t)say(t,true);return true;
}
function gqHak(n,k){
  const x=gqX(n),I=gqValg(n,x),L=k==='u'?gqUkeL(n,x,I):[],F=gqFerdig(n,x,I),på=!F[k],a=gqAuto(n,x,I,k);if(F[k]===null)return;
  // Beskjeden om dailies følger med haken, også når du angrer, i stedet for å vente på neste minutt.
  const kort=()=>{if(k==='d'&&own&&!demo&&loaded&&!itSpill()){itDaglig();if(itKort.length)itTegn()}};
  gqEndre(n,x=>{const nå=k==='d'?gqDag(I.nt):gqUke(I.nt,I.uk);laHak(x,k,nå,på);if(på)x[k]=nå;else{delete x[k];if(a)x.nei=[...(x.nei||[]),a.nokkel].slice(-60)}/* Hele uken på én gang: alt på listen får dagen i dag, og det som var gjort, beholder sin. */if(k==='u'){delete x.ul;if(på&&L.length)x.ul={w:nå,d:Object.fromEntries(L.map(r=>[r.id,r.dag||(r.auto?'':key(Date.now()))]))}}},`${k==='d'?'Dailies':'Weeklies'} in ${vis(n)} ${på?'are done':'are not done'}.`,kort);kort();
}
const gqBrukt=e=>e.navn==='AFK rewards'?'Collected now':'Used it all',gqLagreE=(n,v)=>gqEndre(n,x=>{x.e={v,t:Date.now()};laEnergi(x,v,x.e.t)},`${gqEnergi(n).navn} is ${nf(v)}.`);
// Vinduet brukes fra radene, der ringen er for liten til å skrive i.
function gqSett(n){
  const e=gqEnergi(n);if(!e)return;
  skjema(`${esc(e.navn)} in ${esc(vis(n))}`,`<label>How much you have now<input class="in" id="gqi" type="number" inputmode="numeric" min="0" max="9999" step="1" required value="${e.v===null?'':e.naa}"></label><button type="button" class="bt" id="gqtom">${gqBrukt(e)}</button>`,'Save',()=>gqLagreE(n,+$('gqi').value));
  $('gqtom').onclick=()=>{$('gqi').value=0;$('dlg').querySelector('form').requestSubmit()};$('gqi').select();
}
// En usikker lesing: du sier hva som sto i bildet, eller at tallet ikke var der. Leseren lærer av svaret.
function gqSjekk(n){
  const l=gqLestI(n)?.energi;if(!l||l.sikker)return gqSett(n);const rett=async v=>{try{await desk.fs.writeFile('lestrett:',JSON.stringify({id:l.id,felt:'energi',t:l.t,v}));$('dlg').close();await gqLes();draw();say(v===null?'That number is not used.':'Thanks. The number is corrected.')}catch(e){$('dlg').close();gqLes();say('Couldn’t correct it: '+grunn(e))}};
  skjema(`${esc(vis(n))}, ${gqNaar(l.kl)}`,`<label>What did it say in your recording?<input class="in" id="gqi" type="number" inputmode="numeric" min="0" max="2400" step="1" required value="${l.v}"></label><button type="button" class="bt" id="gqikke">It wasn’t there</button>`,'Save',()=>rett(+$('gqi').value));$('gqikke').onclick=()=>rett(null);$('gqi').select();
}
function gqEvent(id){
  const[i,...R]=id.split('|'),n=R.join('|'),N=gqOrden(),x=i&&gqX(n).ev?.find(e=>e[0]===i);if(i&&!x)return;
  skjema(x?'Edit event':'Add event',`${x?'':gqSpillFelt(N,n)}<label>Name<input class="in" id="gqi" maxlength="60" required value="${esc(x?.[1]||'')}"></label><label>Last day<input class="in" id="gqd" type="date" min="${key(Date.now())}" required value="${x?.[2]||''}"></label>${x?'<button type="button" class="bt red pfj" id="gqx">Delete event</button>':''}`,x?'Save':'Add',()=>{
    const t=$('gqi').value.trim(),d=$('gqd').value,g=x?n:$('gqs').value;if(!t||!pzErDag(d))return;gqEndre(g,y=>{const e=[x?.[0]||uid(),t,d];y.ev=x?y.ev.map(v=>v[0]===i?e:v):[...(y.ev||[]),e]},`${t} is ${x?'changed':'added'}.`)});
  if(x)$('gqx').onclick=()=>gqEndre(n,y=>{y.ev=y.ev.filter(v=>v[0]!==i);if(!y.ev.length)delete y.ev},`${x[1]} is deleted.`);
}
// Alle spillene du har, og de du har valgt før. De MAYA kjenner som gacha, står først.
function gqVelg(så){
  const har=new Set(gqSpill().map(likt)),M=new Map;for(const n of[...gqL().map(x=>x.n),...Object.keys(store.apps).filter(n=>catOf(n)==='Spill'),...bibliotek().filter(x=>x.s==='ok').map(x=>x.m||x.n)])if(!M.has(likt(n)))M.set(likt(n),n);
  const N=[...M.values()].sort((a,b)=>(har.has(likt(b))-har.has(likt(a)))||erGacha(b)-erGacha(a)||vis(a).localeCompare(vis(b)));
  skjema('Choose games',`${N.length>10?'<label class="sfl sflb">'+ic('search')+'<input class="in" id="gqf" type="search" placeholder="Find a game" aria-label="Find a game"></label>':''}<div class="gqV">${N.map((n,i)=>`<label>${ico(n)}<span class="el">${esc(vis(n))}</span><input type="checkbox" class="sw" data-gq="${i}" ${har.has(likt(n))?'checked':''}></label>`).join('')||empty('Play a game first, and it shows up here.')}</div>`,'Save',()=>{
    const V=[...$('dlg').querySelectorAll('[data-gq]')].map(e=>[N[+e.dataset.gq],e.checked]).filter(([n,på])=>på!==har.has(likt(n)));if(!V.length)return $('dlg').close();if(venterPåFil())return;
    const før=store.gacha&&structuredClone(store.gacha);store.gacha=structuredClone(gqL());for(const[n,på]of V){let x=store.gacha.find(x=>likt(x.n)===likt(n));if(!x)store.gacha.push(x={n});if(på){delete x.av;x.lagt=Date.now()}else x.av=true}undone=tilFør({gacha:før});gqRad=[];$('dlg').close();if(loaded)save();draw();say('Your games on Gacha are changed.',true);så?.()});
  if($('gqf'))$('gqf').oninput=()=>{const q=likt($('gqf').value);for(const l of $('dlg').querySelectorAll('.gqV label'))l.hidden=!likt(l.textContent).includes(q)};
}
// Det som kan være feil i listen vår: når dagen og uken begynner, og hvor fort energien fylles.
// Regnet for neste gang klokken er det, så den blir rett også kvelden før klokken stilles.
const gqLokal=nt=>klok(gqNyDag(nt)),gqUtc=t=>{const[h,m]=t.split(':').map(Number),d=new Date;d.setHours(h,m,0,0);if(d<=Date.now()){d.setDate(d.getDate()+1);d.setHours(h,m,0,0)}return d.getUTCHours()*60+d.getUTCMinutes()};
function gqTider(n){
  const x=gqX(n),I=gqValg(n,x),fire=GSFIRE.some(g=>g===gachaInfo(n)?.[0]),e=I.e,g=gachaInfo(n);
  skjema(esc(vis(n)),`${fire?`<label>Server<select class="in" id="gqs">${GSERVER.map(([v,t])=>`<option value="${v}" ${v===I.nt?'selected':''}>${t}</option>`).join('')}${GSERVER.some(s=>s[0]===I.nt)?'':'<option value="" selected>Another time</option>'}</select></label>`:''}<div class="to2"><label>New day, your time<input class="in" id="gqk" type="time" required value="${gqLokal(I.nt)}"></label><label>New week<select class="in" id="gqu"><option value="">Don’t show weeklies</option>${['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].map((t,i)=>`<option value="${i}" ${I.uk===i?'selected':''}>${t}</option>`).join('')}</select></label></div>
    <label>What fills up over time, optional<input class="in" id="gqi" maxlength="40" placeholder="For example Stamina" value="${esc(e?.navn||'')}"></label><div class="to2"><label>Full at<input class="in" id="gqt" type="number" min="1" max="9999" step="1" value="${e?.tak||''}"></label><label>Minutes for one<input class="in" id="gqm" type="number" min="0.1" max="1440" step="any" value="${e?.min||''}"></label></div><p class="fm" id="gqf1" role="alert" hidden></p>`,'Save',()=>{
    const navn=$('gqi').value.trim(),tak=+$('gqt').value,min=+$('gqm').value,E=navn?[navn,tak,min]:false;if(E&&!gqErE(E)){$('gqf1').hidden=false;$('gqf1').textContent='Fill in when it is full, and how many minutes one takes.';return}
    const nt=$('gqk').value===gqLokal(I.nt)?I.nt:gqUtc($('gqk').value),uk=$('gqu').value===''?null:+$('gqu').value,c={};const gn=gqNt(g?.[2]);if(gn!==nt)if(gn!==null||I.vet||nt!==I.nt)c.nt=nt;if((g?.[3]??null)!==uk)c.uk=uk;const S=gqValg(n,{}).e;if(JSON.stringify(E||null)!==JSON.stringify(S&&[S.navn,S.tak,S.min]))c.e=E;
    gqEndre(n,x=>{if(Object.keys(c).length)x.c=c;else delete x.c},`${vis(n)} is changed.`)});
  if($('gqs'))$('gqs').onchange=()=>{if($('gqs').value)$('gqk').value=gqLokal(+$('gqs').value)};
}
// Siden «Gacha games» i Settings, under Games.
function gqRader(row){
  return[row('Games on the page','Games MAYA knows show up when you play them','<button class="bt" data-do="gqvelg">Choose games</button>'),...gqSpill().sort((a,b)=>vis(a).localeCompare(vis(b))).map(n=>{const I=gqValg(n),s=GSFIRE.includes(gachaInfo(n)?.[0])&&GSERVER.find(s=>s[0]===I.nt)?.[1];return row(esc(vis(n)),[s,I.vet?`New day at ${gqLokal(I.nt)}`:'',I.e?`${esc(I.e.navn)} is full at ${nf(I.e.tak)}`:''].filter(Boolean).join('. '),`<button class="bt" data-do="gqtider" data-id="${esc(n)}" aria-label="Edit ${esc(vis(n))}">Edit</button>`)})];
}
// En rad som foldes ut eller inn: høyden glir fra det den var til det den er, så radene under følger med i stedet for å hoppe. Foldes den inn, blir det som forsvinner (rest), stående til raden er lukket.
function gqFold(sel,nk,gjor,rest){
  const F=glRolig()?null:new Map(glAlle(sel).map(e=>[nk(e),[e.offsetHeight,e]]));gjor();if(!F)return;
  for(const[e,h]of glAlle(sel).map(e=>[e,e.offsetHeight])){
    const[f,g]=F.get(nk(e))||[];if(!f||Math.abs(f-h)<1)continue;const B=f>h?rest(g):[],clipPath='inset(0 -12px)';for(const b of B){b.inert=true;b.setAttribute('aria-hidden','true');e.append(b)}
    // Høyden holdes til radene er borte. Ellers er raden høy igjen i ett bilde på slutten, og alt under rykker til.
    const A=glSpill(e,[{height:f+'px',clipPath},{height:h+'px',clipPath}],{duration:280,easing:GLSTOR,fill:'forwards'});A.finished.catch(()=>{}).then(()=>{for(const b of B)b.remove();A.cancel()});
  }
}
const GQDO={gqnyev:n=>gqEvent('|'+n),gqflere:n=>{gqFlere=gqFlere===n?'':n;draw()},gqhak:id=>gqHak(id.slice(2),id[0]),gquke:n=>gqUkApne(n),gqlegg:gqLegg,gqsett:gqSett,gqring:gqiApne,gqrlagre:gqiLagre,gqsjekk:gqSjekk,gqev:gqEvent,gqvelg:()=>gqVelg(),gqtider:gqTider,gqliten:()=>gqFold('.gqS',()=>1,()=>{gqLiten=!gqLiten;draw()},e=>[e.querySelector('.gqL')]),gqapne:n=>gqFold('.gqL>li',e=>e.querySelector('.gqn').dataset.id,()=>{gqApen=gqApen===n?'':n;draw()},e=>[e.querySelector('.gqk')]),
  gqkjop:n=>pzKjopI(n),gqnypass:n=>{const l=gqLestI(n)?.pass;passSkjema(l?.sikker&&l.max>0&&gqLestSlutt(l)>=Date.now()?{n,max:l.max,nivaa:l.v,slutt:l.igjenMin>0?gqPassDag(l):''}:{n})},gqmeny:gqMeny,gqpause:id=>gqPauseSett(id.slice(2),id[0]==='1'),
  gqniva:id=>{const[i,v]=id.split('|'),p=passer().find(p=>p.id===i);if(!p||venterPåFil())return;passSettNiva(p,+v)}};
/* ---------- Eksempler, til siden vises uten appen ---------- */
const gqProve=()=>{const t=Date.now(),h=36e5;return[{n:'Genshin Impact',e:{v:64,t:t-9*h},d:gqDag(180),u:gqUke(180,0),ev:[['v1','Lantern Rite',key(dayAt(-12))]]},{n:'Honkai: Star Rail',e:{v:262,t:t-3*h}},{n:'Zenless Zone Zero',e:{v:90,t:t-2*h},d:gqDag(180)},{n:'Wuthering Waves',e:{v:30,t:t-5*h}},{n:'AFK Journey',e:{v:0,t:t-7*h}}].map(x=>({...x,lagt:t}))};
