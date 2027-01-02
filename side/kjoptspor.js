/* To spor MAYA følger selv (Mathias 2.1.2027, natt-300): et ønsket spill som er kommet på PC-en, går ut av Wishlist (bi-rydd), og prestasjonen for slutten gir et spørsmål på Up next (bi-sluttspor). Settes inn foran start.js av build.py. */
/* ---------- Kjøpt ---------- */
// På raden i store.onsker: wb er dagen Steam tok spillet av ønskelisten, ny er linjen øverst, {k: id på kjøpet i Spending}, og bl er at du har angret, så det flyttes ikke igjen.
const KSPDAG=60;
// Installert er ikke det samme som kjøpt: på en gratishelg eller med familiedeling ligger spillet på PC-en uten å være ditt. Det er ditt når Steam selv tok det av ønskelisten, eller når det står blant spillene du eier. Steam spørres én gang i døgnet for hvert spill det gjelder, med nøkkelen som alt er lagret.
let kspE=new Set,kspGang=false;const kspSpurt=new Map,kspMitt=x=>x.wb&&until(x.wb)>=-KSPDAG||kspE.has(x.s);
async function kspEier(I){
  if(kspGang||!I.some(i=>alderNaa(kspSpurt.get(i)||0)>=DOGN)||!sjekkNokkel())return;kspGang=true;for(const i of I)kspSpurt.set(i,Date.now());const st=store;
  try{const R=JSON.parse(await desk.fs.readFile('steameide:','utf8')).spill;if(Array.isArray(R)&&st===store){kspE=new Set(R.filter(r=>typeof r?.[0]==='string'&&!r[4]).map(r=>r[0]));if(I.some(i=>kspE.has(i)))kspRydd()}}catch(e){console.warn(e);for(const i of I)kspSpurt.set(i,Date.now()-DOGN+36e5)}finally{kspGang=false}
}
// Prisen MAYA så den dagen spillet kom på PC-en, eller dagen det gikk av listen på Steam. Uten en slik dag eller pris føres ingenting.
function kspPris(x,t){const d=x.wb||(t>0?key(t):''),h=d&&x.h.findLast(r=>r[0]<=d);return h&&h[1]>0&&(until(d)>=-KSPDAG)?[d,h[1]/100]:null}
function kspRydd(){
  if(!own||demo||!loaded||playing()||!SETT||!BIB.length||!store.onsker)return;const P=new Map(BIB.filter(b=>b.b==='Steam'&&b.s==='ok').map(b=>[b.id,b])),K=olnL().filter(x=>P.has(x.s)&&!x.bl&&(olnMed(x)||!x.x&&kspMitt(x))),L=K.filter(kspMitt),U=K.filter(x=>!kspMitt(x)).map(x=>x.s);if(U.length)kspEier(U);if(!L.length)return;
  for(const x of L){
    const r=kspPris(x,SETT['Steam:'+x.s]?.[0]),n=medNavn(P.get(x.s).n).n,N=likt(n),kr=r&&pzP().val==='kr'&&!pzP().kj.some(k=>likt(k.n)===N&&Math.abs(from(k.d)-from(r[0]))<30*864e5);
    x.x=1;x.ny={e:x.e?1:0,k:''};delete x.e;delete x.wb;varselBorte(i=>i==='onske'+x.s||i==='onskeute'+x.s);
    if(kr){const id=uid();pzSkriv().kj.push({id,d:r[0],n,t:'annet',p:'Game',b:r[1],k:'selv'});x.ny.k=id}
  }
  save();if(page==='wishlist')soft();
}
setInterval(kspRydd,6e4);
// Linjen med Undo står til du lukker den, for den kan ha ført penger.
function kspLinjer(){
  const L=demo?[]:olnL().filter(x=>x.ny&&!skjultNavnX(x));return L.map(x=>{const y=medNavn(x.n),k=x.ny.k&&store.penger?.kj.find(k=>k.id===x.ny.k),n=esc(visX(x));VIST.set(y.id,y);return`<div class="kspl"><span class="kspb" data-olnb="${x.s}"></span><div><b>${n} is in your library</b>${k?`<button class="m lnk" data-do="kspvis">${pzKr(k.b)} added to Spending</button>`:''}</div><button class="bt" data-do="kspangre" data-id="${x.s}" aria-label="Undo, put ${n} back on the wishlist">Undo</button>${koStart(y,true)}<button class="bt ikon" data-do="ksplukk" data-id="${x.s}" aria-label="Close" title="Close">${ic('x')}</button></div>`}).join('');
}
/* ---------- Slutten ---------- */
// Bare når teksten sier rett ut at selve spillet eller hovedhistorien er ferdig. Et kapittel, en omgang eller en del av historien er ikke slutten.
const KSPHVA='(?:the |your |this )?(?:main |base |entire |whole )?(?:game|story|storyline|campaign|main quest|main questline)',KSPIKKE='(?! ?(?:mode|mission|chapter|level|act|quest|map|stage|of |with \\d|\\d))',
  KSPSLUTT=new RegExp(`^(?:you (?:have )?)?(?:finish|complete|beat|clear)(?:e?d)? ${KSPHVA}\\b${KSPIKKE}|^(?:you (?:have )?)?(?:see|saw|watch|watched|view|reach|reached|roll|rolled) (?:the |your |an? )?(?:end )?(?:credits|ending|end of (?:the )?(?:game|story|campaign))\\b`,'i'),
  KSPUNNT=/\b(chapter|act [ivx\d]|prologue|tutorial|demo|dlc|expansion|co-?op|multiplayer|challenge|half|side stor|first|episode|season)\b/i;
const kspEr=o=>[o.d,o.n].some(t=>t&&KSPSLUTT.test(t.trim())&&!KSPUNNT.test(t)),KSPFRISK=30,KSPM=new Map;
// Det nyeste spillet med en slik prestasjon de siste tretti dagene, som ikke er ført som fullført etter det, og som du ikke har svart på.
function kspSlutt(){
  if(!own||demo)return null;if(!PR){prLes();return null}const fra=Date.now()-KSPFRISK*864e5,K=[];
  for(const[id,g]of Object.entries(PR)){let r=KSPM.get(id);if(!r||r[0]!==g){const o=prHar(g)&&prFaatt(g).findLast(kspEr);KSPM.set(id,r=[g,o||null])}if(r[1]&&r[1].t>fra)K.push([id,r[1]])}if(!K.length)return null;
  const M=prSpill(bibliotek()),nei=new Set(store.settnei||[]),S=skjulteNavn();
  return K.sort((a,b)=>b[1].t-a[1].t).map(([id,o])=>({id,o,x:M.get(id)})).find(({id,o,x})=>x&&!nei.has('slutt|'+id)&&!navnene(x).some(n=>S.has(n))&&!(store.fullfort||[]).some(f=>navnene(x).includes(likt(f.n))&&f.d>=pluss(key(o.t),-1)))||null;
}
function kspSpor(){
  const s=kspSlutt();if(!s)return'';const{x,o,id}=s,u=-until(key(o.t)),n=esc(visX(x));VIST.set(x.id,x);
  return`<div class="kspl ksps">${spillPynt(x)}<div><b>Did you finish ${n}?</b><span class="m">You got the achievement for the ending ${u<1?'today':u<2?'yesterday':`on ${fmt(o.t,u<7?{weekday:'long'}:{day:'numeric',month:'long'})}`}</span></div><button class="bt" data-do="kspnei" data-id="${id}">Not yet</button><button class="bt bk" data-do="kspja" data-id="${id}">${ic('check')}Finished</button></div>`;
}
const KSPDO={
  kspvis:()=>{location.hash='penger'},ksplukk:s=>{const x=olnX(s);if(!x?.ny)return;delete x.ny;save();draw();$('olnsok')?.focus({preventScroll:true})},
  kspangre:s=>{const x=olnX(s);if(!x?.ny||venterPåFil())return;const{e,k}=x.ny;delete x.ny;delete x.x;if(e||!x.w)x.e=1;x.bl=1;if(k&&store.penger)store.penger.kj=store.penger.kj.filter(q=>q.id!==k);olnHent(new Set([s]));save();draw();$('olnsok')?.focus({preventScroll:true});say(`${visX(x)} is back on your wishlist.`)},
  kspnei:id=>{if(venterPåFil())return;const før=store.settnei;store.settnei=[...(før||[]).slice(-199),'slutt|'+id];undone=tilFør({settnei:før});save();draw();say('MAYA won’t ask about this game again.',true)},
  // Kortet får dagen prestasjonen kom. Karakteren kan settes på kortet etterpå.
  kspja:id=>{const s=kspSlutt();if(!s||s.id!==id||venterPåFil())return;ferdigSkjema(s.x.n);const d=$('fd');if(!d)return;d.value=key(s.o.t);$('ff').requestSubmit()}};
