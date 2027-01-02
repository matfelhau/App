/* Shortcuts: ett rutenett med det du har festet, og settene øverst som åpner flere programmer sammen (Mathias valgte A 29.12.2026). Settes inn foran app.js av build.py. */
// store.links med g:'' er festet, i din rekkefølge. De med g:'Gaming' er programmene i settet Gaming, og høyst ett spill, som står klart med Play. store.grp={sett: {ord: ordet i søket}}.
const grp=g=>has(store.grp||{},g)&&store.grp[g]||{},grpNavn=()=>[...new Set(store.links.map(l=>l.g).filter(Boolean))],festede=()=>store.links.filter(l=>!l.g),
  erSide=l=>/^side:/.test(l.u),erSpill=l=>/^spill:/.test(l.u);
// To adresser er like når de åpner det samme. På nettet skiller stien og resten mellom store og små bokstaver, og det gjør også id-er i lenker som spotify:.
function snLik(u){const m=/^(https?:\/\/[^/?#]*)(.*)$/is.exec(u);return m?m[1].toLowerCase()+m[2]:/^(app|side|spill):|^[a-z]:\\|^[^:]*$/i.test(u)?u.toLowerCase():u}
// Før 0.160.0 lå snarveiene i grupper. Alt festes i den rekkefølgen menyen hadde, og en gruppe som åpnet flere programmer, blir et sett.
function renskSnar(s){
  if(s.snarny===true)return;s.snarny=true;const erS=l=>/^side:/.test(l.u),erP=l=>/^spill:/.test(l.u),L=s.links,q=L.find(l=>/spill|game/i.test(l.g))?.g,G=[...new Set(L.map(l=>l.g).filter(Boolean))].sort((a,b)=>(b===q)-(a===q)),sett=new Set,fest=[],inni=[];
  for(const g of[...G,''])for(const l of L.filter(l=>l.g===g)){const k=snLik(l.u);if(!sett.has(k)){sett.add(k);fest.push({...l,g:''})}}
  const grp=s.grp&&typeof s.grp==='object'?{...s.grp}:{},med=s.medspill&&typeof s.medspill==='object'?{...s.medspill}:{};
  for(const g of G){const M=L.filter(l=>l.g===g),P=M.filter(l=>!erS(l)&&!erP(l)),x=M.find(erP);if(P.length>1||P.length&&(med[g]?.length||grp[g]?.ord))inni.push(...P.map(l=>({...l,id:uid()})),...(x?[{...x,id:uid()}]:[]));else{delete grp[g];delete med[g]}}
  s.links=[...fest,...inni];if(s.grp)s.grp=grp;if(s.medspill)s.medspill=med;
}
// Sidene i MAYA som kan ligge blant snarveiene, som u:'side:okter'.
const SNSIDER=()=>[...PAGES.filter(p=>!['snarveier','innstillinger'].includes(p[0])),['uka','Your week','calendar'],['snart','Coming up','flag'],['jakten','Frames','layers']],lenkeIko=l=>{const s=erSide(l)&&SNSIDER().find(p=>p[0]===l.u.slice(5));return s?`<span class="app sid">${ic(s[2])}</span>`:erGjor(l)?gjrIko(l):erSpill(l)?spillIko(medNavn(l.u.slice(6))):ico(snProg(l))};
// Det Open åpner. Et spill startes bare med Play.
const aapnes=g=>store.links.filter(l=>l.g===g&&!erSide(l)&&!erSpill(l)&&!erGjor(l)),settSpill=g=>store.links.find(l=>l.g===g&&erSpill(l));
/* ---------- Å åpne et sett ---------- */
// aapner er {g, L, i, t: da siste ble startet, borte: de som ikke finnes, feil: {snarvei: hvorfor den ikke lot seg åpne}}. snAapnet er settene du har åpnet siden du kom til siden. Lukkes et program i settet, er det ikke åpent lenger.
let aapner=null,aapT=0;const snAapnet=new Set;
const erBorte=l=>/^app:/.test(l.u)&&start.length>0&&!snStart(l),kanSes=l=>!!child&&/^app:/.test(l.u)&&!!filnavn(snProg(l));
// Er målingen av, ser ikke MAYA vinduene, og venter ikke på dem. Svaret er false når ingenting åpnes.
function openAll(g,L=aapnes(g)){
  if(aapner){if(aapner.g===g)return true;say(`Still opening ${navnEkte(aapner.g)}.`);return false}const N=L.filter(l=>!erApen(l));if(!N.length)return say(L.length?`${L.length>1?`All ${L.length} are`:`${snNavn(L[0])} is`} already open.`:'There is nothing to open in this set.'),false;
  kveldStart(N.filter(l=>!erSide(l)));aapner={g,L:N,i:0,t:0,borte:[],feil:new Map};aapSteg();return true;
}
const aapIkke=(a,l)=>a.borte.includes(l)||a.feil.has(l),aapInne=l=>aapner.L.indexOf(l)<aapner.i&&(aapIkke(aapner,l)||!kanSes(l)||demo||erApen(l)),aapFerdig=()=>aapner.L.filter(aapInne).length;
function aapSteg(){
  clearTimeout(aapT);const a=aapner;if(!a)return;
  if(a.i<a.L.length){const l=a.L[a.i++];a.t=Date.now();if(erBorte(l))a.borte.push(l);else if(!launch(l,true,t=>{a.feil.set(l,t);if(aapner!==a){snAapnet.delete(a.g);aapVis(a.g)}}))a.feil.set(l,'');aapVis();aapT=setTimeout(aapSteg,500);return}
  if(aapFerdig()<a.L.length&&Date.now()-a.t<15e3){aapVis();aapT=setTimeout(aapSteg,500);return}
  const sene=a.L.filter(l=>!aapIkke(a,l)&&kanSes(l)&&!demo&&!erApen(l)).map(snNavn),B=a.borte.map(snNavn),F=[...a.feil.keys()].map(snNavn),nei=B.length+F.length;aapner=null;if(!nei&&!sene.length)snAapnet.add(a.g);aapVis(a.g);
  const S=[B.length&&`${ramse(B)} ${B.length>1?'aren’t':'isn’t'} on this PC any more.`,F.length&&(F.length<2&&[...a.feil.values()][0]||`Couldn’t open ${ramse(F)}.`),sene.length?`${ramse(sene)} ${sene.length>1?'haven’t':'hasn’t'} shown a window yet.`:nei&&nei<a.L.length&&'The rest opened.'].filter(Boolean);if(S.length)say(S.join(' '));else if(demo)say(`In the app on your PC, ${fl(a.L.length,'shortcut')} would open now.`);
}
// Bare kortet tegnes om, så siden ikke hopper mens programmene åpner.
function aapVis(g=aapner?.g){for(const e of document.querySelectorAll('.snst'))if(e.dataset.g===g){const ny=document.createElement('template');ny.innerHTML=settKort(g);const f=e.contains(document.activeElement);e.replaceWith(ny.content);if(f)[...document.querySelectorAll('.snst')].find(x=>x.dataset.g===g)?.querySelector('button')?.focus({preventScroll:true})}}
// Er alt åpent fra før, står spillet klart med en gang.
const settKlar=g=>{const L=aapnes(g);return L.length>0&&(snAapnet.has(g)&&(demo||L.every(l=>!kanSes(l)||erApen(l)))||!demo&&L.every(l=>kanSes(l)&&erApen(l)))};
function settKort(g){
  const L=aapnes(g),s=settSpill(g),a=aapner?.g===g&&aapner,klar=!a&&settKlar(g),plass=s?4:5,V=L.length>plass?L.slice(0,plass-1):L,x=s&&medNavn(s.u.slice(6)),inne=l=>!a.L.includes(l)||aapInne(l),her=l=>!a||inne(l)&&!aapIkke(a,l),n=esc(navnEkte(g)),sn=s&&esc(visX(x)),inni=[...L.map(snNavn),...(s?[visX(x)]:[])].join(', '),venter=a&&(a.L.find(l=>!inne(l))||a.L.at(-1));
  return`<article class="snst${a||klar?' paa':''}" data-g="${esc(g)}"><header><b class="el"${snTip(navnEkte(g),16)}>${n}</b>${a||klar?'':`<button class="bt" data-do="group" data-id="${esc(g)}" aria-label="Open ${n}" aria-description="${esc(inni)}">Open</button>`}<button class="bt ikon" data-do="grendre" data-id="${esc(g)}" aria-label="Edit ${n}" ${a?'disabled':''}>${ic('pencil')}</button></header><div class="snsi">${V.map(l=>`<span class="${her(l)?'er':''}">${lenkeIko(l)}${klar||a&&her(l)?`<i class="snhk">${ic('check')}</i>`:''}</span>`).join('')}${L.length>V.length?`<span class="er snmer">+${L.length-V.length}</span>`:''}${s?`<span class="er snsp">${spillIko(x)}</span>`:''}</div><footer>${a?`<span class="el" role="status">Opening ${esc(snNavn(venter))}</span>`:klar?s?kjorer(x)?`<span class="el">${sn} is running</span>`:`<span class="el">${sn} is ready</span><button class="bt bk" data-do="open" data-id="${s.id}">${ic('play')}Play</button>`:'<span>All open</span>':`<span class="el">${esc(inni)}</span>`}</footer></article>`;
}
const TRYGT=/^(discord\w*|slack|ms-teams|teams|telegram|whatsapp(\.root)?|signal|messenger|skype|element|spotify|deezer|tidal\w*|itunes|applemusic|amazon music|vlc|notion|notion calendar|obsidian|todoist|trello|calculatorapp|weather)$/i;
/* ---------- Siden ---------- */
// Et skjult spill som er festet, heter «Hidden game» her også.
const snNavn=l=>skjultSpill(snProg(l))||skjultSpill(l.n)||erSpill(l)&&skjultSpill(l.u.slice(6))||/^gjor:koder/.test(l.u)&&skjultSpill(gjrDel(l)[1])?SKJULTNAVN:l.n;
// Lange navn kan bli kuttet, og da står hele når du peker.
const snTip=(t,n)=>t.length>n?` data-tip="${esc(t)}"`:'';
function snarSide(){
  const G=grpNavn(),F=festede();if(!F.length&&!G.length)return sfgDel()+forslag()+`<section>${tomSide('zap','No shortcuts yet','Pin the games, programs and pages you open most.',`<button class="bt bk" data-do="newlink">${ic('plus')}Add</button>`)}</section>`;
  return sfgDel()+`<section class="snsd">${G.length?`<h2>Open together</h2><div class="snss">${G.map(settKort).join('')}</div>`:''}${gjrAlle()}</section>`+forslag();
}
// Et grønt merke der du trykket, til programmet er på vei.
function snHake(l){
  const x=erSpill(l)&&medNavn(l.u.slice(6));if(erSide(l)||erBorte(l)||x&&!(x.v&&x.s==='ok'))return;
  for(const e of document.querySelectorAll(`:is(.snfi,.hjpn button,.hjls button)[data-id="${CSS.escape(l.id)}"]`)){const p=e.matches('.snfi')&&e.querySelector('span')||e,m=document.createElement('i');p.querySelector('.snhk')?.remove();m.className='snhk';m.innerHTML=ic('check');p.append(m);setTimeout(()=>m.remove(),1600)}
}
// Lot det seg ikke åpne likevel, går merket bort med en gang.
const snHakeBort=l=>document.querySelectorAll(`[data-id="${CSS.escape(l.id)}"] .snhk`).forEach(e=>e.remove());
/* ---------- Feltet på Home: det du holdt på med sist, og de seks første festede (Mathias valgte B 30.12.2026) ---------- */
// Den siste økta huskes, så feltet ikke flytter seg når listen over øktene kommer noen sekunder etter starten.
const hjRent=o=>o&&/^[cx][0-9a-f]{12}$/.test(o.id)&&typeof o.t==='string'&&typeof o.p==='string';
let hjAi=null;try{const o=JSON.parse(localStorage.getItem('altmulig-fortsett'));if(hjRent(o))hjAi=o}catch{}
// Venter en samtale på deg, er det den. Ellers den siste.
function hjSist(){
  if(!AINAA)return own&&!demo?hjAi:null;const N=r=>r.skrev||r.e,L=AINAA.L.filter(r=>!ayFast(r)&&!aiSkjult(r)).sort((a,b)=>N(b)-N(a)),r=L.find(aiVenter)||L[0],ny=r?{id:r.id,t:aiTitR(r),p:aiW2(r.id)||'',e:N(r)}:null;
  if(JSON.stringify(ny)!==JSON.stringify(hjAi)){hjAi=ny;if(own&&!demo)try{ny?localStorage.setItem('altmulig-fortsett',JSON.stringify(ny)):localStorage.removeItem('altmulig-fortsett')}catch{}}return ny;
}
// Spillelisten MAYA spilte sist, og hvor langt den var kommet. Sangen må fortsatt stå i lista.
let hjMus=null;try{const o=JSON.parse(localStorage.getItem('altmulig-fortsettmus'));if(o&&typeof o.id==='string'&&typeof o.t==='string'&&o.i>=0)hjMus=o}catch{}
function hjHusk(s){
  if(!own||demo||!s.id||s.s!=='spiller'||hjMus?.id===s.id&&hjMus.i===s.i&&hjMus.t===s.t)return;const l=store.lister?.find(l=>l.id===s.id);if(!l||l.s[s.i]?.[0]!==s.t)return;
  hjMus={id:s.id,i:s.i,t:s.t};try{localStorage.setItem('altmulig-fortsettmus',JSON.stringify(hjMus))}catch{}tegnMeny();
}
function hjListe(){
  const l=lstKan()&&hjMus&&store.lister?.find(l=>l.id===hjMus.id);if(!l)return null;const i=l.s[hjMus.i]?.[0]===hjMus.t?hjMus.i:l.s.findIndex(x=>x[0]===hjMus.t);return i<0?l.s.length?{l,i:0}:null:{l,i};
}
const hjRad=(gjor,id,b,n,s,slutt,hele='')=>`<button class="hjkn" data-do="${gjor}" data-id="${esc(id)}" data-nk="hj-${gjor}">${b}<span><b title="${hele||n}">${n}</b><small>${s}</small></span>${slutt}</button>`,
  // Fra du trykker Play til spillet er i gang, men høyst så lenge MAYA venter på det.
  hjAapner=x=>START.has(x.id)&&Date.now()-START.get(x.id)<(launcherFor(x,x.v)?5e3:child?3e4:1e4);
function hjFelt(uten=''){
  if(!loaded&&!demo)return'';const n=menySpill()[0],x=n&&medNavn(n),G=aapentSpill(),a=hjSist();let h='';
  if(x&&x.id!==uten){const o=gameSess().findLast(s=>s.n===n),d=k=>dagerSiden(key(k)),k=o?[d(o.e-1),d(o.s)].find((k,i)=>i||k>=0&&mins(k,'a:'+n)>=1):0,m=mins(k,'a:'+n),paa=G?.n===n;if(paa)START.delete(x.id);h+=hjRad('hjspill',n,spillIko(x),esc(dlrNavn(n)),paa?'Playing now':hjAapner(x)?'Opening':`${near(k)}${m>=1?', '+dur(m):''}`,!paa&&x.v&&x.s==='ok'?ic('play'):'',esc(vis(n)))}
  if(a){const v=AINAA?.L.some(r=>r.id===a.id&&aiVenter(r)),p=a.p?aiNavn(a.p):'',t=a.e?aiNaarT(a.e):'';h+=hjRad('hjai',a.id,ico(a.id[0]==='c'?'Claude':'ChatGPT'),esc(a.t),v?'Waiting for you':p?`<span class="hjnt"><span class="el">${esc(p)}</span>${t?`<i>, ${t}</i>`:''}</span>`:esc(t.charAt(0).toUpperCase()+t.slice(1)),v?'<i class="tkp tkpv"></i>':ic('arrow-right'))}
  const m=hjListe();if(m){const paa=lstKo()&&LSTS.id===m.l.id&&MUS?.s==='spiller';h+=hjRad('hjmusikk',m.l.id,`<i class="aim hjmu">${ic('music')}</i>`,esc(m.l.n),paa?'Playing now':`Song ${m.i+1} of ${m.l.s.length}`,paa?'':ic('play'))}
  const F=gjrMeny();return(h?`<div class="hjb"><h6>Continue</h6>${h}</div>`:'')+(F.length?`<div class="hjb"><h6>Shortcuts</h6><div class="hjls">${F.map(l=>`<button data-do="open" data-id="${l.id}" data-nk="l-${l.id}"${snTip(snNavn(l),22)}>${lenkeIko(l)}<span>${esc(snNavn(l))}</span></button>`).join('')}</div></div>`:'');
}
// I et smalt vindu har menyen ikke plass til feltet, og da står det på Overview.
const hjPaaSiden=()=>menyForm()==='mob'||menyForm()==='liste'&&innerWidth<TKMINST,// Står spillet med Play øverst på siden, står det ikke en gang til rett under. Likt i Today, Week og Month, så ingenting flytter seg.
  hjDel=()=>{if(oppRed||!hjPaaSiden())return'';const H=hodeIdag(),h=hjFelt(H&&(H.G||H.x.v&&H.x.s==='ok')?H.x.id:'');return h?`<section class="hjsm">${h}</section>`:''};
/* ---------- Fest noe nytt ---------- */
const festetSom=(u,n)=>festede().find(l=>snLik(l.u)===snLik(u)||/^app:/.test(u)&&/^app:/.test(l.u)&&likt(snProg(l))===likt(n));
function festNy(l,plass=-1){const før=store.links,F=festede(),ny={id:uid(),g:'',...l};if(plass>=0&&plass<F.length)F.splice(plass,0,ny);else F.push(ny);store.links=[...F,...før.filter(x=>x.g)];undone=tilFør({links:før});save();draw()}
// Radene å velge fra: [tegn, navn, slag, adresse]. Uten søk står det du bruker mest øverst.
function snValgbare(q,bare){
  const gjor=gjrValg();if(bare)return gjor.filter(r=>r[1].toLowerCase().includes(q.toLowerCase()));
  const S=nSkjult(),B=synlige().filter(x=>x.s==='ok'&&!S(x.n)&&!S(x.m||x.n)),N=new Set(B.flatMap(navnene)),
    spill=B.sort(BIBSORT.sist).map(x=>[()=>spillIko(x),visX(x),'Game','spill:'+(x.m||x.n)]),prog=start.filter(a=>!N.has(likt(a.n))&&!S(a.n)&&!avinst(a)).map(a=>[()=>ico(a.n),a.n,'Program','app:'+a.id]),sider=SNSIDER().map(([k,n,i])=>[()=>`<span class="app sid">${ic(i)}</span>`,n,'Page','side:'+k]);
  if(!q){const mest=rank(group(29,0,'','a')).map(x=>finn(x[0])).filter(Boolean).slice(0,6),M=prog.filter(p=>mest.some(a=>'app:'+a.id===p[3]));return[...spill.slice(0,4),...M,...prog.filter(p=>!M.includes(p)).slice(0,6-M.length),...gjor.slice(0,4),...sider]}
  const a=adresse(q,true),rang=r=>{const n=r[1].toLowerCase();return q.length>2&&'actions'.startsWith(q.toLowerCase())&&r[2]==='Action'||n.startsWith(q.toLowerCase())?0:n.split(/\s+/).some(o=>o.startsWith(q.toLowerCase()))?1:n.includes(q.toLowerCase())?2:9};
  return[...(a?[[()=>ico(a.n),a.n,/^http/i.test(a.u)?'Website':'Folder',a.u]]:[]),...[...spill,...prog,...sider,...gjor].map((r,i)=>[rang(r),i,r]).filter(x=>x[0]<9).sort((x,y)=>x[0]-y[0]||x[1]-y[1]).map(x=>x[2]).slice(0,40)];
}
let snVR=[];
function linkForm(q='',bare=false){
  $('dlg').innerHTML=`<div class="f snvl"><h2>${bare?'Add an action':'Add to Shortcuts'}</h2><input class="in" id="lu" autocomplete="off" spellcheck="false" placeholder="${bare?'Search':'Search, or type a web address or folder'}" aria-label="${bare?'Search':'Search, or type a web address or folder'}" value="${esc(q)}"><div class="snvr" id="lur"></div>${kryss}<div class="end"><button class="bt bk" data-do="close">Done</button></div></div>`;
  const vis=()=>{const q=$('lu').value.trim();snVR=snValgbare(q,bare);$('lur').innerHTML=snVR.map(([b,n,s,u],i)=>{const p=festetSom(u,n);return`<button data-do="snfest" data-id="${i}" aria-pressed="${!!p}">${b()}<b class="el">${esc(n)}</b><small>${s}</small><i>${ic(p?'check':'plus')}</i></button>`}).join('')||(bare?'<p class="m">No matches</p>':'')||'<p class="m">No matches. You can also type a web address, or a folder like C:\\Games.</p>'};
  vis();$('lu').oninput=()=>{vis();$('lur').scrollTop=0};$('lu').onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();const b=$('lur').querySelector('button');if(b?.getAttribute('aria-pressed')==='false'){b.click();$('lu')?.select()}};if(!$('dlg').open)$('dlg').showModal();$('lu').focus();
}
function snFest(i){
  const r=snVR[+i],b=$('lur')?.children[+i];if(!r||venterPåFil())return;const p=festetSom(r[3],r[1]);if(p){store.links=store.links.filter(l=>l!==p);save();draw()}else festNy({n:r[1],u:r[3]});
  undone=null;b.setAttribute('aria-pressed',!p);b.lastElementChild.innerHTML=ic(p?'plus':'check');
}
/* ---------- Et sett: nytt eller endret ---------- */
// A er bryteren under spillet (Mathias valgte A 2.1.2027): programmene åpnes når spillet i settet starter. Den lagres som de andre spillene i store.medspill, og MAYA starter aldri spillet selv (medStart i windows.js).
let gred=null; // {g, L: programmene, s: spillet, A, M: de andre spillene det åpnes sammen med}
const gredSpill=m=>!!gred.s&&navnene(medNavn(gred.s)).includes(m);
const naaApne=()=>apneProg().filter(n=>catOf(n)!=='Spill').map(n=>{const a=finn(n);return a?{n:a.n,u:'app:'+a.id}:has(store.apps,n)&&okUrl(store.apps[n].p||'')?{n,u:store.apps[n].p}:null}).filter(Boolean);
function grEndre(g=''){
  const s=g&&settSpill(g);gred={g,L:g?aapnes(g):[],s:s?s.u.slice(6):'',M:g?[...medFor(g)]:[]};gred.A=gred.M.some(gredSpill);gred.M=gred.M.filter(m=>!gredSpill(m));const mer=gred.M.length||grp(g).ord;
  $('dlg').innerHTML=`<form id="gef"><h2>${g?'Edit set':'New set'}</h2><label>Name<input class="in" id="gen" maxlength="30" required value="${esc(navnEkte(g))}" placeholder="For example Gaming"></label><h3>Programs</h3><div class="gem" id="gepr"></div><h3>Game</h3><div class="gem" id="gesp"></div><label class="gesw" id="gesw">Open the programs when I start the game<input type="checkbox" class="sw" role="switch" id="gesa" ${gred.A?'checked':''}></label><details ${mer?'open':''}><summary>More</summary><h3>Open them with other games too</h3><div class="gem" id="geme"></div><label>Word in search<input class="in" id="geo" maxlength="30" value="${esc(grp(g).ord||'')}" placeholder="For example gg"></label><p class="m s" id="geh"></p></details><p id="gee" class="fm" role="alert" hidden></p>${kryss.replace('<button','<button type="button"')}<div class="end">${g?`<button type="button" class="bt rd" data-do="grslett" data-id="${esc(g)}">Delete set</button>`:''}<button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;grSkjema();$('geo').oninput=grHint;if(!$('dlg').open)$('dlg').showModal();$('gef').onsubmit=grLagre;
}
const grHint=()=>{const o=$('geo').value.trim();$('geh').textContent=o?`Type ${o} in search and press Enter to open the set.`:'A word of your own that opens this set from search.'};
function grSkjema(){
  const chip=(gjor,id,b,n,t)=>`<button type="button" class="bt" data-do="${gjor}" data-id="${esc(id)}" aria-label="${t} ${esc(n)}">${b}<span class="el">${esc(n)}</span>✕</button>`,har=u=>gred.L.some(l=>snLik(l.u)===snLik(u)),B=synlige().filter(x=>x.s==='ok').sort(BIBSORT.sist),SN=new Set(B.flatMap(navnene)),S=nSkjult(),
    P=[...festede().filter(l=>!erSide(l)&&!erSpill(l)&&!erGjor(l)).map(l=>({n:l.n,u:l.u})),...start.filter(a=>!avinst(a)&&!SN.has(likt(a.n))&&!S(a.n)).map(a=>({n:a.n,u:'app:'+a.id}))].filter((l,i,A)=>!har(l.u)&&A.findIndex(y=>y.u===l.u)===i),naa=naaApne().filter(l=>!har(l.u));gred.P=P;gred.naa=naa;
  $('gepr').innerHTML=gred.L.map((l,i)=>chip('geprut',i,lenkeIko(l),l.n,'Remove')).join('')+(P.length?sel('gepny','',[['','Add a program',1],...P.map((l,i)=>[i+1,l.n])],'Add a program','plus'):'')+(naa.length>1?`<button type="button" class="bt" data-do="genaa">${ic('plus')}Add the ${naa.length} that are open</button>`:'');
  const x=gred.s&&medNavn(gred.s);$('gesp').innerHTML=x?chip('gesput','',spillIko(x),visX(x),'Remove'):B.length?sel('gespny','',[['','Choose a game',1],...B.map(x=>[x.id,visX(x)])],'Choose a game','plus'):`<span class="m">${synlige().length?'MAYA can’t start any of your games yet':'No games found yet'}</span>`;
  $('gesw').hidden=!x;const V=B.filter(x=>!navnene(x).some(gredSpill)&&!gred.M.some(m=>navnene(x).includes(m)));$('geme').innerHTML=gred.M.map(m=>[m,medNavn(m)]).filter(([,x])=>x.m||x.k.length).map(([m,x])=>chip('gemut',m,spillIko(x),visX(x),'Don’t open with')).join('')+(V.length?sel('geny','',[['','Add a game',1],...V.map(x=>[x.id,visX(x)])],'Add a game','plus'):'');grHint();
}
function grLagre(e){
  e.preventDefault();if(venterPåFil())return;const g=gred.g,n=$('gen').value.trim(),o=$('geo').value.trim(),feil=t=>{$('gee').textContent=t;$('gee').hidden=false},A=grpNavn().filter(x=>x!==g),opptatt=o&&A.find(x=>likt(grp(x).ord||'')===likt(o)||likt(navnEkte(x))===likt(o));
  if(!n)return feil('The set needs a name.');if(A.some(x=>navnEkte(x)===n||likt(n)&&likt(navnEkte(x))===likt(n)))return feil('You already have a set with that name.');if(!gred.L.length)return feil('Add at least one program.');if(o&&!likt(o))return feil('Use letters or numbers in the word.');if(opptatt)return feil(`${navnEkte(opptatt)} already uses that word.`);
  const til=n===navnEkte(g)?g:n,gml={l:store.links,p:store.grp,m:store.medspill},ny=[...gred.L.map(l=>({...l,id:l.id||uid(),g:til})),...(gred.s?[{id:uid(),n:navnEkte(gred.s),u:'spill:'+gred.s,g:til}]:[])],i=store.links.findIndex(l=>g&&l.g===g),R=store.links.filter(l=>!g||l.g!==g);R.splice(i<0?R.length:i,0,...ny);store.links=R;tmnSettNavn(g,til);
  const P={...store.grp},M={...store.medspill};if(g){delete P[g];delete M[g]}if(o)P[til]={ord:o};const med=[...(gred.s&&$('gesa').checked?[fastNavn(medNavn(gred.s))]:[]),...gred.M.filter(m=>!gredSpill(m))];if(med.length)M[til]=med;store.grp=P;store.medspill=M;snAapnet.delete(g);
  $('dlg').close();const angre=tilFør({links:gml.l,grp:gml.p,medspill:gml.m});undone=()=>{tmnSettNavn(til,g);return angre()};save();draw();say(`Saved ${navnEkte(til)}.`,true);
}
function grSlett(g){
  if(venterPåFil())return;const gml={l:store.links,p:store.grp,m:store.medspill},P={...store.grp},M={...store.medspill};delete P[g];delete M[g];store.links=gml.l.filter(l=>l.g!==g);store.grp=P;store.medspill=M;if($('dlg').open)$('dlg').close();undone=tilFør({links:gml.l,grp:gml.p,medspill:gml.m});save();draw();say(`Deleted ${navnEkte(g)}.`,true);
}
/* ---------- Høyreklikk på en snarvei ---------- */
// Å flytte en flis kan angres, både når du drar den og når den settes fremst.
function snFlytt(ny,l){const før=store.links;store.links=ny;undone=tilFør({links:før});save();draw();say(`Moved ${snNavn(l)}.`,true)}
// Fokus blir på flisen, eller på naboen når flisen er borte.
const snFok=id=>document.querySelector(`.snfi[data-sn="${CSS.escape(id)}"]`)?.focus({preventScroll:true});
function snLos(id){
  const l=store.links.find(l=>l.id===id);if(!l||venterPåFil())return;const før=store.links,F=festede(),i=F.indexOf(l),nabo=F[i+1]||F[i-1];store.links=før.filter(x=>x!==l);undone=tilFør({links:før});save();draw();if(nabo)snFok(nabo.id);say(`Unpinned ${snNavn(l)===SKJULTNAVN?SKJULTNAVN:vis(l.n)}.`,true);
}
function snValg(id){
  const l=store.links.find(l=>l.id===id);if(!l)return null;const F=festede(),slutt=[...(F[0]!==l?[['arrow-left','Move to the front',()=>{if(venterPåFil())return;snFlytt([l,...store.links.filter(x=>x!==l)],l);snFok(id)}]]:[]),['x','Unpin',()=>snLos(id)]];if(erSpill(l)){const x=medNavn(l.u.slice(6));return[...menyDelt(menyValg(x),x),null,...slutt]}
  return[...(snAi(l)?[['terminal','Open Claude Code in…',()=>snAiMeny(smSist.left,smSist.top)],null]:[]),['pencil','Rename',()=>snFelt(l,'n')],...(erSide(l)||erGjor(l)?[]:[['link','Change address',()=>snFelt(l,'u')]]),...slutt];
}
const snEndre=(l,ny,t)=>{const før=store.links;store.links=før.map(x=>x.id===l.id?{...x,...ny}:x);undone=tilFør({links:før});save();draw();say(t,true)};
function snFelt(l,k){
  const app=/^app:/.test(l.u);$('dlg').innerHTML=`<form id="lf"><h2>${k==='n'?'Rename':'Change address'}</h2><label>${k==='n'?'Name':'Program, web address or folder'}<input class="in" id="lu" ${k==='n'?'maxlength="40"':'list="sa"'} required value="${esc(k==='n'?l.n:app?start.find(a=>a.id===l.u.slice(4))?.n||'':l.u)}">${k==='u'?`<datalist id="sa">${start.map(a=>`<option value="${esc(a.n)}">`).join('')}</datalist>`:''}</label><p id="le" class="fm" role="alert" hidden></p><div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;$('dlg').showModal();$('lu').select();
  $('lf').onsubmit=e=>{e.preventDefault();const v=$('lu').value.trim();if(!v)return;if(k==='n'){$('dlg').close();return snEndre(l,{n:v,p:snProg(l)},`Renamed to ${v}.`)}const a=adresse(v);if(!a){$('le').hidden=false;$('le').textContent=UGYLDIG;return}$('dlg').close();snEndre(l,{u:a.u,p:undefined},`${l.n} has a new address.`)};
}
/* ---------- Dra, og lim inn ---------- */
// Flisene flytter seg mens du drar, og rekkefølgen lagres når du slipper.
let snDrar='',snDraT=0;
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('.snfi[data-sn]');if(!k)return;if(venterPåFil())return e.preventDefault();snDrar=k.dataset.sn;drar='sn';tip.hidden=true;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');requestAnimationFrame(()=>k.classList.add('drar'))});
document.addEventListener('dragover',e=>{
  if(!snDrar||!e.target.closest?.('.snfl'))return;e.preventDefault();const m=e.target.closest('.snfi[data-sn]'),k=document.querySelector(`.snfi[data-sn="${CSS.escape(snDrar)}"]`);if(!m||!k||m===k||m.parentElement!==k.parentElement||Date.now()-snDraT<220)return;snDraT=Date.now();
  const F=[...k.parentElement.children],fra=F.map(x=>x.getBoundingClientRect());F.indexOf(k)<F.indexOf(m)?m.after(k):m.before(k);if(glRolig())return;const til=F.map(x=>x.getBoundingClientRect());F.forEach((x,i)=>{const X=fra[i].left-til[i].left,Y=fra[i].top-til[i].top;if(X||Y)x.animate([{transform:`translate(${X}px,${Y}px)`},{transform:'none'}],{duration:200,easing:'cubic-bezier(.22,.8,.24,1)'})});
});
document.addEventListener('drop',e=>{
  if(!snDrar||!e.target.closest?.('.snfl'))return;e.preventDefault();const før=store.links,I=[...document.querySelectorAll('.snfl .snfi[data-sn]')].map(x=>x.dataset.sn),dratt=før.find(l=>l.id===snDrar);snDrar='';drar='';const F=I.map(id=>før.find(l=>l.id===id)).filter(Boolean),ny=[...F,...før.filter(l=>!F.includes(l))];if(ny.every((l,i)=>l===[...festede(),...før.filter(x=>x.g)][i]))return draw();
  snFlytt(ny,dratt);
});
document.addEventListener('dragend',()=>{if(!snDrar)return;snDrar='';drar='';draw()});
// Utklippstavlen leses bare når du trykker Ctrl + V på siden.
document.addEventListener('paste',e=>{if(page!=='snarveier'||$('dlg').open||e.target.matches?.('input,textarea'))return;const t=(e.clipboardData?.getData('text/plain')||'').trim(),a=t&&!/\s*\n/.test(t)&&t.length<2000?adresse(t,true):null;if(!a)return say('That isn’t a web address or a folder.');if(festetSom(a.u,a.n))return say(`${a.n} is already pinned.`);if(venterPåFil())return;festNy(a);say(`Pinned ${a.n}.`,true)});
document.addEventListener('change',e=>{const t=e.target;if(!gred||!t.value)return;if(t.id==='geny'){const x=finnSpill(t.value);if(x)gred.M.push(fastNavn(x))}else if(t.id==='gepny')gred.L.push(gred.P[t.value-1]);else if(t.id==='gespny'){const x=finnSpill(t.value);if(x){gred.s=x.m||x.n;$('gesa').checked=gred.M.some(gredSpill);gred.M=gred.M.filter(m=>!gredSpill(m))}}else return;grSkjema()});
addEventListener('hashchange',()=>snAapnet.clear());
const GRDO={gjrny:()=>linkForm('',true),group:g=>openAll(g),grendre:grEndre,nysett:()=>grEndre(),grslett:grSlett,snfest:snFest,
  geprut:i=>{gred.L.splice(+i,1);grSkjema()},gesput:()=>{gred.s='';$('gesa').checked=false;grSkjema()},genaa:()=>{gred.L.push(...gred.naa);grSkjema()},gemut:m=>{const N=navnene(medNavn(m));gred.M=gred.M.filter(x=>x!==m&&!N.includes(x));grSkjema()},
  hjspill:n=>{const x=medNavn(n);aapentSpill()?.n!==n&&x.v&&x.s==='ok'?startSpill(x):location.hash=sideAdr(sideFor(x)).slice(1)},/* Samtalen åpnes. Ingenting skrives i den. */hjai:id=>{if(own&&AINAA?.L.some(r=>r.id===id))acApne(id);else location.hash='ai/'+id},/* Går lista alt, vises den. Ellers fortsetter den med sangen den var kommet til. */hjmusikk:id=>{const m=hjListe();if(!m||m.l.id!==id)return;if(lstKo()&&LSTS.id===id&&MUS?.s==='spiller')location.hash=lstAdr(m.l).slice(1);else lstSpill(m.l.s,m.i,id)},hodeplay:id=>{const x=finnSpill(id);if(x?.v&&x.s==='ok')startSpill(x)}};
