/* Game Market: spill du ikke har spilt, men vil ha på børsen. Settes inn foran start.js av build.py. */
// store.notert={spill: dagen det kom på børsen}. Et spill får ellers pris av seg selv første gang det spilles.
// Startprisen er den samme for alle (BK.NY), og så lenge spillet ikke er spilt, er det bare svingningen som flytter prisen.
// ntProv er spill som er til valg i et vindu akkurat nå. De får samme pris som om de var notert i dag, men lagres ikke.
var ntProv=new Set;
function ntHar(n){return ntProv.has(n)||!!store?.notert&&has(store.notert,n)}
const ntDager=()=>{const i=key(Date.now());return new Map([...Object.entries(store.notert||{}),...[...ntProv].filter(g=>!has(store.notert||{},g)).map(g=>[g,i])])};
// Har spillet pris bare fordi du la det til, er det ikke med i det som gjelder spill du spiller.
const ntSpilt=K=>g=>!K.uspilt?.has(g);
// Et spill som var på børsen før du spilte det, finnes ikke for de andre spillerne før dagen etter at du spilte det første gang. Ellers byttes handlene deres bakover i tid. Det som ble notert før denne datoen, er regnet uten, og står.
const NTSP='2026-12-29';
// Et nettspill (Torn) får bare pris når du selv legger det til, og bare fra den dagen. Tiden før teller ikke. Det kunne velges før det virket, så de andre spillerne handler ikke i det før denne datoen. Ellers byttes handlene deres bakover i tid.
const NETTFRA='2027-01-02';
// Sier bare fra når spillet faktisk har fått en pris.
const ntSagt=g=>{const ok=kurser().has(g);say(ok?`${vis(g)} is on the market.`:`${vis(g)} can’t be on the market.`,false,'Undo',ok?undefined:{slag:'feil'});return ok};
const ntNoter=N=>{const i=key(Date.now());for(const g of N)if(ntProv.has(g)&&!has(store.notert||{},g))(store.notert||={})[g]=i;ntProv=new Set};
// Alt i biblioteket, også uten spilletid: [{g: navnet på børsen, x: spillet}]. Skjulte spill er ikke med.
function ntAlle(){
  const S=skjulteNavn(),ut=new Map;for(const x of bibliotek()){const g=x.m||x.n;if(!g||S.has(likt(g))||S.has(likt(x.n))||x.m&&catOf(x.m)!=='Spill'||ut.has(g))continue;ut.set(g,{g,x})}
  return[...ut.values()].sort((a,b)=>BIBSORT.sist(a.x,b.x));
}
// Gjør alle spillene klare til å velges mellom.
const ntVelg=L=>{ntProv=new Set;const K=kurser();ntProv=new Set(L.map(e=>e.g).filter(g=>!K.has(g)))};
// Første gang et notert spill spilles, kan det måles med et litt annet navn. Da følger andelene med, og prisen går videre der den var.
function ntRydd(){
  for(const g of Object.keys(store.notert||{})){
    if(has(store.apps,g))continue;const m=medNavn(g)?.m;if(!m||m===g)continue;const d=store.notert[g];delete store.notert[g];if(!has(store.notert,m))store.notert[m]=d;
    if(store.nykurs)store.nykurs.n={...store.nykurs.n,[m]:store.nykurs.n?.[g]??g};if(store.nykurs)vrFlytt(store.nykurs,g,m);flyttSpill(store,g,m);dirty=true}
}
function ntRensk(s){if(s.notert===undefined)return;s.notert=s.notert&&typeof s.notert==='object'&&!Array.isArray(s.notert)?Object.fromEntries(Object.entries(s.notert).filter(([g,d])=>g&&typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d))):{}}
/* ---------- Velgeren: søk, og grupper med ett trykk ---------- */
const ntMest=L=>L.filter(e=>e.x.min>=1).sort((a,b)=>b.x.min-a.x.min).slice(0,8).map(e=>e.g);
function ntGrupper(L){
  const T=t=>L.filter(e=>inTyper(e.g).has(t)).map(e=>e.g);
  return[['gacha','All gacha',L.filter(e=>erGacha(e.g)).map(e=>e.g)],['mest','Most played',ntMest(L)],['inst','Installed',L.filter(e=>e.x.k.some(k=>k.s==='ok')).map(e=>e.g)],['action','Action',T('action')],['survival','Survival',T('survival')]].filter(x=>x[2].length>1);
}
const ntTreff=(L,q)=>{const l=likt(q);if(!l)return L;const A=L.filter(e=>likt(navnEkte(e.g)).startsWith(l)),B=L.filter(e=>!A.includes(e)&&(likt(navnEkte(e.g)).includes(l)||likt(e.x.n).includes(l)));return[...A,...B]};
const ntUnder=e=>e.x.min>=1?`Played ${dur(e.x.min)}`:e.x.k.some(k=>k.s==='ok')?'Installed, not played yet':'Not played yet';
// Ett spill til på børsen, uten å kjøpe noe.
let ntQ='',ntL=[];
const ntListe=K=>{const L=ntTreff(ntL,ntQ);return L.slice(0,ntQ?20:40).map(e=>`<button type="button" class="ntr" data-do="ntinn" data-id="${esc(e.g)}">${ico(e.g)}<span><b class="el">${esc(vis(e.g))}</b><span class="m">${ntUnder(e)}</span></span><b>${ett(naa(K,e.g))}</b></button>`).join('')||`<p class="m ntt">No game with that name.</p>`};
const NTDO={ntapne:()=>{const K0=kurser();ntQ='';ntL=ntAlle().filter(e=>!K0.has(e.g));if(!ntL.length)return say('Every game you have is on the market.');ntVelg(ntL);const h=`<div class="ntv"><label class="sfl">${ic('search')}<input class="in" id="ntq" autocomplete="off" placeholder="Find a game" aria-label="Find a game" autofocus></label><div id="ntl">${ntListe(kurser())}</div></div>`;box('Add a game to the market',h);$('ntq')?.focus()},
  ntinn:g=>{ntNoter([g]);if(loaded)save();$('dlg').close();MDO.maksje(g);ntSagt(g)}};
document.addEventListener('input',e=>{if(e.target.id==='ntq'){ntQ=e.target.value;$('ntl').innerHTML=ntListe(kurser())}});
document.addEventListener('close',e=>{if(e.target.id==='dlg'&&ntL.length){ntL=[];if(!fnRed)ntProv=new Set}},true);
