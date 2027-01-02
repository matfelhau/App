/* Minecraft Java: det du har gjort i verdenene dine. Slå på, velge mapper, lese etter hver økt, fanen på siden for spillet, og tallene under økta. Settes inn foran start.js av build.py. */
// Summene ligger i verdener.json, for de kan leses igjen: {t: sist lest, t0: første gang, mapper: {id: navn}, borte: [navn], v: {id: {n, t: sist lagret av spillet, l: sist lest, tall, g, adv, feil, kopi, f: første dato i advancements, m: når mappen ble laget, bort: da verdenen ble borte}}, les: [øktene som er lest]}. En slettet verden ligger under «id~f».
// Det hver økt ga, kan ikke hentes igjen, så det ligger i data.json: store.mcokt=[[tid, verden, navn, {b, m, d, r, h, f, a, l, t}, [nye advancements], {b, m, l, d, c, x}?]]. Det siste er hva økta ga per type, fra 0.89.0: gravd, drept, laget, drept av, spillets egne tall og ødelagte verktøy, som [[type, antall]] uten «minecraft:». Tiden er da spillet lagret verdenen.
// b er blokker, m er mobs, d er dødsfall, r er centimeter, h er hopp, f er fisk, a er dyr, l er ting du har laget, og t er tiden i spillet, 20 per sekund.
let MC=null,mcPaa=false,mcLaster=false,mcLeser=false,mcVelg=null,mcVerden='',mcGraf='b',mcFeil=false,mcFilKo=Promise.resolve();
const MCFIL=()=>DIR+'/verdener.json',mcObj=o=>o&&typeof o==='object'&&!Array.isArray(o),mcTallene=o=>Object.fromEntries('b m d r h f a l t'.split(' ').map(k=>[k,Math.max(0,+o?.[k]||0)]));
const mcPar=(L,n)=>(Array.isArray(L)?L:[]).filter(q=>Array.isArray(q)&&typeof q[0]==='string'&&Number.isFinite(q[1])).slice(0,n),mcRensV=o=>({n:String(o.n||'A world'),t:+o.t||0,l:+o.l||0,...(mcObj(o.tall)?{tall:mcTallene(o.tall),g:Object.fromEntries(['b','m','r','l','d',...'cxup'].filter(k=>'bmrld'.includes(k)||Array.isArray(o.g?.[k])).map(k=>[k,mcPar(o.g?.[k],400)])),adv:mcPar(o.adv,3000)}:{}),...(o.feil?{feil:String(o.feil)}:{}),...(+o.kopi?{kopi:+o.kopi}:{}),...(+o.f?{f:+o.f}:{}),...(+o.m?{m:+o.m}:{}),...(+o.bort?{bort:+o.bort}:{}),...(+o.kp?{kp:1}:{}),...(mcObj(o.j)?{j:{tall:Object.fromEntries(Object.entries(mcObj(o.j.tall)?o.j.tall:{}).filter(([k,v])=>/^[bmdrhfalt]$/.test(k)&&Number.isFinite(v))),g:Object.fromEntries('bmrldcxup'.split('').filter(k=>Array.isArray(o.j.g?.[k])).map(k=>[k,mcPar(o.j.g[k],400)]))}}:{})});
// j er det som skal legges til en verden i summen for alle: minus det en kopi har felles med verdenen den kom fra (kp), pluss det som gikk tapt da en eldre kopi ble lagt tilbake. Ellers ble det samme talt to ganger, eller summen gikk ned.
const mcPlussG=(a,b,f=1)=>{const M=new Map(a||[]);for(const[n,v]of b||[])M.set(n,(M.get(n)||0)+v*f);return[...M].filter(q=>q[1])},mcJust=w=>w.j&&w.tall?{...w,tall:Object.fromEntries(Object.entries(w.tall).map(([k,v])=>[k,Math.max(0,v+(w.j.tall[k]||0))])),g:Object.fromEntries(Object.entries(w.g).map(([k,L])=>[k,mcPlussG(L,w.j.g[k]).filter(q=>q[1]>0)]))}:w;
function mcLeggJ(w,tall,g,f){const j=w.j||{tall:{},g:{}};w.j={tall:{...j.tall},g:{...j.g}};for(const k in tall)if(tall[k])w.j.tall[k]=(w.j.tall[k]||0)+tall[k]*f;for(const k in g)if(g[k].length)w.j.g[k]=mcPlussG(w.j.g[k],g[k],f)}
// Det a har mer enn b, og det de har felles.
const mcMer=(a,b)=>[Object.fromEntries(Object.entries(a.tall).map(([k,v])=>[k,Math.max(0,v-(b.tall[k]||0))])),Object.fromEntries(Object.entries(a.g).filter(([k])=>b.g[k]).map(([k,L])=>{const M=new Map(b.g[k]);return[k,L.map(([n,v])=>[n,v-(M.get(n)||0)]).filter(q=>q[1]>0)]}))],mcFelles=(a,b)=>[Object.fromEntries(Object.entries(a.tall).map(([k,v])=>[k,Math.min(v,b.tall[k]||0)])),Object.fromEntries(Object.entries(a.g).filter(([k])=>b.g[k]).map(([k,L])=>{const M=new Map(b.g[k]);return[k,L.map(([n,v])=>[n,Math.min(v,M.get(n)||0)]).filter(q=>q[1]>0)]}))];
// Sammenlign det spillet skrev, før fratrekket for en tidligere kopi.
// Ved like mange treff vinner den første verdenen som før.
function mcLike(a,b){
  let n=0;
  for(const k in a.tall)if(a.tall[k]&&a.tall[k]===b.tall[k])n++;
  for(const k in a.g)if(b.g[k]?.length){
    const M=new Map(b.g[k]);
    for(const [navn,v] of a.g[k])if(v&&M.get(navn)===v)n++
  }
  return n
}
function mcKopier(kjente){
  const F=new Map;
  for(const [id,v] of Object.entries(MC.v))if(v.f&&v.tall){
    if(!F.has(v.f))F.set(v.f,[]);
    F.get(v.f).push([id,v])
  }
  for(const L of F.values())if(L.length>1){
    // En kjent kopi kan være kilde, men får aldri plassen til originalen ved mappebytte.
    L.sort((a,b)=>Number(!!a[1].kp)-Number(!!b[1].kp)||kjente.has(b[0])-kjente.has(a[0])||(a[1].m||0)-(b[1].m||0));
    // To nye kopier lest samtidig kan ha fått hver sin fremdrift siden forrige lesing.
    const kilder=L.filter(([id])=>kjente.has(id));
    for(const [,v] of L.slice(1)){
      if(v.kp)continue;
      let kilde=L[0][1],best=-1;
      for(const [,w] of kilder)if(w!==v){const n=mcLike(v,w);if(n>best){best=n;kilde=w}}
      v.kp=1;mcLeggJ(v,...mcFelles(v,kilde),-1)
    }
  }
}
const renskMcokt=L=>(Array.isArray(L)?L:[]).filter(r=>Array.isArray(r)&&Number.isFinite(r[0])&&typeof r[1]==='string'&&mcObj(r[3])).map(r=>[r[0],r[1],String(r[2]||'A world'),Object.fromEntries(Object.entries(r[3]).filter(([k,v])=>/^[bmdrhfalt]$/.test(k)&&v>0)),(Array.isArray(r[4])?r[4]:[]).map(String),...mcTyperRens(r[5])]);
// Det en økt ga per type. Mangler en gruppe fra forrige gang, hoppes den over, ellers ville alt fra før ha havnet på denne økta.
const MCTYPER='bmldcx',mcTyperRens=o=>{const T=mcObj(o)?Object.fromEntries([...MCTYPER].map(k=>[k,mcPar(o[k],80).filter(q=>q[1]>0)]).filter(([,L])=>L.length)):{};return Object.keys(T).length?[T]:[]};
const mcTyper=(ny,før)=>Object.fromEntries([...MCTYPER].filter(k=>Array.isArray(ny?.[k])&&(!før||Array.isArray(før[k]))).map(k=>{const F=new Map(før?.[k]||[]);return[k,ny[k].map(([n,v])=>[n.replace(/^minecraft:/,''),v-(F.get(n)||0)]).filter(([n,v])=>v>0&&!/^time_since_|^(play|total_world)_time$/.test(n)).sort((a,b)=>b[1]-a[1])]}));
const mcSpill=x=>(x?.m||x?.n)==='Minecraft',mcMitt=()=>medNavn('Minecraft');
const mcHer=()=>{if(!own||demo||!loaded||!mcSpill(medNavn(sideNavn)))return false;if(!MC)mcLast();return true};
async function mcLast(){
  if(MC||mcLaster||!own||!loaded)return;
  const leser=mcLaster={};let d={};
  try{
    const på=await desk.fs.readFile('minecraft:paa','utf8')==='1';
    if(mcLaster!==leser)return;mcPaa=på
  }catch{}
  if(mcLaster!==leser)return;
  try{d=await lesEgenFil(MCFIL())}catch(e){
    if(mcLaster!==leser)return;
    console.warn(e);setTimeout(()=>{if(mcLaster===leser){mcLaster=false;mcLast()}},6e4);return
  }
  if(mcLaster!==leser)return;
  MC={t:+d?.t||0,t0:+d?.t0||0,mapper:mcObj(d?.mapper)?d.mapper:{},borte:Array.isArray(d?.borte)?d.borte.map(String):[],les:(Array.isArray(d?.les)?d.les:[]).filter(Number.isFinite),v:Object.fromEntries(Object.entries(mcObj(d?.v)?d.v:{}).filter(([,o])=>mcObj(o)).map(([k,o])=>[k,mcRensV(o)]).filter(([,o])=>o.tall||o.feil))};mcLaster=false;soft();setTimeout(mcIgjen,3e3);
}
// Ble PC-en slått av rett etter spillet, er den siste økta aldri lest. Da leses den neste gang MAYA starter.
function mcIgjen(){const s=store.sess.findLast(s=>s.n==='Minecraft');if(mcPaa&&MC?.t&&s&&s.e>MC.t&&Date.now()-s.e>=3e4&&!etter)mcLes()}
setTimeout(()=>{if(own&&!demo&&loaded&&store.sess.some(s=>s.n==='Minecraft'))mcLast()},2e4);
const mcSkriv=()=>mcFilKo=mcFilKo.then(()=>desk.fs.writeFile(MCFIL()+'.tmp',JSON.stringify(MC),'utf8')).then(()=>desk.fs.rename(MCFIL()+'.tmp',MCFIL())).then(()=>null,e=>{console.warn(e);return e});
// Er Minecraft åpent, eller noe med Java, leses ingenting.
const mcApent=()=>{const x=mcMitt();return cur?.n==='Minecraft'||spillApent(x)};
const mcOkt=t=>store.sess.findLast(s=>s.n==='Minecraft'&&t>=s.s&&t<=s.e+GAP);
// Er verdenen som ligger i mappen nå, den samme som sist? Den første datoen i advancements endrer seg aldri i en verden, og følger med når den flyttes eller kopieres.
// Regelen og prøvene ligger hos Team Research. w er lest nå, g er lagret. Tiden i spillet er 20 per sekund.
const mcFaar=(w,fra)=>w.tall.t*50<=w.t-fra+6e4;
function mcHva(w,g){
  const mindre=w.tall.t<g.tall.t;if(w.f&&g.f){if(w.f===g.f)return mindre?'kopi':'samme';if(w.f<=g.t)return'annen';if(mcFaar(w,w.f))return'ny';return mindre?'annen':'samme'}
  if(w.m&&w.m>g.t&&w.m!==g.m&&mcFaar(w,w.m))return'ny';return mindre?'kopi':'samme';
}
const mcNokkel=(fra,til)=>{MC.v[til]=MC.v[fra];delete MC.v[fra];for(const q of store.mcokt||[])if(q[1]===fra)q[1]=til;for(const M of Object.values(store.merke||{})){const m=M?.mc?.[1];if(mcObj(m)&&has(m,fra)){m[til]=m[fra];delete m[fra];dirty=true}}};
// Tar imot det som ble lest, og finner hva som er nytt siden sist.
function mcInn(r){
  const nå=Date.now(),første=!MC.t0,kjente=new Set(Object.keys(MC.v)),rader=[],ute=new Set((Array.isArray(r?.v)?r.v:[]).map(o=>o?.id));
  for(const o of Array.isArray(r?.v)?r.v:[]){
    if(!mcObj(o)||typeof o.id!=='string')continue;const w=mcRensV({...o,l:nå});let g=MC.v[o.id];
    // Ligger det en annen verden i mappen nå, beholdes den gamle for seg selv. Er mappen flyttet, eller hentet tilbake, kjennes verdenen på datoen.
    let hva=g?.tall&&w.tall?mcHva(w,g):'',kopiAv=false;if(hva==='ny'||hva==='annen'){let k=o.id+'~'+(g.f||g.t);while(MC.v[k])k+='1';g.bort=nå;mcNokkel(o.id,k);g=undefined}
    if(!g&&w.tall&&(w.f||w.m)){const L=Object.entries(MC.v).filter(([,v])=>v.tall&&(w.f&&v.f?v.f===w.f:w.m&&v.m===w.m&&w.tall.t>=v.tall.t)),gml=L.filter(([k])=>!ute.has(k)).sort((a,b)=>(b[1].tall.t<=w.tall.t)-(a[1].tall.t<=w.tall.t)||Math.abs(w.tall.t-a[1].tall.t)-Math.abs(w.tall.t-b[1].tall.t))[0];if(gml){if(kjente.delete(gml[0]))kjente.add(o.id);mcNokkel(gml[0],o.id);g=MC.v[o.id];delete g.bort;hva=w.tall.t<g.tall.t?'kopi':'samme'}else kopiAv=L.length>0}
    if(w.feil||!w.tall){if(g){if(w.feil!=='tom')g.feil=w.feil}else if(w.feil==='gammel'||w.feil==='feil')MC.v[o.id]={n:w.n,t:0,l:nå,feil:w.feil};continue}
    const S=mcOkt(w.t),kjent=new Set((g?.adv||[]).map(a=>a[0])),nye=w.adv.filter(a=>!kjent.has(a[0])).map(a=>a[0]).slice(0,60);
    if(g?.j)w.j=g.j;if(g?.kp)w.kp=1;
    if(!g?.tall){if(S&&!kopiAv&&hva!=='annen'&&!MC.pause&&w.tall.t/1200<=S.m+1&&!(w.f&&w.f<S.s-6e4))rader.push([w.t,o.id,w.n,mcTallene(w.tall),nye,mcTyper(w.g)]);else if(!første)rader.push([w.t,o.id,w.n,{},[]])}
    else if(hva==='kopi'){w.kopi=nå;mcLeggJ(w,...mcMer(g,w),1)}
    // Var lesingen slått av en stund, hører forskjellen til flere økter, og ingen av dem får den.
    else if(MC.pause){if(g.kopi)w.kopi=g.kopi}
    else{const D=Object.fromEntries(Object.entries(w.tall).map(([k,v])=>[k,v-g.tall[k]]).filter(([,v])=>v>0));if(Object.keys(D).length||nye.length)rader.push([w.t,o.id,w.n,D,nye,mcTyper(w.g,g.g)]);if(g.kopi)w.kopi=g.kopi}
    if(w.kopi&&w.kopi!==nå&&rader.some(q=>q[1]===o.id))delete w.kopi;MC.v[o.id]=w;
  }
  mcKopier(kjente);
  const siste=store.sess.findLast(s=>s.n==='Minecraft');if(siste&&siste.e<=nå&&siste.e>(MC.t||0)&&!r.borte?.length&&!Object.keys(MC.v).some(k=>ute.has(k)&&MC.v[k].feil&&MC.v[k].feil!=='gammel'))MC.les=[...(MC.les||[]),siste.s].slice(-2000);
  delete MC.pause;MC.t=nå;MC.t0||=nå;MC.borte=(Array.isArray(r?.borte)?r.borte:[]).map(id=>MC.mapper[id]||'your folder');
  if(rader.length){store.mcokt=[...(store.mcokt||[]),...renskMcokt(rader)].slice(-5e4);save()}mcSkriv();return(r?.v||[]).some(o=>o.feil==='apen');
}
// Gir true når en verden fortsatt var åpen, så det prøves en gang til.
async function mcLes(){
  if(!own||demo||mcLeser||!mcPaa||!MC||playing()||mcApent()||venterPåFil())return true;mcLeser=true;const st=store;mcFeil=false;soft();
  try{const r=JSON.parse(await desk.fs.readFile('minecraft:les','utf8'));if(st!==store||!loaded||!mcPaa)return false;return mcInn(r)}catch(e){console.warn(e);mcFeil=true;return true}finally{mcLeser=false;soft()}
}
// Et halvt minutt etter at spillet er lukket, og en gang til etter fem minutter hvis en verden var åpen.
function mcEtter(e,nå){if(e.n!=='Minecraft'||!own)return;if(!MC)return void mcLast();if(!mcPaa)return;const n=nå-e.lukket;if(!e.mc&&n>=3e4){e.mc=1;mcLes().then(k=>{if(!k)e.mc=2})}else if(e.mc===1&&n>=33e4){e.mc=2;mcLes()}}

/* Tallene som vises */
const mcVerdenene=()=>Object.entries(MC?.v||{}).map(([id,w])=>({id,...w})),mcMed=()=>mcVerdenene().filter(w=>w.tall&&(!mcVerden||w.id===mcVerden)).map(w=>mcVerden?w:mcJust(w)),mcRaderne=()=>(store.mcokt||[]).filter(r=>!mcVerden||r[1]===mcVerden);
const mcKm=cm=>{const m=cm/100;return m<1000?`${nf(m)} m`:`${nf(m/1000,m<1e5?1:0)} km`},mcNavn=k=>{const t=String(k).replace(/^[^:]*:/,'').split('/').at(-1).replace(/[_.-]+/g,' ').trim();return t?t[0].toUpperCase()+t.slice(1):'Unknown'};
const MCVEI={walk:'On foot',sprint:'On foot',crouch:'On foot',aviate:'Elytra',swim:'In water',walk_on_water:'In water',walk_under_water:'In water',fly:'Flying',fall:'Falling',climb:'Climbing'},mcVei=k=>{const s=String(k).replace(/^[^:]*:/,'');return has(MCVEI,s)?MCVEI[s]:mcNavn(s)};
const MCTALL={b:['Blocks mined','pickaxe','bl',v=>nf(v),['block','blocks']],m:['Mobs beaten','swords','gr',v=>nf(v),['mob beaten','mobs beaten']],r:['Travelled','footprints','or',mcKm,['travelled','travelled']],d:['Deaths','skull','li',v=>nf(v),['death','deaths']]};
const mcSlaa=(W,k,navn=mcNavn)=>{const M=new Map;for(const w of W)for(const[n,v]of w.g[k]){const s=navn(n);M.set(s,(M.get(s)||0)+v)}return[...M].sort((a,b)=>b[1]-a[1])};
const mcDag=t=>{const d=sbDag(t);return d[0].toUpperCase()+d.slice(1)};
function mcSiste(){const R=mcRaderne(),s=store.sess.findLast(x=>x.s<=Date.now()&&x.n==='Minecraft'&&R.some(r=>r[0]>=x.s&&r[0]<=x.e+GAP));return s?R.filter(r=>r[0]>=s.s&&r[0]<=s.e+GAP):[]}
const mcListe=(R,n,f=nf,farge='')=>`<div class="mcl"${farge?` style="--pf:var(--${farge})"`:''}>${R.slice(0,n).map(([navn,v])=>`<div><div><span class="el">${esc(navn)}</span><b>${f(v)}</b></div>${bar(v/Math.max(1,...R.map(r=>r[1]))*100)}</div>`).join('')}</div>`;
const mcAlt=(id,n,A)=>A.length>n?`<button class="bt" data-do="mcalle" data-id="${id}">See all</button>`:'';
// De samme advancements kan være tatt i flere verdener. Hver telles én gang, med dagen du fikk den først.
function mcAdv(W){const M=new Map;for(const w of W)for(const[id,t]of w.adv){const g=M.get(id);if(!g||t&&t<g.t)M.set(id,{id,t,w:w.n})}return[...M.values()].sort((a,b)=>b.t-a.t)}
function mcDoed(W){const A=mcSlaa(W,'d'),alt=add(W.map(w=>w.tall.d)),rest=alt-add(A.map(a=>a[1]));return{A,rest:rest>0?rest:0,alt}}
const mcAdvRad=o=>`<div><i class="pri">${ic('trophy')}</i><div><b class="el">${esc(mcNavn(o.id))}</b><span class="m el">${esc(o.w)}</span></div><span class="m">${o.t?mcDag(o.t):'Date unknown'}</span></div>`;
// Økter som ble lest, uten at noen verden hadde endret seg. Har du også Minecraft fra Xbox, vet vi ikke hvilke det er, og da vises ingenting.
function mcServere(){if(!MC?.t0||mcVerden||!/^javaw?$/.test(exe(mcMitt()))||mcMitt().k?.some(k=>k.b==='Xbox')||mcVerdenene().some(w=>w.feil==='apen'))return[];const R=store.mcokt||[];return store.sess.filter(s=>s.n==='Minecraft'&&s.m>=1&&s.s<=Date.now()&&s.s>=MC.t0&&(MC.les||[]).includes(s.s)&&!R.some(r=>r[0]>=s.s&&r[0]<=s.e+GAP))}
function mcKurve(x){
  const R=mcRaderne(),[navn,,,,ord]=MCTALL[mcGraf],vis=mcGraf==='r'?v=>mcKm(v*1e5):v=>nf(v),start=mandag(MC.t0),U=[];for(let u=start;u<=mandag(Date.now());u=pluss(u,7))U.push(u);const D=U.map(u=>add(R.filter(r=>mandag(r[0])===u).map(r=>r[3][mcGraf]||0))/(mcGraf==='r'?1e5:1)).slice(-26),V=U.slice(-26);
  const topp=`<div class="ss" role="group" aria-label="What the graph shows">${[['b','Blocks'],['m','Mobs'],['r','Distance'],['d','Deaths']].map(([k,n])=>`<button data-do="mcgraf" data-id="${k}" aria-pressed="${mcGraf===k}">${n}</button>`).join('')}</div>`;
  const inni=V.length>1?linjer([{n:navn,f:spillfarge(sideFor(x)),D}],V.map(k=>({l:fmt(from(k),SH),full:`Week from ${fmt(from(k),{day:'numeric',month:'long'})}`})),{tid:false,flate:true,naa:periodeGaatt('u'),ord:navn,vis}):`<p class="m mcv">${vis(D[0])}${mcGraf==='r'?'':' '+ord[D[0]===1?0:1]} this week. The graph starts when next week does.</p>`;
  return`<section>${hdr(navn,`Each week since you turned this on, ${fmt(MC.t0,{day:'numeric',month:'long'})}`,topp)}${inni}</section>`;
}
function mcTabell(){
  const W=mcVerdenene().filter(w=>w.tall||w.feil).sort((a,b)=>(b.tall?.t||0)-(a.tall?.t||0)),S=mcServere(),strek='<td class="m">–</td>',tid=w=>w.tall.t>=1200?tt(w.tall.t/1200):'–';
  const under=w=>w.feil==='gammel'?'Made before Minecraft 1.13. Open it once in a newer version to see it here':w.feil==='apen'?`Open when MAYA looked${w.tall?`. This is from ${lav(sbDag(w.l))}`:''}`:w.feil?w.tall?`Not read since ${lav(sbDag(w.l))}. MAYA tries again after your next session`:'MAYA couldn’t read this one. It tries again after your next session':w.bort?`Not on this PC any more, seen ${lav(sbDag(w.bort))}`:w.kopi?`Put back from a copy, seen ${lav(sbDag(w.kopi))}. MAYA counts on from there`:'';
  return`<section class="tb mct">${hdr('World by world','Time is without pauses',mcVerden?'<button class="bt" data-do="mcverden" data-id="">Show all worlds</button>':'')}<div class="scroll"><table><thead><tr><th>World</th><th>Time</th><th>Blocks</th><th>Mobs</th><th>Travelled</th><th>Deaths</th><th>Advancements</th><th>Last played</th></tr></thead><tbody>${W.map(w=>{const u=under(w);return`<tr${w.id===mcVerden?' class="paa"':''}><td>${w.tall?`<button class="mcn" data-do="mcverden" data-id="${w.id}" aria-pressed="${w.id===mcVerden}">`:'<div class="mcn">'}${w.feil?ic('triangle-alert'):''}<span class="el">${esc(w.n)}</span>${w.tall?'</button>':'</div>'}${u?`<p class="m">${u}</p>`:''}</td>${w.tall?`<td>${tid(w)}</td><td>${nf(w.tall.b)}</td><td>${nf(w.tall.m)}</td><td>${mcKm(w.tall.r)}</td><td>${nf(w.tall.d)}</td><td>${nf(w.adv.length)}</td><td>${mcDag(w.t)}</td>`:strek.repeat(7)}</tr>`}).join('')}${S.length?`<tr><td><div class="mcn">${ic('server')}<span>On servers</span><span class="m">since ${fmt(MC.t0,{day:'numeric',month:'long'})}</span></div></td><td>${tt(add(S.map(s=>s.m)))}</td>${strek.repeat(5)}<td>${mcDag(S.at(-1).e)}</td></tr>`:''}</tbody></table></div></section>`;
}
const mcBoks=(i,t,u,k)=>`<section class="prb"><i class="pri gra">${ic(i)}</i><div><h2>${t}</h2><p class="m">${u}</p></div><div class="ctl">${k}</div></section>`;
function mcMapper(){
  const L=mcVelg.L,n=add(L.filter(k=>mcVelg.paa.has(k.id)).map(k=>k.w));
  return`<section>${hdr(L.some(k=>k.w)?`MAYA found ${fl(add(L.map(k=>k.w)),'world')}`:'No worlds found yet',L.length?'Untick the ones you do not want here':'Choose the folder your worlds are in')}</section>${L.length?`<section class="mcm">${L.map(k=>`<label><input type="checkbox" data-mcmappe="${k.id}"${mcVelg.paa.has(k.id)?' checked':''}${k.tom?' disabled':''}><span><b class="el">${esc(k.n)}</b><span class="m el" title="${esc(k.s)}">${esc(k.s)}</span></span><span class="m">${k.borte?'Not there now':k.w?fl(k.w,'world'):'No worlds'}</span></label>`).join('')}</section>`:''}<section class="mck"><button class="bt" data-do="mcmappe">${ic('folder-plus')}Add a folder</button><div class="ctl"><button class="bt" data-do="mcavbryt">Cancel</button><button class="bt bk" data-do="mcbruk"${mcVelg.paa.size?'':' disabled'}>Use ${mcVelg.paa.size===1?'this':'these'}</button></div></section>`;
}
function mcFane(x){
  if(!own&&!demo)return'';if(!MC){mcLast();return''}if(mcVelg)return mcMapper();
  if(!mcPaa&&!mcVerdenene().length)return mcBoks('pickaxe','See what you have done in your worlds','Blocks, mobs, distance, deaths and advancements. MAYA reads two small files in each world, only after Minecraft is closed. It never changes them.','<button class="bt bk" data-do="mcpaa">Turn on</button>');
  if(mcVerden&&!MC.v[mcVerden]?.tall)mcVerden='';const alle=mcVerdenene(),W=mcMed(),åpent=mcApent();
  if(mcPaa&&!MC.t)return åpent?mcBoks('hourglass','Your worlds show up when you close Minecraft','MAYA never reads them while the game is open.','<button class="bt" data-do="mcav">Turn off</button>'):mcFeil?mcBoks('triangle-alert','MAYA couldn’t read your worlds','Nothing is changed. It tries again after your next session.','<button class="bt" data-do="mcles">Try again</button>'):`<section><p class="m">Reading your worlds</p><div class="mcs">${'<div><i></i><i></i></div>'.repeat(4)}</div></section>`;
  if(!W.length)return(alle.length?mcTabell():'')+mcBoks('server','No worlds on this PC','You can only see the time you play on servers, because the server keeps the other numbers. Make a world, and it shows up here.','<button class="bt" data-do="mcvelg">Choose a folder</button>');
  const T=k=>add(W.map(w=>w.tall[k])),siste=mcSiste(),har=(store.mcokt||[]).length,sist=k=>{const v=add(siste.map(r=>r[3][k]||0));return!har?'Since the worlds were made':siste.length?v?`${MCTALL[k][3](v)} last session`:'None last session':'Since the world was made'};
  const topp=`<section class="mch"><p class="m">${mcLeser?'Reading your worlds':`From your world files, read ${lav(sbDag(MC.t))} at ${sbKlokke(MC.t)}`}${mcPaa?'':'. Turned off'}</p><div class="ctl">${alle.filter(w=>w.tall).length>1?`<button class="bt" data-do="mcmeny" id="mcmeny" aria-haspopup="menu"><span class="el">${mcVerden?esc(MC.v[mcVerden].n):'All worlds'}</span>${ic('chevron-down')}</button>`:''}<button class="bt ikon" data-do="mcmer" id="mcmer" aria-haspopup="menu" aria-label="More for your worlds" title="More for your worlds">${ic('ellipsis')}</button></div></section>`;
  const linje=åpent&&mcPaa?`<section class="srad mcb">${ic('gamepad-2')}<div>You are playing. These are from ${lav(sbDag(MC.t))} at ${sbKlokke(MC.t)}, and change when you close Minecraft.</div></section>`:mcFeil?'<section class="srad prf"><div>MAYA couldn’t read your worlds just now. These are from last time.</div><button class="bt" data-do="mcles">Try again</button></section>':MC.borte.length&&mcPaa?`<section class="srad prf">${ic('folder-x')}<div>MAYA can’t find the worlds in ${esc(MC.borte.join(' and '))}. Those numbers are from the last time it could.</div><button class="bt" data-do="mcvelg">Choose the folder</button><button class="bt" data-do="mcles">Try again</button></section>`:'';
  const B=mcSlaa(W,'b'),M=mcSlaa(W,'m'),V=mcSlaa(W,'r',mcVei),L=mcSlaa(W,'l'),A=mcAdv(W),D=mcDoed(W),del=(t,u,k,i)=>i?`<section>${hdr(t,u,k)}${i}</section>`:'',R3=[del('Mobs beaten',`${nf(T('m'))} in all`,mcAlt('m',4,M),M.length&&mcListe(M,4,nf,'gr')),del('How you travelled',mcKm(T('r')),mcAlt('r',4,V),V.length&&mcListe(V,4,mcKm,'or')),del('Made the most',fl(T('l'),'thing'),mcAlt('l',4,L),L.length&&mcListe(L,4,nf,'li'))].filter(Boolean),døde=[...D.A.slice(0,3),...(D.rest?[['Not a mob',D.rest]]:[])];
  const R2=[A.length?`<section>${hdr('Advancements',`${nf(A.length)} in all, with the day you got them`,mcAlt('adv',4,A))}<div class="mca">${A.slice(0,4).map(mcAdvRad).join('')}</div></section>`:'',D.alt?del('What beat you',`${fl(D.alt,'death')}${D.rest?'. The rest are falls, lava and the like':''}`,mcAlt('d',3,D.A),mcListe(døde,4,nf,'ro')):''].filter(Boolean),rad=(K,c)=>K.length?`<div class="mcr mcr${K.length}">${K.join('')}</div>`:'';
  return topp+linje+kpi(['b','m','r','d'].map(k=>{const[n,i,h,f]=MCTALL[k];return[i,h,n,f(T(k)),'',sist(k)]}))+`<div class="mcr mcg">${har?mcKurve(x):`<section>${hdr('Week by week','Starts after your next session')}<p class="m mcv">The files only have totals, so MAYA can’t see the time before today.</p></section>`}${B.length?`<section>${hdr('Mined the most',fl(B.length,'kind of block','kinds of blocks'),mcAlt('b',5,B))}${mcListe(B,5,v=>nf(v),'bl')}</section>`:''}</div>`+rad(R3)+rad(R2)+mcTabell();
}
/* Under økta: én linje per verden, bare tall som ikke er null */
function mcOktFelt(x){
  if(x.n!=='Minecraft'||!store.mcokt?.length)return'';const W=new Map;for(const r of store.mcokt)if(r[0]>=x.s&&r[0]<=x.e+GAP&&store.sess.findLast(s=>s.n===x.n&&r[0]>=s.s&&r[0]<=s.e+GAP)?.s===x.s){const w=W.get(r[1])||W.set(r[1],{n:r[2],D:{},A:[]}).get(r[1]);w.n=r[2];for(const[k,v]of Object.entries(r[3]))w.D[k]=(w.D[k]||0)+v;w.A.push(...r[4])}
  const L=[...W.values()].filter(w=>w.A.length||Object.keys(w.D).length);return L.length?`<section>${hdr('In your worlds','From the world files. Time is without pauses')}${L.map(w=>`<div class="mco"><div><b class="el">${esc(w.n)}</b>${w.D.t>=1200?`<span class="m">${dur(w.D.t/1200)}</span>`:''}</div>${['b','m','r','d'].filter(k=>w.D[k]).map(k=>`<span><b>${MCTALL[k][3](w.D[k])}</b><span class="m">${MCTALL[k][4][w.D[k]===1?0:1]}</span></span>`).join('')}${w.A.length?`<span class="mcp" title="${esc(w.A.map(mcNavn).join(', '))}">${ic('trophy')}${esc(mcNavn(w.A.at(-1)))}${w.A.length>1?`<span class="m">+${w.A.length-1}</span>`:''}</span>`:''}</div>`).join('')}</section>`:'';
}
/* Valgene */
async function mcFinn(hva){
  try{const t=await desk.fs.readFile('minecraft:'+hva,'utf8');if(!t)return;const L=JSON.parse(t);if(L.ingen)return say('There are no worlds in that folder. Choose the one that has “saves” in it.');const første=!mcVelg&&!mcPaa,før=mcVelg?.paa||new Set,kjent=new Set((mcVelg?.L||[]).map(k=>k.id));
    mcVelg={L,paa:new Set(L.filter(k=>!k.tom&&(kjent.has(k.id)?før.has(k.id):første?k.w>0:k.v)).map(k=>k.id))};draw()}
  catch(e){say('Couldn’t look for your worlds: '+grunn(e))}
}
async function mcBruk(){
  const V=mcVelg;try{await desk.fs.writeFile('minecraft:',JSON.stringify([...V.paa]),'utf8')}catch(e){return say('Couldn’t save the folders: '+grunn(e))}if(!mcPaa&&MC.t0)MC.pause=true;mcPaa=true;MC.mapper=Object.fromEntries(V.L.filter(k=>V.paa.has(k.id)).map(k=>[k.id,k.n]));MC.borte=[];mcVelg=null;mcSkriv();draw();mcLes();
}
const mcStoppe=()=>{$('dlg').innerHTML='<div class="f"><h2>Stop reading your worlds?</h2><p class="m">What is saved stays here until you delete it. Your worlds are not touched.</p><div class="end"><button class="bt ven" data-do="mcslett">Delete the numbers too</button><button class="bt" data-do="close">Cancel</button><button class="bt bk" data-do="mcstopp">Stop reading</button></div></div>';if(!$('dlg').open)$('dlg').showModal()};
async function mcAv(slett){
  const st=store;
  $('dlg').open&&$('dlg').close();try{await desk.fs.writeFile('minecraft:','','utf8')}catch(e){return say('Couldn’t turn it off: '+grunn(e))}mcPaa=false;mcVelg=null;
  let n='';if(slett&&st===store&&loaded){await mcTom().catch(e=>{n=grunn(e)});if(st!==store||!loaded)return;store.mcokt=undefined;await save()}draw();say(n?'Some of the numbers from your worlds weren’t deleted yet: '+n+' MAYA keeps trying while it is open.':slett?'The numbers from your worlds are deleted. Your worlds are not touched.':'MAYA no longer reads your worlds. What you have stays here.');
}
const mcTom=()=>{mcLaster=false;MC={t:0,t0:0,mapper:{},borte:[],les:[],v:{}};mcVerden='';return slettFerdig(mcSkriv)};
// Slett alt: også verdenene, og bryteren, så ingenting leses før det slås på igjen.
const mcGlem=async()=>{if(!own)return;let feil=null;try{await desk.fs.writeFile('minecraft:','','utf8')}catch(e){feil=e}mcPaa=false;mcVelg=null;await mcTom();if(feil)throw feil};
function mcMeny(id){
  const b=$(id)?.getBoundingClientRect();if(!b)return;const W=mcVerdenene().filter(w=>w.tall).sort((a,b)=>b.t-a.t);
  meny(id==='mcmeny'?['Show',['','All worlds',()=>DO.mcverden(''),{valgt:!mcVerden}],...W.slice(0,30).map(w=>['',w.n,()=>DO.mcverden(w.id),{valgt:mcVerden===w.id}])]:mcPaa?['Your worlds',['history','Read them now',()=>DO.mcles()],['folder','Choose folders',()=>mcFinn('finn')],null,['pause','Turn off',mcStoppe]]:['Your worlds',['play','Turn on again',()=>mcFinn('finn')],null,['trash-2','Delete the numbers',()=>DO.mcslett()]],b.right-230,b.bottom+4);
}
function mcAlle(id){
  const W=mcMed(),R={b:()=>['Mined',mcListe(mcSlaa(W,'b'),400,nf,'bl')],m:()=>['Mobs beaten',mcListe(mcSlaa(W,'m'),400,nf,'gr')],r:()=>['How you travelled',mcListe(mcSlaa(W,'r',mcVei),400,mcKm,'or')],l:()=>['Made',mcListe(mcSlaa(W,'l'),400,nf,'li')],d:()=>{const D=mcDoed(W);return['What beat you',mcListe([...D.A,...(D.rest?[['Not a mob',D.rest]]:[])],400,nf,'ro')]},adv:()=>['Advancements',`<div class="mca">${mcAdv(W).map(mcAdvRad).join('')}</div>`]}[id]?.();
  if(R)box(R[0],`<div class="mcx">${R[1]}</div>`);
}
const MCDO={mcpaa:()=>mcFinn('finn'),mcvelg:()=>mcFinn('finn'),mcmappe:()=>mcFinn('mappe'),mcavbryt:()=>{mcVelg=null;draw()},mcbruk:mcBruk,mcav:mcStoppe,mcstopp:()=>mcAv(false),mcslett:()=>bekreft('Delete the numbers from your worlds?','What each session gave you can’t be read again. Your worlds are not touched.','Delete the numbers','mcslettja'),mcslettja:()=>mcAv(true),mcles:()=>{if(mcApent()||playing())return say('MAYA reads your worlds when the game is closed.');mcLes()},mcverden:id=>{mcVerden=id===mcVerden?'':id;draw()},mcgraf:k=>{mcGraf=k;draw()},mcmeny:()=>mcMeny('mcmeny'),mcmer:()=>mcMeny('mcmer'),mcalle:mcAlle};
document.addEventListener('change',e=>{const id=e.target.dataset?.mcmappe;if(!id||!mcVelg)return;mcVelg.paa[e.target.checked?'add':'delete'](id);draw()});
