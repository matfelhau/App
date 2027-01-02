/* Up next: tre spill i køen og resten i Later, to spill på omgang, køen etter timer, og om alt får plass. Settes inn foran start.js av build.py. */
// I store.koi[spill] ligger også l:1 når det står i Later, par: spillet det går på omgang med, tur: da du ga det turen, s: id-en i Steam når det ikke er på PC-en.
// store.ko har spillene i køen først og så Later. store.kosort='timer' når køen vises etter timer. store.vgb={Steam-id: GB}, 0 når Steam ikke sier det.
const KOPLASS=3,TURMIN=15,KOLATER='later:';
const koErL=n=>!!store.koi?.[likt(n)]?.l,iLater=x=>{const i=iKo(x);return i>=0&&koErL(store.ko[i])};
const koSkjult=()=>{const S=skjulteNavn(),B=S.size&&store.ko?.length?bibliotek():null;return n=>!!B&&navnene(medNavn(n,B)).some(k=>S.has(k))};
const koForan=(q,skjult=koSkjult())=>(store.ko||[]).filter(n=>!koErL(n)&&koQ(n)===q&&!skjult(n)),koRom=(q,skjult)=>koForan(q,skjult).length<KOPLASS;
// Bare oppretting og sletting endrer selve kølisten. Et nyere navn skal stå.
function koHusk(id){
  const st=store,a=st.ko,b=structuredClone(st.koi),c=st.alltid,d=st.koer,U=tilFør({ko:a,koi:b,alltid:c}),i=d?.findIndex(k=>k.id===id)??-1;
  let etter;
  const angre=()=>{
    if(st!==store)return;
    if(id&&i>=0&&!st.koer?.some(k=>k.id===id)){
      const L=st.koer?[...st.koer]:[d[0]];L.splice(i,0,d[i]);st.koer=L
    }else if(id&&i<0&&st.koer){
      const L=st.koer.filter(k=>k.id!==id);st.koer=L.length>1?L:undefined
    }
    if(etter){
      // Flytting og par endrer bare rekkefølge og enkelte felt. La nye spill og valg stå.
      const nå=new Set(st.ko),før=(a||[]).filter(n=>nå.has(n)),gamle=new Set(før);
      let pos=0;
      st.ko=(st.ko||[]).map(n=>gamle.has(n)?før[pos++]:n);
      for(const n of før){
        const k=likt(n),o=koInfoFor(n),fra=b?.[k]||{},til=etter[k]||{};
        for(const felt of new Set([...Object.keys(fra),...Object.keys(til)])){
          if(fra[felt]===til[felt]||til[felt]!==o[felt])continue;
          if(Object.hasOwn(fra,felt))o[felt]=fra[felt];else delete o[felt]
        }
      }
    }else U();
    const køer=new Set(koer().map(k=>k.id));
    for(const o of Object.values(st.koi||{}))if(o.q&&!køer.has(o.q))o.q='';
    koTid()
  };
  angre.etter=()=>{etter=structuredClone(st.koi||{})};
  return angre
}
/* Hvem som er nummer 1 i hver kø, og siden når. Skjulte spill beholder plassen sin, men teller ikke.
   Blir det flere enn tre, går de siste øverst i Later. Det gjelder også køer fra før Later fantes, og gamle kopier. */
function koTid(){
  const skjult=koSkjult(),F=[],L=[],nr={},nå=Date.now();if(!store.ko?.length)return;
  for(const n of store.ko){const o=koInfoFor(n),q=koQ(n),s=skjult(n);o.t||=nå;if(!o.l&&!s&&(nr[q]=(nr[q]||0)+1)>KOPLASS)o.l=1;if(o.l){delete o.f;L.push(n);continue}delete o.l;F.push(n);if(!s&&nr[q]===1)o.f||=nå;else delete o.f}
  const K=[...F,...L];if(K.some((n,i)=>n!==store.ko[i]))store.ko=K;
  // Et par må stå i den samme køen. Er det ene borte, er det andre et vanlig spill.
  for(const n of K){const o=koInfoFor(n);if(!o.par)continue;const m=F.find(m=>likt(m)===o.par&&m!==n),p=m&&koInfoFor(m);if(!p||o.l||p.par!==likt(n)||koQ(m)!==koQ(n)){if(p?.par===likt(n)){delete p.par;delete p.tur}delete o.par;delete o.tur}}
}
// Setter et spill som alt er i køen, foran spillet «foer», eller bakerst. l er Later.
function koSett(n,{q=koQ(n),l=false,foer:f}={}){
  const o=koInfoFor(n);if(l!==!!o.l||q!==koQ(n))delete o.f;o.q=q;if(l)o.l=1;else delete o.l;
  const R=store.ko.filter(m=>m!==n),G=R.filter(m=>koErL(m)===l&&(l||koQ(m)===q)),i=f!==undefined&&R.includes(f)?R.indexOf(f):G.length?R.indexOf(G.at(-1))+1:l?R.length:0;R.splice(i,0,n);store.ko=R;
}
// Gjør noe med køen, lagrer, og sier hva som skjedde. Ble et spill skjøvet ut i Later, sies det også.
function koGjor(f,tekst=''){
  const u=koHusk(),F=new Set((store.ko||[]).filter(n=>!koErL(n))),flyttet=f();koLagre();u.etter();const ut=(store.ko||[]).find(n=>n!==flyttet&&F.has(n)&&koErL(n)),t=[tekst,ut?`${medNavn(ut).n} moved to Later.`:''].filter(Boolean).join(' ');
  // Sortering uten egen beskjed må ikke gi den forrige Angre-knappen en ny handling.
  if(t){undone=u;say(t,true)}
  else if(!$('msg').hidden&&!$('undo').hidden){undone=null;say('')}
}
// Er køen full, tar spillet den siste plassen, og det som sto der, går til Later.
const koOpp=(n,q=koQ(n))=>koGjor(()=>{koSett(n,{q,...(koRom(q)?{}:{foer:koForan(q).at(-1)})});return n},`${medNavn(n).n} is in ${koer().length>1?koer().find(k=>k.id===q)?.n:'your queue'} now.`),koNed=n=>koGjor(()=>{koSett(n,{l:true,foer:store.ko.find(koErL)});return n},`${medNavn(n).n} is in Later.`);

/* To spill på omgang. Turen går videre når det ene er spilt i 15 minutter til sammen samme dag. */
const turDag=x=>x.m?Object.keys(store.days).filter(k=>(store.days[k].a[x.m]||0)>=TURMIN).reduce((a,b)=>b>a?b:a,''):'';
const spiltEtter=(x,t)=>add(gameSess().filter(s=>s.n===x.m&&s.e>t).map(s=>s.s>=t?s.m:s.m*(s.e-t)/Math.max(1,s.e-s.s)));
// Gir spillet som har turen, og det som ble spilt sist (eller null). a står foran b i den egne rekkefølgen.
function omgang(a,b){
  const o=x=>store.koi?.[likt(x.kn)]?.tur||0,v=o(a)>o(b)?a:b;if(o(v)&&spiltEtter(v,o(v))<TURMIN)return[v,null];
  const da=turDag(a),db=turDag(b);if(!da&&!db)return[a,null];const sist=da===db?a.sist>=b.sist?a:b:da>db?a:b;return[sist===a?b:a,sist];
}
const parAv=(x,R)=>{const p=store.koi?.[likt(x.kn)]?.par;return p?R.find(y=>likt(y.kn)===p):undefined};
// Rekkefølgen som vises. Av de to på omgang står den som har turen, på den fremste av plassene deres.
function koVisning(R){
  if(store.kosort==='timer')return R.map((x,i)=>({x,i,m:ukeTid(x)})).sort((a,b)=>b.m-a.m||a.i-b.i).map(o=>o.x);
  const V=[...R],a=R.find(x=>parAv(x,R)),b=a&&parAv(a,R);if(b&&omgang(a,b)[0]===b){const i=V.indexOf(a),j=V.indexOf(b);V[i]=b;V[j]=a}return V;
}
const ukeTid=x=>x.m?span((new Date().getDay()+6)%7,0,'a:'+x.m):0;
function parSett(a,b){koGjor(()=>{for(const n of store.ko){const o=koInfoFor(n);if(koQ(n)===koQ(a)&&o.par){delete o.par;delete o.tur}}koInfoFor(a).par=likt(b);koInfoFor(b).par=likt(a)},`${medNavn(a).n} and ${medNavn(b).n} take turns now.`)}
const parSlutt=n=>koGjor(()=>{const o=koInfoFor(n);delete o.par;delete o.tur},'They no longer take turns.');
function parBytt(n){const R=koForan(koQ(n)).map(m=>({...medNavn(m),kn:m})),a=R.find(x=>x.kn===n),b=a&&parAv(a,R);if(!b)return;const[f,g]=R.indexOf(a)<R.indexOf(b)?[a,b]:[b,a],nå=omgang(f,g)[0],ny=nå===a?b:a;koGjor(()=>{delete koInfoFor(nå.kn).tur;koInfoFor(ny.kn).tur=Date.now()},`It is ${ny.n}’s turn.`)}

/* Det spillene i køen tar på disken. Størrelsen er den utgiveren skriver på Steam, så den er alltid «about». */
const vareGb=x=>x.gb>0?x.gb:store.vgb?.[steamId(x)]||0;
function steamDisk(){const T={};for(const e of BIB)if(e.b==='Steam'&&e.s!=='borte'&&/^[a-z]:/i.test(e.d)){const d=e.d.slice(0,2).toUpperCase();T[d]=(T[d]||0)+1}return Object.keys(T).sort((a,b)=>T[b]-T[a])[0]||''}
const vareDisk=x=>/^[a-z]:/i.test(x.v?.d||'')?x.v.d.slice(0,2).toUpperCase():steamDisk(),ledigPaa=d=>info?.disks?.find(r=>String(r[0]).slice(0,2).toUpperCase()===d)?.[1];
const manglerPlass=x=>{const g=vareGb(x),d=vareDisk(x),l=ledigPaa(d);return g&&l!==undefined&&g>l?`Needs ${nf(Math.ceil(g-l))} GB more on ${d}`:''};
function koPlass(K){
  const T={};for(const x of K)if(x.s!=='ok'&&steamId(x)&&vareGb(x)){const d=vareDisk(x);T[d]=(T[d]||0)+vareGb(x)}const D=Object.keys(T).filter(d=>ledigPaa(d)!==undefined);if(!D.length)return'';
  const over=D.filter(d=>T[d]>ledigPaa(d));return over.length?over.map(d=>`${nf(Math.ceil(T[d]-ledigPaa(d)))} GB too much for ${d}`).join(', '):`Everything fits on ${ogListe(D)}`;
}
// Spør Steam om størrelsen på det som ikke er installert, ett spill om gangen, og bare én gang per spill.
let vareGaar=false;
async function hentVare(K){
  if(vareGaar||!own||!loaded||demo||playing())return;const I=[...new Set(K.filter(x=>x.s!=='ok'&&!(x.gb>0)).map(steamId))].filter(i=>i&&!has(store.vgb||{},i)).slice(0,20);if(!I.length)return;vareGaar=true;const st=store;let ny=false,feil=0;
  for(const i of I){try{const r=JSON.parse(await desk.fs.readFile('steamvare:'+i,'utf8'));if(st!==store||!loaded){vareGaar=false;return}store.vgb={...store.vgb,[i]:Number.isFinite(r.gb)&&r.gb>0?r.gb:0};dirty=ny=true;feil=0}catch(e){if(/BUSY/.test(e.message)||++feil>2)break}}
  setTimeout(()=>{vareGaar=false},ny?0:6e5);if(ny)soft();
}
// Knappen på spillet: Play, eller Install med størrelsen. Holder Steam på med det, står det «Installing».
function koStart(x,blaa){
  if(x.s==='venter')return'<span class="m nst">Installing</span>';const g=x.s!=='ok'&&vareGb(x),h=spillKnapp(x,false).replace('bt spb ',`bt spb ${blaa?'ba':''} `);return g?h.replace('Install</button>',`Install, about ${gbTekst(g).replace('Under','under')}</button>`):h;
}

/* Later: alt som ikke er blant de tre. Én liste for alle køene. */
function laterFelt(L,skjult){
  const full=koer().some(k=>!koRom(k.id,skjult)),G=gaaListe().length,N=G?0:gaaListe(true).length;if(!L.length&&!full&&!G&&!N)return'';
  const rad=x=>{const L2=lengdeFor(x),q=koer().length>1?koer().find(k=>k.id===x.q)?.n:'';return`<div class="kq" draggable="true" data-ko="${x.ki}" data-spill="${esc(x.id)}"><button class="kqg" data-flytt="${x.ki}" data-do="ingenting" data-id="${x.ki}" title="Drag to move" aria-label="${esc(visX(x))}, in Later. Move it with the arrow keys">${ic('grip-vertical')}</button>${spillPynt(x)}<div><b class="el" title="${esc(visX(x))}">${tilSpill(sideFor(x),esc(visX(x)))}</b><span class="m el">${[q&&esc(q),manglerPlass(x)||(L2?igjenFor(x)>0?x.min>=1?igjenT(igjenFor(x)):timerT(L2*60):'Past the usual length':x.min>=1?koTilstand(x):'Not started')].filter(Boolean).join(', ')}</span></div><span class="kqk">${koStart(x)}${koRom(x.q,skjult)?`<button class="bt" data-do="koopp" data-id="${esc(x.kn)}" aria-label="Add ${esc(visX(x))} to your queue">Add to queue</button>`:''}</span></div>`};
  return`<section class="kqs">${hdr('Later',L.length?fl(L.length,'game'):'',G?`<button class="bt" data-do="gaastart">${G===1?'Go through 1 game':`Go through ${nf(G)} games`} you have not tried</button>`:N?`<button class="bt" data-do="gaastart">${nf(N)} not for you</button>`:'')}${L.length||full?`<div class="kql">${L.map(rad).join('')}${full?`<button class="kq kqn" data-do="nyko" data-id="${KOLATER}" data-kotom="${KOLATER}"><i>${ic('plus')}</i><span><b>Add a game</b></span></button>`:''}</div>`:''}</section>`;
}
const KQDO={koopp:n=>koOpp(n),koned:n=>koNed(n),parbytt:parBytt};
document.addEventListener('change',e=>{if(e.target.id!=='kosort')return;store.kosort=['timer','linje'].includes(e.target.value)?e.target.value:undefined;save();draw()});
