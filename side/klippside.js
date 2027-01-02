/* Clips under PC: alle klipp, skjermbilder og hele økter fra alle spill, dag for dag. Settes inn foran start.js av build.py. Data, status og Settings ligger i klipp.js, og siden for ett klipp i klippvis.js. */
// Stjernen er x.hold i listen til hovedprogrammet. På en økt betyr den at MAYA aldri sletter den, på et klipp er den bare en favoritt. Klipp slettes aldri av MAYA uansett (rydd1 i opptak.js).
const OQBIT=40,OQIKON=6;let oqValgt=new Set,oqAnker='',oqShift=false,oqPek=null,oqPekT=0,oqSe=null;const OQE=new Map;
// Adressen er #clips, og #clips/screenshots og så videre når bare én type vises. oqType er '', 'klipp', 'bilde', 'okt' eller 'beholdt' (det du har satt stjerne på).
const CLADR={klipp:'clips',bilde:'screenshots',okt:'sessions',oyeblikk:'moments',beholdt:'starred'},clTypeHer=()=>{const h=location.hash.split('/')[1];return Object.keys(CLADR).find(k=>CLADR[k]===h)||''},clBilder=()=>page==='clips'&&clTypeHer()==='bilde';
// Åpner siden med en type, og med ett spill eller et søk når det er bedt om.
const clGaa=(k='',spill=oqSpill,sok='',mer=0)=>{oqSpill=spill;oqSok=sok;oqMer=mer;const h='clips'+(k?'/'+CLADR[k]:'');if(location.hash==='#'+h)draw();else location.hash=h};
// Screenshots og Clips var undersider av Games. Alt som fortsatt peker dit, kommer hit.
const clFane=k=>k==='bilder'||k==='klipp'?(clGaa(k==='bilder'?'bilde':'',''),false):true;
// Navnet på spillet, likt for opptak og skjermbilder.
const clN=new Map,clNavn=n=>{if(!clN.has(n))clN.set(n,medNavn(n).n);return clN.get(n)};
// Alt på siden, det nyeste først. Et skjermbilde har de samme feltene som et opptak, og bildet selv i q.
const clAlt=()=>{clN.clear();return[...oqAlle().filter(oqSkjult()),...sbListe().L.map(q=>({type:'bilde',id:q.id,n:q.n,s:q.t,navn:q.navn,hold:q.f,l:0,b:0,q}))].sort((a,b)=>b.s-a.s)};
const oqAlle=()=>OQU.length?[...OQL||[],...OQU].sort((a,b)=>b.s-a.s):OQL||[],oqFinn=id=>OQL?.find(x=>x.id===id)||OQU.find(x=>x.id===id),oqValgte=()=>(OQL||[]).filter(x=>oqValgt.has(x.id)),oqAlleHold=L=>L.length>0&&L.every(x=>x.hold),oqNavn=x=>x.navn||oqAuto(x)||x.n;
// Et spill som er åpent, også når det ikke er foran.
const oqISpill=()=>!!playing()||!!OQ?.tar||synlige().some(spillApent);
const oqStjerne=x=>x.type==='okt'?x.hold?'Kept. MAYA never deletes it':'Keep it, so MAYA never deletes it':x.hold?'Remove the star':'Add a star';
// På siden til spillet selv sier verken ikonet eller navnet noe nytt. Der står dagen og klokka, og navnet bare når klippet har et eget.
let clEgen=false;const clBunn=(x,navn)=>clEgen&&`<div class="oqtn">${navn?`<b class="el">${esc(navn)}</b><span class="m">${oqTid(x)}</span>`:`<b class="el">${oqTid(x)}</b>`}</div>`;
const clBilde=x=>`<div class="oqt" data-clb="${x.id}"><div class="oqtb"><button class="oqb" data-do="sbapne" data-id="${x.id}" data-sb="${x.id}" aria-label="${esc(sbNavn(x.q))}"><i>${ic(x.q.sky?'globe':'image')}</i><span>${ic('image')}</span>${sbNyFra!==null&&x.s>sbNyFra?'<span class="sbny">New</span>':''}</button><button class="oqst" data-do="sbhjerte" data-id="${x.id}" aria-pressed="${!!x.hold}" aria-label="Star">${ic('star')}</button><button class="oqme" data-do="clbmeny" data-id="${x.id}" aria-haspopup="menu" aria-label="More">${ic('ellipsis')}</button></div>${clBunn(x,x.navn||'')||`<div class="oqtn">${spillIko(medNavn(x.n))}<b class="el">${esc(x.navn||visX(x.q))}</b><span class="m">${sbKlokke(x.s)}</span></div>`}</div>`;
// Det viktigste i økten, som ett merke på bildet: hvor mange kamper som er lest. Er ingenting lest, står det ikke noe.
let clK=[],clKM=new Map,clLest={};const clKamper=()=>{if(clK[0]!==svK||clK[1]!==gkL){clK=[svK,gkL];clKM=new Map;for(const k of[...svK,...gkL.filter(e=>e.type==='kamp')])clKM.set(k.id,(clKM.get(k.id)||0)+1)}return clKM},clTing=x=>{const D=clDeler(x),m={...clLest[D.find(y=>clLest[y.id]?.d)?.id]},P=D.map(y=>clLest[y.id]?.p).filter(Number.isInteger),n=add(D.map(y=>clKamper().get(y.id)||0));if(P.length)m.p=add(P);return[...(m.d?[['circle-check','','dailies done']]:[]),...(n?[['swords',nf(n),fl(n,'fight')]]:[]),...(Number.isInteger(m.p)?[['sparkles',m.p?nf(m.p):'',m.p?fl(m.p,'pull'):'pulls']]:[])]},clMerke=x=>{const n=clDeler(x).length,T=[...(n>1?[['layers',n+' parts']]:[]),...clTing(x)];return T.length?`<em>${T.map(([i,n])=>`<span>${ic(i)}${n}</span>`).join('')}</em>`:''};
// Navnet på en hel økt du ikke har gitt navn selv: en karakter du fikk den dagen, det beste resultatet, bossen, og ellers dagens oppgaver. Bare det som er lest i den økta.
let clAK=[],clAM=new Map;const oqAuto=x=>{
  if(x.type!=='okt')return'';const K=[svK,gkL,gkE,clLest];if(K.some((k,i)=>k!==clAK[i])){clAK=K;clAM=new Map}if(clAM.has(x.id))return clAM.get(x.id);let n='';const fikk=[...new Set(gkL.filter(e=>e.type==='fikk'&&e.id===x.id&&e.d.dag===key(x.s)).map(e=>e.k))];
  const S=(SVSPILL.test(x.n)?svData(x.n)?.K||[]:[]).filter(k=>k.id===x.id),best=S.filter(k=>k.sum>0).sort((a,b)=>b.sum-a.sum)[0],abyss=gkE.filter(e=>e.id===x.id&&e.k==='Spiral Abyss'&&e.d.etasje>0&&e.d.kammer>0).sort((a,b)=>b.d.etasje-a.d.etasje||b.d.kammer-a.d.kammer)[0],boss=S.filter(k=>k.mot).sort((a,b)=>b.skade-a.skade)[0];
  if(fikk.length)n='Got '+(fikk.length>2?`${fikk[0]} and ${fikk.length-1} more`:fikk.join(' and '));else if(best)n=`${best.modus||best.runde||best.hva}, ${nf(best.sum)}`;else if(abyss)n=`Spiral Abyss, floor ${abyss.d.etasje}-${abyss.d.kammer}`;else if(boss)n=boss.mot;else if(clLest[x.id]?.d)n=SVSPILL.test(x.n)?'Daily Training':'Dailies';
  clAM.set(x.id,n);return n};
// Hvor i øktene MAYA så hver karakter: på sidene i spillet og i kampene. Steder tettere enn et minutt er det samme.
let clFK=[],clFM=new Map;function clFolk(){
  if(clFK[0]===svK&&clFK[1]===gkL&&clFK[2]===svF)return clFM;clFK=[svK,gkL,svF];clFM=new Map;const legg=(id,navn,t)=>{if(typeof navn!=='string'||!navn||!Number.isFinite(t))return;const M=clFM.get(id)||clFM.set(id,new Map).get(id);(M.get(navn)||M.set(navn,[]).get(navn)).push(Math.max(0,t))};
  for(const k of svK)for(const i of new Set([...k.lag.map(x=>x.id),...k.angrep.map(a=>a.hvem)]))if(i)legg(k.id,svFolk(i),k.t);
  for(const e of gkL)if(e.type==='kamp'){for(const n of Array.isArray(e.d.lag)?e.d.lag:[])legg(e.id,n,e.t)}else if(/^(karakter|vaapen|talenter|constellation|affinitiv|artifakter|relikk|stats)$/.test(e.type))legg(e.id,e.d.hvem||e.k.split(' | ')[0],e.t);
  for(const M of clFM.values())for(const[n,T]of M)M.set(n,T.sort((a,b)=>a-b).filter((t,i,A)=>!i||t-A[i-1]>60));return clFM}
// Det du søker etter, som navnet på en karakter i denne økten. Hvert ord må begynne et ord i navnet.
function clSett(x){const o=likt2(oqSok);if(!o.length||o.join('').length<2)return null;let b=null;for(const[n,T]of clFolk().get(x.id)||[]){const N=likt2(n);if(o.every(w=>N.some(v=>v.startsWith(w)))&&(!b||T.length>b.T.length))b={n,T}}return b}
const likt2=t=>t.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean),clSettRad=x=>{let s=oqSok&&clSett(x);if(s&&x.ku){const T=s.T.filter(t=>oqTil(x,t)!==null);s=T.length?{...s,T}:null}return s?`<div class="oqsett"><button data-do="oqfra" data-id="${x.id}|${Math.round(s.T[0]*10)/10}" aria-label="Watch ${esc(s.n)} at ${oqLen(s.T[0])}, ${esc(oqNavn(x))}, ${oqTid(x)}">${ic('play')}<span class="el">${esc(s.n)} at ${oqLen(s.T[0])}</span></button>${s.T.length>1?`<span class="m">and ${nf(s.T.length-1)} more</span>`:''}</div>`:''};
// Om klippet er trygt i skyen, som et lite merke. Uten skyen, og for økter uten stjerne, står det ingenting.
const clSkyInni=x=>{const s=kvSky(x),p=/(\d+)%/.exec(s);return s?ic('cloud')+(s==='In the cloud'?ic('check'):p?p[0]:s==='No room in the cloud'?'No room':'Waiting'):''},clSky=x=>`<u class="oqsky" data-sky="${x.id}">${clSkyInni(x)}</u>`,clSkyNy=()=>{for(const e of document.querySelectorAll('.oqsky')){const x=oqFinn(e.dataset.sky);if(!x)continue;const h=clSkyInni(x);if(clSkySist.get(e)!==h){clSkySist.set(e,h);e.innerHTML=h}}},clSkySist=new WeakMap;
/* ---------- Økter som hører sammen ---------- */
// Samme spill igjen innen ti minutter er samme økt, som i Time and stats. Filene røres ikke. Den første delen står for alle, og «Split» deler dem igjen, på denne PC-en.
// Hvor tett de må ligge, følger valget i Settings (samleGrense i oktsamle.js, 0 er av), når det finnes.
const klNaer=()=>typeof samleGrense==='function'?samleGrense():6e5;let klDelt=(()=>{try{const a=JSON.parse(localStorage.getItem('altmulig-kldelt'));return new Set(Array.isArray(a)?a:[])}catch{return new Set}})(),clDM=new Map;
const klKjeder=(L,alle)=>{const P=new Map,K=[],G=klNaer();for(const x of L.filter(x=>x.type==='okt'&&!x.u).sort((a,b)=>a.s-b.s)){const n=clNavn(x.n),k=P.get(n),f=k?.at(-1),d=f?x.s-f.s-oqHel(f)*1e3:1/0;if(G>0&&d<G&&(alle||!klDelt.has(x.id)))k.push(x);else{const ny=[x];P.set(n,ny);K.push(ny)}}return K};
const clSkjot=L=>{clDM=new Map;const bort=new Map;for(const k of klKjeder(L))if(k.length>1){clDM.set(k[0].id,k);for(const x of k.slice(1))bort.set(x.id,k[0])}return[bort.size?L.filter(x=>!bort.has(x.id)):L,bort]};
// Delene på kortet slik det vises, og alle delene av økta uansett hva som vises.
const clDeler=x=>clDM.get(x.id)||[x],klDelene=(x,alle)=>x.type==='okt'&&!x.u&&klKjeder((OQL||[]).filter(oqSkjult()),alle).find(k=>k.some(y=>y.id===x.id))||[x],klSkriv=()=>{try{localStorage.setItem('altmulig-kldelt',JSON.stringify([...klDelt].slice(-300)))}catch{}};
// Det som står på kortet: navnet, lengden og hvor du slapp, regnet over alle delene.
const klKort=x=>{const D=clDeler(x),i=D.findLastIndex(y=>kvStedFor(y)),l=add(D.map(y=>y.l));return{D,l,navn:D.find(y=>y.navn)?.navn||D.map(oqAuto).find(Boolean)||x.n,sted:i<0?0:add(D.slice(0,i).map(y=>y.l))+kvStedFor(D[i]),del:D[Math.max(0,i)],hold:D.every(y=>y.hold)}};
const klNeste=x=>{const D=klDelene(x);return D[D.findIndex(y=>y.id===x.id)+1]};
const oqRute=x=>{if(x.type==='bilde')return clBilde(x);const okt=x.type==='okt',v=oqValgt.has(x.id),K=klKort(x);return`<div class="oqt${okt?' to':''}${x.u?' sky':''}${v?' valgt':''}" data-oqt="${x.id}"><div class="oqtb"><button class="oqb" data-do="oqvis" data-id="${x.id}" data-oq="${x.id}" aria-label="Watch ${esc(K.navn)}, ${K.navn!==x.n?esc(vis(x.n))+', ':''}${okt?'whole session, ':''}${K.D.length>1?K.D.length+' parts, ':''}${oqTid(x)}${okt?clTing(x).map(t=>', '+t[2]).join(''):''}${x.u?', only in the cloud':kvSky(x)?', '+kvSky(x).toLowerCase():''}"><i>${ic('video')}</i><span>${x.u?ic('cloud'):okt?'':ic('scissors')}${K.sted?dur((K.l-K.sted)/60)+' left':okt&&K.l>59?dur(K.l/60):oqLen(K.l)}</span>${K.sted?`<u class="oqigj" style="--p:${(K.sted/K.l*100).toFixed(1)}%"></u>`:''}${okt?clMerke(x):''}${x.u?'':clSky(x)}</button>${x.u?'':`<button class="oqkr" role="checkbox" aria-checked="${v}" data-do="oqkryss" data-id="${x.id}" aria-label="Select ${esc(oqNavn(x))}, ${oqTid(x)}">${ic('check')}</button>`}<button class="oqst" data-do="oqhold" data-id="${x.id}" aria-pressed="${K.hold}" aria-label="${okt?'Keep':'Star'}"${okt?` title="${oqStjerne(x)}"`:''}>${ic('star')}</button><button class="oqme" data-do="oqmeny" data-id="${x.id}" aria-haspopup="menu" aria-label="More">${ic('ellipsis')}</button></div>${clBunn(x,K.navn===x.n?'':K.navn)||`<div class="oqtn">${spillIko(medNavn(x.n))}<b class="el">${esc(K.navn)}</b>${clNaar(x)}</div>`}${clSettRad(K.D.find(y=>oqSok&&clSett(y))||x)}</div>`};
// Sessions samles uke for uke, og måned for måned når de er eldre enn to hele måneder (Mathias valgte A 2.1.2027, kl-tett). Nøkkelen er den første dagen i gruppen. Uka som krysser grensen, begynner på den første i måneden.
const clUkeFra=()=>{const d=new Date;return key(new Date(d.getFullYear(),d.getMonth()-2,1))},clUke=t=>{const k=key(t),g=clUkeFra();if(k<g)return k.slice(0,7)+'-01';const m=mandag(t);return m<g?g:m};
const clUkeNavn=k=>{
  const nå=new Date,a=from(k);if(k<clUkeFra())return fmt(a,{month:'long',...(a.getFullYear()===nå.getFullYear()?{}:{year:'numeric'})});
  const m=mandag(a);if(m===mandag(nå))return'This week';if(m===mandag(new Date(nå.getFullYear(),nå.getMonth(),nå.getDate()-7)))return'Last week';
  const f=from(m),b=new Date(f.getFullYear(),f.getMonth(),f.getDate()+6),B=fmt(b,{day:'numeric',month:'long'});return key(b)===k?B:`${fmt(a,a.getMonth()===b.getMonth()?{day:'numeric'}:{day:'numeric',month:'long'})} to ${B}`};
// Dagen på økta: «Today», «Yesterday» og så «Thu 31». Klokkeslettet kommer når du peker, eller når økta har fokus.
const clDagKort=t=>{const d=sbDag(t);return/^(today|yesterday)$/.test(d)?stor1(d):`${fmt(t,{weekday:'short'})} ${fmt(t,{day:'numeric'})}`},clNaar=x=>oqType==='okt'?`<span class="m klud"><i>${clDagKort(x.s)}</i><i aria-hidden="true">${sbKlokke(x.s)}</i></span>`:`<span class="m">${sbKlokke(x.s)}</span>`;
const oqDagNavn=t=>{const d=sbDag(t,true);return/^(today|yesterday)$/.test(d)?stor1(d):`${fmt(t,{weekday:'long'})} ${d}`};
// Hver dag begynner med det du har lagret selv, og så kommer øktene. Begge de nyeste først.
// Vises alt, ligger klippene sammen med økta de kom fra, og dagen er dagen økta begynte. Resten står for seg selv etterpå.
let clHor=new Map;const clSaml=()=>!oqType,clDag=x=>{const o=clHor.get(x.id);return oqType==='okt'?clUke(x.s):key(o?o.s:x.s)};
function clSamlet(A){
  const[L,bort]=clSkjot(A),S=A.filter(x=>x.type==='okt'),N=new Map;for(const o of S){const k=clNavn(o.n);(N.get(k)||N.set(k,[]).get(k)).push(o)}const B=new Map(S.map(o=>[o.id,[]])),D=new Map;
  for(const x of L)if(x.type==='klipp'){const t=x.s+x.l*500,o=N.get(clNavn(x.n))?.find(o=>t>=o.s&&t<=o.s+oqHel(o)*1e3);if(o){const e=bort.get(o.id)||o;clHor.set(x.id,e);B.get(e.id).push(x)}}
  for(const x of L){const k=clDag(x);(D.get(k)||D.set(k,[[],[]]).get(k))[x.type==='okt'?0:1].push(...(x.type==='okt'?[x,...B.get(x.id)]:clHor.has(x.id)?[]:[x]))}return[...D].sort((a,b)=>a[0]<b[0]?1:-1).flatMap(([,X])=>X.flat())}
const clOrden=L=>{clHor=new Map;if(clSaml())return clSamlet(L);const D=new Map;for(const x of clSkjot(L)[0]){const k=key(x.s);(D.get(k)||D.set(k,[[],[]]).get(k))[x.type==='okt'?1:0].push(x)}return[...D.values()].flat(2)},clAntall=([o,k,b])=>[[o,'session'],[k,'clip'],[b,'screenshot']].filter(x=>x[0]).map(x=>fl(...x)).join(', ');
const clGrupper=X=>{const G=[];for(const x of X){const o=x.type==='okt'?x:clHor.get(x.id);if(o&&G.at(-1)?.o===o)G.at(-1).L.push(x);else G.push({o,L:[x]})}return G.map(g=>g.o?`<div class="oqgru" data-gr="${g.o.id}">${g.L.map(oqRute).join('')}</div>`:oqRute(g.L[0])).join('')};
// Overskriften teller hele dagen, også det som ikke er tegnet ennå.
function oqDager(L,O=clOrden(L)){
  const D=new Map,T=new Map;L=O;for(const x of L){const k=clDag(x);(T.get(k)||T.set(k,[0,0,0]).get(k))[['okt','klipp','bilde'].indexOf(x.type)]++}for(const x of L.slice(0,OQBIT*(oqMer+1))){const k=clDag(x);D.has(k)?D.get(k).push(x):D.set(k,[x])}
  return[...D].map(([k,X])=>`<section class="oqdag" data-dag="${k}" style="--k:${clSaml()?add(T.get(k)):Math.max(T.get(k)[0],T.get(k)[1]+T.get(k)[2])}"><h2>${oqType==='okt'?clUkeNavn(k):oqDagNavn((clHor.get(X[0].id)||X[0]).s)}<small>${clAntall(T.get(k))}</small></h2>${clSaml()?`<div class="oqgr saml" data-o="0">${clGrupper(X)}</div>`:[0,1].map(o=>{const Y=X.filter(x=>(x.type==='okt')==o);return Y.length?`${o&&T.get(k)[1]+T.get(k)[2]?'<h3>Sessions</h3>':''}<div class="oqgr" data-o="${o}">${Y.map(oqRute).join('')}</div>`:''}).join('')}</section>`).join('')+(L.length>OQBIT*(oqMer+1)?'<i id="oqmere"></i>':'');
}
const oqPlass=()=>{const b=oqGB(add((OQL||[]).map(x=>x.b))),m=(oq().plass||100)*1e9,over=add((OQL||[]).map(x=>x.b))>m,M=oqGB(m),lik=b.split(' ')[1]===M.split(' ')[1];return`<span class="oqp${over?' full':''}" data-tip="Clips and everything with a star are never deleted by MAYA\nWhen it is full, the oldest whole sessions go first" tabindex="0">${ic('hard-drive')}<span>${lik?`${b.split(' ')[0]}<span class="oqpm"> of ${M.split(' ')[0]}</span> ${M.split(' ')[1]}`:`${b}<span class="oqpm"> of ${M}</span>`}</span>${bar(Math.min(100,add((OQL||[]).map(x=>x.b))/m*100))}</span>`};
const oqTar=()=>OQ?.tar?`<div class="oqtar"><i></i><b class="el">Recording ${esc(vis(OQ.tar.n))}</b><button class="bt" data-do="oqklipp" title="Saves the last ${oqSekN()}">${ic('scissors')}Save a clip</button><button class="bt uten" data-do="oqokt" data-id="${OQ.tar.okt?0:1}">${OQ.tar.okt?'Stop the session':'Record the session'}</button>${OQ.tar.igjen?`<span class="m">${oqIgjen(OQ.tar.igjen)}</span>`:''}</div>`:'';
function oqFilter(A){
  const T=new Map;for(const x of A)T.set(clNavn(x.n),(T.get(clNavn(x.n))||0)+1);if(OQL&&!T.has(oqSpill))oqSpill='';const S=[...T].sort((a,b)=>(a[0]==='Other')-(b[0]==='Other')||b[1]-a[1]||a[0].localeCompare(b[0],'en')).map(x=>x[0]),alle=S.length<=OQIKON+1,V=S.slice(0,alle?OQIKON+1:OQIKON);if(oqSpill&&!V.includes(oqSpill))V[V.length-1]=oqSpill;const R=S.filter(n=>!V.includes(n)),sok=oqType==='bilde'?'Find a screenshot':'Find a clip';
  return`<label class="sfl">${ic('search')}<input class="in" id="oqsok" type="search" value="${esc(oqSok)}" placeholder="${sok}" aria-label="${sok}" autocomplete="off" maxlength="60"></label><div class="ss" role="group" aria-label="Show">${[['','All'],['klipp','Clips'],['bilde','Screenshots'],['okt','Sessions'],['oyeblikk','Moments']].map(([k,n])=>`<button data-do="oqtype" data-id="${k}" aria-pressed="${oqType===k}">${n}</button>`).join('')}</div><button class="bt ikon oqsb" data-do="oqtype" data-id="beholdt" aria-pressed="${oqType==='beholdt'}" aria-label="Starred" title="Starred">${ic('star')}</button>${S.length>1?`<div class="oqsp" role="group" aria-label="Game">${V.map(n=>`<button data-do="oqspill" data-id="${esc(n)}" aria-pressed="${oqSpill===n}" data-tip="${esc(n)}">${spillIko(medNavn(n))}</button>`).join('')}${R.length?sel('oqflere','',[['',`+${R.length}`,true],...R.map(n=>[n,n])],'More games'):''}</div>`:''}<span class="oqf1"></span>`;
}
function oqLinje(A){
  const V=oqValgte();if(V.length){const spill=new Set(V.map(x=>x.n)).size,h=oqAlleHold(V);return`<div class="oqlin valg" id="oqlin" role="toolbar" aria-label="Selected recordings"><button class="bt ikon" data-do="oqingen" aria-label="Clear the selection">${ic('x')}</button><b>${nf(V.length-add([...clDM].filter(([id])=>oqValgt.has(id)).map(([,k])=>k.length-1)))} selected</b><span class="m">${oqGB(add(V.map(x=>x.b)))}</span><span class="oqf1"></span><button class="bt" data-do="oqholdv" aria-pressed="${h}">${ic('star')}Keep</button><button class="bt" data-do="oqmappev" ${spill>1?sperret('Show in folder','Each game has its own folder. Select recordings from one game'):''}>${ic('folder-open')}<span>Show in folder</span></button>${kvtValgt(V)?`<button class="bt" data-do="kvtvalgte">${ic('play')}Watch side by side</button>`:''}<button class="bt oqfare" data-do="oqslettv">${ic('trash-2')}Delete</button></div>`}
  return(OQ?.tar?`<div class="oqlin">${oqTar()}</div>`:'')+(A.length||oqSpill||oqSok||oqType?`<div class="oqlin" id="oqlin">${oqFilter(A)}${OQL?.length?oqPlass():''}</div>`:'');
}
const oqTreffene=(A,L)=>{const O=clOrden(L);return oqMnLinje(L,O)+oqDager(L,O)+(A.length&&!L.length?`<p class="oqav">Nothing matches. <button class="lnk" data-do="oqalle">Show everything</button></p>`:'')};
// Uten opptak i det hele tatt sier siden hvordan du får det første. Er opptak av, står det, og skjermbildene er der likevel.
// Skjermbildene hentes ikke mens et spill er åpent. Da venter ikke siden på dem.
const clBildeKlar=()=>!!SB||!!playing();
const clTom=A=>!oqPaa()?A.some(x=>x.type!=='bilde')||oqType==='bilde'?'':!A.length&&(demo||(OQL||oqFeil)&&clBildeKlar())?tomSide('video','Recording is off','Turn it on, and your clips show up here.','<button class="bt bk" data-do="oqinn">Open Settings</button>'):!A.length&&!demo?empty('Looking for your clips…'):`<p class="oqav">You have disabled recording. Turn it on in <button class="lnk" data-do="oqinn">Settings</button>.</p>`:A.length||oqType==='bilde'?'':OQL?tomSide('video','Nothing here yet',`Press ${oqTast(OQTAST,oq().tast)} while you play`):oqFeil?tomSide('video','Your clips can’t be read right now',esc(stor1(oqFeil))):empty('Looking for your clips…');
function klippside(){
  oqLes();hentSkjerm();oqType=clTypeHer();const A=clAlt(),bilde=oqType==='bilde';sbSett(A.filter(x=>x.q).map(x=>x.q));if(bilde)oqValgt.clear();let kn=own&&!demo?`<button class="bt" data-do="oqapne">${ic('folder-open')}Open folder</button>`:'';
  const L=bilde?[]:oqUtvalg(A);
  kn=sifKnapp(bilde?null:sifK,'clips')+kn;
  // Det som ikke er i listen som vises, er aldri valgt. Ellers kunne Delete ta noe du ikke ser.
  {const I=new Set(L.map(x=>x.id));for(const id of oqValgt)if(!I.has(id))oqValgt.delete(id)}
  oqTegnet=oqTegn();const lin=oqLinje(A),naa=OQ?oqNaa():'';
  if(bilde)return['Clips','',kn,`<div class="oqs">${naa}${lin}</div>${skjermside()}`];
  SBV=L.filter(x=>x.q).map(x=>x.q);SBB=sbBunker(SBV);
  const tom=clTom(A);if(!naa&&!lin&&tom.startsWith('<div class="tms'))return['Clips','',kn,`<section class="oqs">${tom}</section>`];
  return['Clips','',kn,`<div class="oqs${oqValgt.size?' velger':''}">${naa}${lin}${tom}<div id="oqres">${oqInni(A,L)}</div></div>`];
}
/* ---------- Uten å tegne hele siden på nytt ---------- */
const oqPaaSiden=()=>page==='clips'&&!clBilder()&&!!$('oqres');
function oqValgNytt(){
  if(!oqPaaSiden())return;const S=document.querySelector('.oqs'),f=document.activeElement?.closest?.('#oqlin');S.classList.toggle('velger',oqValgt.size>0);
  for(const e of S.querySelectorAll('[data-oqt]')){const v=oqValgt.has(e.dataset.oqt);if(v!==e.classList.contains('valgt')){e.classList.toggle('valgt',v);e.querySelector('.oqkr').setAttribute('aria-checked',v)}}
  for(const e of S.querySelectorAll(':scope>.oqlin'))if(e.id!=='oqlin')e.remove();const m=document.createElement('template');m.innerHTML=oqLinje(clAlt());$('oqlin').replaceWith(m.content);oqTips();if(f)S.querySelector('.oqkr')?.focus({preventScroll:true});
}
// Samme som tegningen gjør for skjermlesere: teksten i boksen er også navnet.
const oqTips=()=>document.querySelectorAll('.oqlin [data-tip]').forEach(e=>e.setAttribute('aria-label',e.dataset.tip));
const oqTom=()=>{if(!oqValgt.size)return;oqValgt.clear();oqAnker='';oqValgNytt()};
function oqLeggTil(){
  if(!oqPaaSiden()||!$('oqmere'))return;oqMer++;const m=document.createElement('template');m.innerHTML=oqDager(oqUtvalg(clAlt()));$('oqmere').remove();
  for(const s of[...m.content.children]){const d=s.dataset.dag&&$('oqres').querySelector(`[data-dag="${s.dataset.dag}"]`);if(!d){$('oqres').append(s);continue}
    for(const ny of s.querySelectorAll('.oqgr')){const g=d.querySelector(`.oqgr[data-o="${ny.dataset.o}"]`);if(g)[...ny.children].forEach((r,i)=>{const h=g.children[i];if(!h)g.append(r);else if(h.dataset.gr)h.append(...[...r.children].slice(h.children.length))});else{const h=ny.previousElementSibling;if(h?.tagName==='H3')d.append(h);d.append(ny)}}}oqTegnet=oqTegn();settOpptak();settSkjerm();
}
// Bildene beholdes som elementer, så de ikke lastes på nytt når siden tegnes.
function oqSettBilde(e){const id=e.dataset.oq,u=OQB.get(id);if(!u||e.querySelector(':scope>img'))return;let b=OQE.get(id);if(!b||b.isConnected){b=new Image;b.alt='';b.decoding='async';b.src=u;OQE.set(id,b)}e.querySelector(':scope>i')?.replaceWith(b)}
function oqEtter(){
  oqMnSett();
  oqSe?.disconnect();oqSe=null;if(oqPek&&!oqPek.v.isConnected)oqStopp();const e=$('oqmere');if(!e)return;const r=faRuller();
  oqSe=new IntersectionObserver(E=>{if(E.some(x=>x.isIntersecting))oqLeggTil()},{root:r===document.scrollingElement?null:r,rootMargin:'900px 0px'});oqSe.observe(e);
}
/* ---------- Linjen med månedene ---------- */
// Linjen langs kanten, når det er mer enn to måneder. En dag (en uke på Sessions) får plass etter hvor høy den er, regnet fra antallet, så dager som ikke er tegnet, også har sitt sted. Går du dit, tegnes alt fram til dagen først.
let oqMn=null,oqMnT=0,oqMnDrar=false;const oqMnDag=k=>oqType==='okt'?clUkeNavn(k):fmt(from(k),{day:'numeric',month:'long',...(k.slice(0,4)===key(Date.now()).slice(0,4)?{}:{year:'numeric'})});
function oqMnLinje(L,O=clOrden(L)){
  const D=new Map;O.forEach((x,i)=>{const k=clDag(x),d=D.get(k)||D.set(k,{k,o:0,a:0,til:0}).get(k);d[x.type==='okt'?'o':'a']++;d.til=i+1});oqMn=null;const M=new Set([...D.keys()].map(k=>k.slice(0,7)));if(M.size<3)return'';
  let tot=0;const R=[...D.values()].map(d=>{const h=70+Math.ceil(d.a/4)*165+(d.o?Math.ceil(d.o/4)*165+(d.a?34:0):0),r={...d,fra:tot,h};tot+=h;return r});oqMn={R,tot};const sett=new Set;
  return`<div class="oqmn"><div id="oqmn" role="slider" tabindex="0" aria-orientation="vertical" aria-label="Go to a month" aria-valuemin="1" aria-valuemax="${R.length}">${R.filter(d=>!sett.has(d.k.slice(0,7))&&sett.add(d.k.slice(0,7))).map(d=>`<span data-m="${d.k.slice(0,7)}" style="top:${(d.fra/tot*100).toFixed(2)}%">${fmt(from(d.k),{month:'short'})}</span>`).join('')}<i></i><b hidden></b></div></div>`;
}
const oqMnPaa=p=>oqMn.R.findLast(d=>d.fra/oqMn.tot<=p)||oqMn.R[0];
// Der du er nå: den øverste dagen som synes, og hvor langt ned i den du er.
function oqMnHer(){
  const e=$('oqmn');if(!e||!oqMn||oqMnDrar)return;const r=faRuller(),topp=(r===document.scrollingElement?0:r.getBoundingClientRect().top)+14,S=document.querySelectorAll('#oqres>.oqdag');let a=0,b=S.length;while(a<b){const m=a+b>>1;S[m].getBoundingClientRect().bottom>topp?b=m:a=m+1}
  const s=S[Math.min(a,S.length-1)],i=oqMn.R.findIndex(d=>d.k===s?.dataset.dag),d=oqMn.R[i];if(!d)return;const q=s.getBoundingClientRect();oqMnMerk(i,(d.fra+Math.max(0,Math.min(.99,(topp-q.top)/q.height))*d.h)/oqMn.tot)}
function oqMnMerk(i,p){const e=$('oqmn'),d=oqMn.R[i];e.style.setProperty('--p',(p*100).toFixed(2)+'%');e.setAttribute('aria-valuenow',i+1);e.setAttribute('aria-valuetext',oqMnDag(d.k));for(const s of e.querySelectorAll('[data-m]'))s.classList.toggle('her',s.dataset.m===d.k.slice(0,7))}
function oqMnTil(d){
  if(OQBIT*(oqMer+1)<d.til+8){oqMer=Math.ceil((d.til+8)/OQBIT)-2;oqLeggTil()}const s=document.querySelector(`#oqres>.oqdag[data-dag="${d.k}"]`);if(!s)return;const r=faRuller();r.scrollTop+=s.getBoundingClientRect().top-(r===document.scrollingElement?0:r.getBoundingClientRect().top)-6;
}
// Navnene som ville stått oppå hverandre, får bare streken.
function oqMnSett(){
  const e=$('oqmn');if(!e)return;{const r=faRuller(),t=r===document.scrollingElement?0:r.getBoundingClientRect().top;e.style.setProperty('--h',Math.round(r.clientHeight-(e.parentElement.getBoundingClientRect().top-t+r.scrollTop))+'px')}const H=e.clientHeight;let f=-99;for(const s of e.querySelectorAll('[data-m]')){const y=parseFloat(s.style.top)/100*H,tett=y-f<20;s.classList.toggle('tett',tett);if(!tett)f=y}oqMnHer();if(e.dataset.klar)return;e.dataset.klar=1;
  const b=e.querySelector('b'),pek=v=>{const r=e.getBoundingClientRect(),p=Math.max(0,Math.min(.9999,(v.clientY-r.top)/r.height)),d=oqMnPaa(p);b.hidden=false;b.textContent=oqMnDag(d.k);b.style.top=p*100+'%';return[d,p]};let sist='',neste=null;
  const gaa=v=>{const[d,p]=pek(v);oqMnMerk(oqMn.R.indexOf(d),p);if(sist===d.k)return;sist=d.k;if(!neste)requestAnimationFrame(()=>{const d=neste;neste=null;if(oqMn?.R.includes(d))oqMnTil(d)});neste=d};
  e.addEventListener('pointerdown',v=>{if(v.button)return;v.stopPropagation();v.preventDefault();e.setPointerCapture(v.pointerId);oqMnDrar=true;sist='';gaa(v)});e.addEventListener('pointermove',v=>oqMnDrar?gaa(v):v.pointerType==='mouse'&&pek(v));
  for(const n of['pointerup','pointercancel'])e.addEventListener(n,()=>{if(!oqMnDrar)return;requestAnimationFrame(()=>{oqMnDrar=false;if(!e.matches(':hover'))b.hidden=true;oqMnHer()})});e.addEventListener('pointerleave',()=>{if(!oqMnDrar)b.hidden=true});
  e.addEventListener('keydown',v=>{const i=+e.getAttribute('aria-valuenow')-1,R=oqMn.R,m=R[i]?.k.slice(0,7),F=R.filter((d,j)=>!j||R[j-1].k.slice(0,7)!==d.k.slice(0,7)),n=F.findIndex(d=>d.k.slice(0,7)===m),d=v.key==='ArrowDown'||v.key==='PageDown'?F[n+1]:v.key==='ArrowUp'||v.key==='PageUp'?F[n-1]:v.key==='Home'?F[0]:v.key==='End'?F.at(-1):null;if(!/^(Arrow(Up|Down)|Page(Up|Down)|Home|End)$/.test(v.key))return;v.preventDefault();v.stopPropagation();if(d){oqMnTil(d);oqMnHer()}});
}
document.addEventListener('scroll',()=>{if(!oqMn||oqMnT||!$('oqmn'))return;oqMnT=requestAnimationFrame(()=>{oqMnT=0;oqMnHer()})},{capture:true,passive:true});
addEventListener('resize',()=>{if($('oqmn'))oqMnSett()});
/* ---------- Videoen når du peker ---------- */
function oqStopp(){clearTimeout(oqPekT);oqPekT=0;const p=oqPek;oqPek=null;if(!p)return;p.v.pause();p.v.removeAttribute('src');p.v.load();p.v.remove();p.s.remove()}
function oqSpillAv(e){
  if(!e.dataset.oq||!e.isConnected||e.closest('.oqt.to')||oqISpill()||document.hidden||$('dlg').open||$('smeny')||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const v=document.createElement('video'),s=document.createElement('s');v.muted=true;v.playsInline=true;v.loop=true;v.disablePictureInPicture=true;v.tabIndex=-1;v.setAttribute('aria-hidden','true');v.src=`app://alt/opptak/${e.dataset.oq}.mp4`;oqPek={v,s};
  v.addEventListener('playing',()=>{if(oqPek?.v===v)e.classList.add('gaar')},{once:true});v.addEventListener('error',()=>{if(oqPek?.v===v)oqStopp()});v.addEventListener('timeupdate',()=>{if(oqISpill())return oqStopp();s.style.width=(v.currentTime/v.duration*100||0)+'%'});e.classList.remove('gaar');e.append(v,s);v.play().catch(()=>{});
}
document.addEventListener('pointerover',e=>{const t=e.target.closest?.('.oqtb');if(t?.contains(e.relatedTarget))return;oqStopp();if(t&&e.pointerType==='mouse')oqPekT=setTimeout(()=>oqSpillAv(t.querySelector('.oqb')),400)});
// En økt åpner ikke videoen når du peker. Seks små bilder fra økten følger musa, og tiden står i hjørnet.
const OQF=new Map;let oqBla=null;
const oqBlaSlutt=()=>{const b=oqBla;oqBla=null;if(!b)return;b.f?.remove();b.s?.remove();if(b.t)b.t.textContent=b.tid},oqBlaVis=()=>{const b=oqBla,u=b&&OQF.get(b.id);if(!u)return;if(!b.f){b.f=document.createElement('b');b.f.className='oqfl';b.f.style.backgroundImage=`url(${u})`;b.s=document.createElement('s');b.t=b.e.querySelector(':scope>span');b.tid=b.t.textContent;b.e.append(b.f,b.s)}b.f.style.backgroundPositionX=Math.min(5,Math.floor(b.p*6))*20+'%';b.s.style.width=b.p*100+'%';b.t.textContent=oqLen(b.p*b.l)};
document.addEventListener('pointermove',e=>{const t=e.pointerType==='mouse'&&e.target.closest?.('.oqt.to .oqtb');if(!t)return oqBlaSlutt();const k=t.querySelector('.oqb'),id=k.dataset.oq,r=t.getBoundingClientRect();
  if(oqBla?.e!==k){oqBlaSlutt();const x=oqFinn(id);if(!x?.bv)return;oqBla={e:k,id,l:x.l,p:0};if(!OQF.has(id)){OQF.set(id,'');desk.fs.readFile('opptakstripe:'+id).then(u=>{if(!/^data:image\/jpeg;base64,/.test(u))return;if(OQF.size>60)OQF.delete(OQF.keys().next().value);const i=new Image;i.src=u;return i.decode().then(()=>{OQF.set(id,u);if(oqBla?.id===id)oqBlaVis()})}).catch(()=>OQF.delete(id))}}
  oqBla.p=Math.max(0,Math.min(.999,(e.clientX-r.left)/r.width));oqBlaVis()});
document.documentElement.addEventListener('pointerleave',oqBlaSlutt);
// Et klipp som er hentet tilbake fra papirkurven, eller flyttet i mappen, skal stå her når du kommer tilbake til MAYA eller til Clips, ikke først etter et minutt.
const oqFrisk=()=>setTimeout(()=>{if(OQL&&oqPaaSiden()&&Math.abs(Date.now()-oqVent)>3e3){oqVent=0;oqLes()}});addEventListener('focus',oqFrisk);addEventListener('hashchange',oqFrisk);
document.addEventListener('pointerdown',()=>oqStopp());document.addEventListener('visibilitychange',()=>document.hidden&&oqStopp());document.documentElement.addEventListener('pointerleave',()=>oqStopp());
// Går du fra listen til et klipp, kommer du tilbake der du var, også når du har sett på flere klipp imens.
let clRull=null,clNed=0;addEventListener('hashchange',e=>{
  const fra=new URL(e.oldURL||location.href).hash,til=location.hash,liste=h=>/^#clips(\/|$)/.test(h),r=clRull;if(liste(fra)&&til.startsWith('#klippvis/')){clRull=[fra,faRuller().scrollTop];return}
  if(til.startsWith('#klippvis/')&&fra.startsWith('#klippvis/'))return;clRull=null;if(r?.[1]&&r[0]===til&&fra.startsWith('#klippvis/')){clNed=r[1];setTimeout(()=>{clNed=0;if(location.hash===til)faRuller().scrollTo({top:r[1],behavior:'instant'})})}});
addEventListener('hashchange',()=>{oqStopp();oqValgt.clear();oqAnker='';if(!/^#(clips|klippvis)\b/.test(location.hash))oqSpill=oqSok=''});
/* ---------- Å velge flere ---------- */
document.addEventListener('click',e=>{oqShift=e.shiftKey},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&oqValgt.size&&oqPaaSiden()&&!$('dlg').open&&!$('smeny')){e.preventDefault();e.stopImmediatePropagation();oqTom()}},true);
// Som i Music: Ctrl og trykk tar med ett til, Shift og trykk alle imellom blant klippene, og Ctrl og A alt i listen som vises.
const clRuten=e=>{if(e.target.closest?.(`.oqst,.oqme,.oqkr,.sbhj,.sbmer,input,textarea${clBilder()&&e.shiftKey?'':',.sbring'}`))return null;if(oqPaaSiden())return e.target.closest?.('.oqt[data-oqt]');const o=clBilder()&&(e.target.closest?.('.sbo')||e.target.closest?.('.sbt')?.querySelector('.sbo'));return o&&SBM.has(o.dataset.bunke)?o:null};
document.addEventListener('mousedown',e=>{if(e.shiftKey&&clRuten(e))e.preventDefault()});
document.addEventListener('click',e=>{const r=(e.ctrlKey||e.metaKey||e.shiftKey)&&clRuten(e);if(!r)return;e.preventDefault();e.stopImmediatePropagation();if(r.dataset.oqt)oqKryss(r.dataset.oqt);else if(e.shiftKey)clTil(r);else{clAnker=r.dataset.bunke;GDO.sbring(r.dataset.bunke)}},true);
// Fra det siste du valgte og hit, i rekkefølgen på skjermen. Er ingenting valgt ennå, velges bare dette.
let clAnker='';document.addEventListener('click',e=>{const o=e.target.closest?.('.sbring');if(o&&clBilder())clAnker=o.dataset.id},true);
function clTil(r){
  const R=[...document.querySelectorAll('.sbw .sbo[data-bunke]')].filter(e=>SBM.has(e.dataset.bunke)),t=R.indexOf(r),f=sbValgt.size?R.findLastIndex(e=>e.dataset.bunke===clAnker):-1,a=f<0?t:Math.min(f,t),b=f<0?t:Math.max(f,t);
  for(const e of R.slice(a,b+1))for(const x of SBM.get(e.dataset.bunke))sbValgt.add(x.id);clAnker=r.dataset.bunke;sbMerk();
}
function clAlle(){
  if(clBilder()){
    if(!document.querySelector('.sbg .sbring')||!SBV.length)return false;
    // Månedene som er foldet sammen, åpnes først, så du ser alt som blir valgt.
    const F=[...document.querySelectorAll('[data-do=sballe].sbmer')].map(b=>b.dataset.id);if(F.length){for(const id of F)sbAlle.add(id);draw()}for(const x of SBV)sbValgt.add(x.id);sbMerk();return true}
  const L=oqPaaSiden()?oqUtvalg(clAlt()).filter(x=>!x.q):[];if(!L.length)return false;for(const x of L)oqValgt.add(x.id);oqAnker=L[0].id;oqValgNytt();return true;
}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==='a'&&page==='clips'&&!$('smeny')&&!$('dlg').open&&!e.target.closest?.('input,textarea,select,[contenteditable]')&&clAlle())e.preventDefault()});
document.addEventListener('change',e=>{if(e.target.id==='oqflere'&&e.target.value)KSDO.oqspill(e.target.value)});
function oqKryss(id){
  const L=clOrden(oqUtvalg(clAlt())).filter(x=>!x.q),i=L.findIndex(x=>x.id===id),a=oqShift?L.findIndex(x=>x.id===oqAnker):-1;if(i<0)return;
  const D=clDeler(L[i]),ut=oqValgt.has(id);if(a>=0)for(const x of L.slice(Math.min(a,i),Math.max(a,i)+1))for(const y of clDeler(x))oqValgt.add(y.id);else for(const y of D)ut?oqValgt.delete(y.id):oqValgt.add(y.id);oqAnker=id;oqValgNytt();
}
// Stjernen på ett eller flere. Bare de som ble lagret, endres.
async function oqHold(L,v){
  let feil=null;for(const x of L)if(!!x.hold!==!!v)try{await desk.fs.writeFile('opptakhold:',`${x.id}|${v?1:0}`);x.hold=v?1:0}catch(e){feil=e}
  kvSkyNy();clSkyNy();
  oqVent=Date.now();if(feil)say('Couldn’t change it: '+grunn(feil));if(!oqPaaSiden()||oqType==='beholdt')return draw();
  for(const x of L){for(const b of document.querySelectorAll(`.oqst[data-id="${x.id}"]`)){b.setAttribute('aria-pressed',!!x.hold);if(x.type==='okt')b.title=oqStjerne(x)}}if(oqValgt.size)oqValgNytt();
}
/* ---------- Free up space: de største øktene uten stjerne ---------- */
// Ingenting er krysset av når vinduet åpnes. Økter som ikke er lest ennå, også de MAYA ikke fikk til, er ikke med.
let clRydd=null;const clRyddNytt=()=>{const V=clRydd.filter(x=>$('dlg').querySelector(`[data-ry="${x.id}"]`)?.checked),k=$('ryslett'),sky=!!$('skyogsaa')?.checked;k.disabled=!V.length;k.textContent=V.length?`Delete ${nf(V.length)}, free ${oqGB(add(V.map(x=>x.b)))}`:'Delete';$('dlg').querySelector('.skyha')?.remove();skyKryss(V.map(x=>x.id));if(sky&&$('skyogsaa'))$('skyogsaa').checked=true;return V};
async function clRyddApne(){
  let U;try{await oqLes();U=new Set(JSON.parse(await desk.fs.readFile('lestkontroll:','utf8')).filter(x=>x.st==='venter'||x.st==='stopp').map(x=>x.id))}catch(e){return say('The recordings can’t be read right now. '+stor1(grunn(e)))}
  const S=oqSkjult();clRydd=(OQL||[]).filter(x=>x.type==='okt'&&!x.hold&&!U.has(x.id)&&S(x)).sort((a,b)=>b.b-a.b);if(!clRydd.length)return say('There are no sessions to delete. Starred ones, and those MAYA hasn’t read yet, aren’t listed.');
  $('dlg').innerHTML=`<div class="f clry"><h2>Free up space</h2>${kryss}<div class="clryl" tabindex="0">${clRydd.map(x=>`<label><input type="checkbox" data-ry="${x.id}"><span class="oqb" data-oq="${x.id}"><i>${ic('video')}</i></span><span class="clryn"><b class="el">${esc(x.navn||vis(medNavn(x.n).n))}</b><span class="m">${oqTid(x)}, ${x.l>59?dur(x.l/60):oqLen(x.l)}</span></span><b>${oqGB(x.b)}</b></label>`).join('')}</div><div class="end"><span class="m">Goes to the Recycle Bin</span><button type="button" class="bt" data-do="close">Cancel</button><button type="button" class="bt red" id="ryslett" data-do="clryddja" disabled>Delete</button></div></div>`;
  $('dlg').querySelector('.clryl').onchange=clRyddNytt;if(!$('dlg').open)$('dlg').showModal();$('dlg').querySelector('[data-ry]').focus({preventScroll:true});
  for(const b of $('dlg').querySelectorAll('[data-oq]'))OQB.has(b.dataset.oq)?oqSettBilde(b):OQK.push(b.dataset.oq);oqKjor()}
async function oqSlettFlere(){
  const sky=skyOgsaa();$('dlg').close();const V=oqValgte(),bort=[],borte=[];let feil=null;
  // Mange tar tid. De er ikke valgt lenger mens de slettes, så et nytt trykk ikke sletter dem en gang til. Det som ikke gikk, blir valgt igjen.
  oqTom();if(V.length>9)say(`Deleting ${nf(V.length)} recordings…`);for(const x of V)try{await desk.fs.writeFile('opptakslett:',x.id);bort.push(x.id)}catch(e){/no such recording/.test(e.message)?bort.push(x.id):/FRAKOBLET/.test(e.message)?borte.push(x):feil=e}
  if(feil&&!borte.length)for(const x of V)if(!bort.includes(x.id))oqValgt.add(x.id);
  if(sky)skySlett(bort);OQL=OQL.filter(x=>!bort.includes(x.id));for(const id of bort)oqValgt.delete(id);oqVent=Date.now();glBort();draw();if(feil)say(`Couldn’t delete ${fl(V.length-bort.length-borte.length,'recording')}: ${grunn(feil)}`);else if(bort.length)say(`${fl(bort.length,'recording')} deleted.`);
  if(borte.length){oqValgt=new Set(borte.map(x=>x.id));draw();bekreft('The disk or folder isn’t there',`MAYA can’t delete ${borte.length===1?'one of the files':`${nf(borte.length)} of the files`} now. You can still remove ${borte.length===1?'it':'them'} from Clips. If the disk comes back, the files are still on it.`,'Remove from Clips','oqglemv')}
}
async function oqGlemFlere(){
  $('dlg').close();const V=oqValgte(),bort=[];let feil=null;for(const x of V)try{await desk.fs.writeFile('opptakglem:',x.id);bort.push(x.id)}catch(e){feil=e}
  OQL=OQL.filter(x=>!bort.includes(x.id));for(const id of bort)oqValgt.delete(id);oqVent=Date.now();glBort();draw();say(feil?'Couldn’t remove all of them: '+(/TILKOBLET/.test(feil.message)?'the disk is back. Use Delete instead.':grunn(feil)):`${fl(bort.length,'recording')} removed from Clips.`);
}
function oqMeny(id){
  const x=oqFinn(id),b=document.querySelector(`.oqme[data-id="${id}"]`);if(!x||!b)return;const r=b.getBoundingClientRect();oqStopp();
  if(x.u)return meny([`${oqVar(x.l)}, ${oqGB(skyB(x))}`,OQS.ned?.[id]===undefined?['download','Get it back',()=>skyHent(id)]:['x','Stop getting it back',()=>skyAvbryt(id)],null,['trash-2','Delete',()=>OQDO.oqslett(id),{fare:true}]],r.left,r.bottom+4);
  const D=clDeler(x),igjen=D.length<2&&klDelene(x,true);if(D.length>1)return meny([`${oqVar(add(D.map(y=>y.l)))}, ${oqGB(add(D.map(y=>y.b)))}`,['folder-open','Show in folder',()=>OQDO.oqmappe(id)],['scissors',`Split into ${D.length} parts`,()=>{for(const y of D.slice(1))klDelt.add(y.id);klSkriv();draw()}],null,['trash-2','Delete',()=>{bekreft('Delete this session?',`${klKort(x).navn}, ${oqTid(x)}. All ${D.length} parts go to the Recycle Bin.`,'Delete','klslettja',D.map(y=>y.id).join('|'));skyKryss(D.map(y=>y.id))},{fare:true}]],r.left,r.bottom+4);
  meny([`${oqVar(x.l)}, ${oqGB(x.b)}`,...(igjen.length>1?[['layers','Join the parts',()=>{for(const y of igjen)klDelt.delete(y.id);klSkriv();draw()}]]:[]),['folder-open','Show in folder',()=>OQDO.oqmappe(id)],['download','Copy to share',()=>OQDO.oqdel(id)],...(kvkKan(x)?[['scissors','Keep the best parts',()=>kvkApne(x)]]:[]),null,['trash-2','Delete',()=>OQDO.oqslett(id),{fare:true}]],r.left,r.bottom+4);
}
const oqFiltrer=()=>{oqMer=0;oqValgt.clear();draw()};
// Et sted i et opptak: [id, sekund]. Er økta borte, men den delen av den beholdt, er det klippet som gjelder. Ellers null.
const oqStedI=(id,t)=>{if(!OQL)return[id,t];const o=OQL.find(x=>x.id===id);if(o){const n=oqTil(o,t);return n===null?null:[id,n]}for(const x of OQL){if(x.fra?.[0]!==id)continue;let p=0;for(const[a,b]of x.bi||[[x.fra[1],x.fra[1]+x.l]]){if(+t>=a-3&&+t<=b)return[x.id,p+Math.max(0,+t-a)];p+=b-a}}return null},oqDekk=(id,t)=>oqStedI(id,t)||[id,0];
/* ---------- Moments: hver kamp og hvert trekk fra alle øktene ---------- */
// Bitene er de samme som «Keep the best parts» og ryddingen beholder (kvkDeler i klippvis.js), så lengden på kortet er det som blir liggende. Er økta ryddet, ligger biten i et beholdt klipp, og da gjelder tiden der. Finnes økta fortsatt, vises den bare derfra.
const MOMANT=12;let momAlle=new Set,momK=[],momL=[];
function momData(){
  const K=[svK,gkL,clLest,OQL];if(K.every((k,i)=>k===momK[i]))return momL;momK=K;momL=[];const I=new Set((OQL||[]).map(x=>x.id)),sett=new Set;
  for(const x of OQL||[]){const f=x.fra;if(x.type==='okt')for(const d of kvkDeler(x))momL.push({...d,x});else if(Array.isArray(f)&&!I.has(f[0]))for(const d of kvkDeler({...x,id:f[0],type:'okt',l:f[1]+x.l+1})){const k=f[0]+'|'+d.i+'|'+d.t;if(d.a<f[1]-3||d.b>f[1]+x.l+3||sett.has(k))continue;sett.add(k);momL.push({...d,a:Math.max(0,d.a-f[1]),b:Math.min(x.l,d.b-f[1]),t:Math.max(0,d.t-f[1]),...(d.m===undefined?{}:{m:Math.max(0,d.m-f[1])}),x})}}
  return momL.sort((a,b)=>b.x.s+b.a*1e3-a.x.s-a.a*1e3)}
const momTreff=()=>{const S=oqSkjult(),o=oqSok.toLowerCase().split(/\s+/).filter(Boolean);return momData().filter(({x,n})=>S(x)&&(!oqSpill||clNavn(x.n)===oqSpill)&&(!o.length||(t=>o.every(w=>t.includes(w)))(`${n} ${x.n} ${medNavn(x.n).n}`.toLowerCase())))};
const momRute=d=>{const x=d.x,r=s=>Math.round(s*10)/10,t=x.s+d.a*1e3,l=oqLen(d.b-d.a),n=vis(medNavn(x.n).n);return`<div class="oqt"><div class="oqtb"><button class="oqb" data-do="momspill" data-id="${x.id}|${r(d.a)}|${r(d.b)}" data-oq="${x.id}|${r(d.m??(d.a+d.b)/2)}" aria-label="Watch ${esc(d.n)}, ${esc(n)}, ${stor1(sbDag(t))}, ${sbKlokke(t)}, ${l}"><i>${ic('video')}</i><span>${ic(d.i)}${l}</span></button><button class="oqst" data-do="oqhold" data-id="${x.id}" aria-pressed="${!!x.hold}" aria-label="Star on the ${x.type==='okt'?'session':'clip'}" title="${oqStjerne(x)}">${ic('star')}</button></div><div class="oqtn">${spillIko(medNavn(x.n))}<b class="el">${esc(d.n)}</b><span class="m">${stor1(sbDag(t))}</span></div></div>`};
function momSide(){
  const A=momData(),L=momTreff();if(!L.length)return A.length&&(oqSok||oqSpill)?`<p class="oqav">Nothing matches. <button class="lnk" data-do="momalt">Show everything</button></p>`:OQL?`<div class="tms"><b>No moments yet</b><p>Fights and pulls appear here when a session has been read</p></div>`:'';
  return[['swords','Fights'],['sparkles','Pulls']].map(([i,navn])=>{const G=L.filter(d=>d.i===i);if(!G.length)return'';const n=i==='sparkles'&&G.every(d=>d.v)?add(G.map(d=>d.v)):G.length,o=new Set(G.map(d=>d.x.fra?.[0]||d.x.id)).size,alle=momAlle.has(i);return`<section class="oqdag mom"><h2>${navn}<small>${nf(n)} in ${fl(o,'session')}</small>${G.length>MOMANT?`<button class="lnk" data-do="momalle" data-id="${i}" aria-expanded="${alle}">${alle?'Show fewer':'See all'}</button>`:''}</h2><div class="oqgr">${(alle?G:G.slice(0,MOMANT)).map(momRute).join('')}</div></section>`}).join('')}
const oqInni=(A,L)=>oqType==='oyeblikk'?momSide():oqTreffene(A,L);
const KSDO={momspill:k=>{const[id,a,b]=k.split('|');if(!oqFinn(id))return say('It isn’t here any more.');kvFra=Math.max(.01,+a);kvStopp={id,a:+a,b:+b};oqVis(id)},momalt:()=>{oqSpill='';oqSok='';draw()},
  momalle:i=>{momAlle.has(i)?momAlle.delete(i):momAlle.add(i);draw();document.querySelector(`[data-do=momalle][data-id=${i}]`)?.focus({preventScroll:true})},oqspill:n=>{oqSpill=oqSpill===n?'':n;sbBunke='';sbAlle.clear();oqFiltrer()},oqtype:k=>{oqValgt.clear();clGaa(oqType===k?'':k,oqSpill,oqSok)},oqalle:()=>{sifK=null;clGaa('','')},clbmeny:id=>{const x=sbFinn(id),r=document.querySelector(`.oqme[data-id="${id}"]`)?.getBoundingClientRect();if(x&&r)meny(sbPunkter(x),r.left,r.bottom+4)},oqkryss:oqKryss,oqingen:oqTom,oqmeny:oqMeny,
  // Er noe valgt, fortsetter et trykk på bildet valget.
  // Rett til et sted i opptaket, som «id|sekund». Tre sekunder før, så du ser hvordan det begynte.
  oqfra:k=>{const[id,t]=oqDekk(...k.split('|'));kvFra=Math.max(0,+t-3)||0;oqVis(id)},
  oqvis:id=>oqValgt.size&&oqPaaSiden()?oqKryss(id):oqVis(oqPaaSiden()&&clDM.has(id)?klKort(oqFinn(id)).del.id:id),klslettja:id=>{oqValgt=new Set(id.split('|'));oqSlettFlere()},
  oqhold:id=>{const x=oqFinn(id);if(!x)return;const D=!oqPaaSiden()?klDelene(x):oqType==='oyeblikk'?[x]:clDeler(x);oqHold(D,!oqAlleHold(D))},oqholdv:()=>{const V=oqValgte();oqHold(V,!oqAlleHold(V))},
  oqmappev:()=>oqGjor('opptakvis:',oqValgte()[0].id,'Couldn’t find it').catch(()=>{}),
  oqslettv:()=>{const V=oqValgte(),o=V.filter(x=>x.type==='okt').length,n=V.length;bekreft(n===1?o?'Delete this session?':'Delete this clip?':`Delete ${nf(n)} recordings?`,`${n===1?`${oqNavn(V[0])}, ${oqTid(V[0])}. `:o?`${o===n?'All of them are whole sessions':`${fl(o,'whole session')} ${o===1?'is':'are'} included`}. `:''}${oqGB(add(V.map(x=>x.b)))} goes to the Recycle Bin.`,n===1?'Delete':`Delete ${nf(n)}`,'oqslettvja');skyKryss(V.map(x=>x.id))},
  oqslettvja:oqSlettFlere,clrydd:clRyddApne,clryddja:()=>{const V=clRyddNytt();if(!V.length)return;oqValgt=new Set(V.map(x=>x.id));oqSlettFlere()},oqglemv:oqGlemFlere};
document.addEventListener('input',e=>{if(e.target.id!=='oqsok'||e.isComposing||clBilder())return;oqSok=e.target.value;oqMer=0;if(!$('oqres'))return;const A=clAlt(),L=oqUtvalg(A);oqTegnet=oqTegn();SBV=L.filter(x=>x.q).map(x=>x.q);SBB=sbBunker(SBV);$('oqres').innerHTML=oqInni(A,L);settOpptak();settSkjerm()});
/* ---------- Stripen på siden for et spill ---------- */
// De nyeste klippene, øktene og bildene fra spillet på én rad. See all åpner Clips med bare dette spillet.
const CLSTRIPE=12; // Hvor mange som synes, står i klipp.css: én rad.
function clStripe(x){
  if(!own&&!demo)return'';oqLes();const N=clNavn(x.n),L=clAlt().filter(y=>clNavn(y.n)===N);if(!L.length)return'';
  return`<section class="cls">${hdr(`Clips and screenshots<small>${nf(L.length)}</small>`,'',`<button class="bt" data-do="clalle">See all</button>`)}<div class="oqgr">${clSkjot(L)[0].slice(0,CLSTRIPE).map(oqRute).join('')}</div></section>`;
}
KSDO.clalle=()=>clGaa('',clNavn(medNavn(sideNavn).n));
