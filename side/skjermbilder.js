/* Screenshots: alle skjermbildene på ett sted. Settes inn foran start.js av build.py. */
// Hovedprogrammet gir [id, kilde, hint, tid, i skyen]. Siden får aldri vite hvor filene ligger, og kan bare vise dem.
let SB=null,sbRaa='',sbSist=0,sbSpill='',sbNr=0,sbTegnet=-1,sbApen=-1,sbHenter=false,sbFeil='';
// store.bild={nøkkel på innholdet: {i:id, b:størrelse, f:1 når det er favoritt, n:'navn', h:1 når det er skjult, s:når det sist ble borte}}. store.sbkol er rutene i bredden, og store.sbsett tiden på det nyeste bildet du har sett.
// sbBunke er bunken som er bredt ut, sbAlle det som vises helt, sbBare 'fav' eller 'skjult', og sbNyFra tiden bildene må være nyere enn for å hete New.
let sbBunke='',sbBare='',sbNyFra=null,SBV=[],SBB=[],SBG=[];const sbAlle=new Set,sbValgt=new Set,SBN=new Map,SBR=new Map,SBM=new Map;
const SBI=new Map,SBK=[];let sbJobb=0,sbSer=null;
// Et bilde fra Windows kan vise hva som helst. Det regnes bare som et spill når spillet beviselig var foran akkurat da: ikke i en pause, og ikke i en gammel økt der vi ikke vet når pausene var.
const sbForan=(s,t)=>t>=s.s+12e3&&t<=s.e&&(Array.isArray(s.b)?!s.b.some(p=>t>=p[0]-1e3&&t<=p[1]+1e3):s.e-s.s-s.m*6e4<1e3);
// Game Bar skriver navnet på vinduet i filnavnet. Det må være navnet på spillet og ingenting mer.
const sbVindu=h=>likt(h.replace(/(\s*\(\d+\))?$/,'').replace(/[\s_]+\d{1,4}[-_. \/]\d{1,2}[-_. \/]\d{1,4}[-_, ]+\d{1,2}[-_. ]\d\d[-_. ]\d\d(\s*[ap]\.?m\.?)?$/i,'').replace(/^(minecraft)\*? \d[\d.]*( - .*)?$/i,'$1'));
// Først mappen, så navnet på filen, så spillet som gikk da bildet ble tatt. Bilder fra Windows uten et spill er ikke med før det er slått på i Settings.
function sbListe(){
  if(!SB)return{L:[],H:[],ute:0};const B=bibliotek(),S=gameSess(),skjult=new Set([...(store.skjulte||[]),...Object.keys(store.apps).filter(k=>catOf(k)===HIDE)].flatMap(n=>[likt(n),likt(navnEkte(n))])),steam=new Map,navn=new Map;
  for(const e of BIB)if(e.b==='Steam')steam.set(e.id,e.n);for(const n in store.apps)if(catOf(n)==='Spill')navn.set(likt(n),navnEkte(n));for(const x of B){for(const n of navnene(x))navn.set(n,x.n);for(const e of x.k)if(e.b==='Steam')steam.set(e.id,x.n)}
  const vedTid=(t,sikkert)=>{let a=0,b=S.length;while(a<b){const m=a+b>>1;S[m].e<t-6e4?a=m+1:b=m}for(let i=a;i<Math.min(a+4,S.length);i++)if(sikkert?sbForan(S[i],t):S[i].s-6e4<=t)return navnEkte(S[i].n);return''};
  let ute=0;const L=[],H=[];for(const[id,k,h,t,sky,b]of SB){const win=k==='Windows'||k==='Game Bar';let n='',gjett=false;if(k==='Steam')n=steam.get(h)||'';else if(k==='Game Bar')n=navn.get(sbVindu(h))||'';else if(!win)n=navn.get(likt(k))||k;
    if(!n&&k!=='Game Bar'){n=vedTid(t,win);gjett=!!n}if(n&&skjult.has(likt(n)))continue;if(!n&&win&&!store.vanlige){ute++;continue}const o=store.bild?.[SBR.get(id)]||{};(o.h?H:L).push({id,k,t,sky,b,n:n||(win?'Other':'Steam'),gjett,f:!!o.f,navn:o.n||''})}
  const nyest=(a,b)=>b.t-a.t;L.sort(nyest);H.sort(nyest);return{L,H,ute};
}
async function hentSkjerm(pause=6e4){
  if(!own||!loaded||sbHenter||playing()||alderNaa(sbSist)<pause)return;sbHenter=true;sbSist=Date.now();let nytt=false;
  try{const t=await desk.fs.readFile('skjermbilder:','utf8'),feilet=sbFeil;sbFeil='';if(t!==sbRaa||!SB){sbRaa=t;SB=JSON.parse(t).filter(x=>Array.isArray(x)&&/^[0-9a-f]{16}$/.test(x[0])&&Number.isFinite(x[3]));await sbKjenn();await tguLes().catch(()=>{});if(store.sbsett===undefined){store.sbsett=Math.max(0,...SB.map(x=>x[3]));save()}sbNr++;nytt=true}else if(feilet)nytt=true}catch(e){if(!SB||sbFeil){SB=[];sbFeil=grunn(e);sbNr++;nytt=true}console.warn(e)}
  sbHenter=false;if(['ferdig','samlekort','okt','kveld','milepaeler'].includes(page)&&nytt||(page==='spill'||page==='clips')&&nytt||clBilder()||page==='innstillinger'&&nytt&&harSkjult())soft();
}
function renskBild(s){
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o);if(s.bild!==undefined)s.bild=obj(s.bild)?Object.fromEntries(Object.entries(s.bild).filter(([k,o])=>/^[0-9a-f]{20}$/.test(k)&&obj(o)&&(o.f||o.h||o.n)).map(([k,o])=>[k,{...o,n:typeof o.n==='string'?o.n.slice(0,80):undefined}])):{};
  if(s.sbkol!==undefined&&![3,4,5,6].includes(s.sbkol))delete s.sbkol;if(s.sbuten!==undefined&&s.sbuten!==true)delete s.sbuten;if(s.sbsett!==undefined&&!Number.isFinite(s.sbsett))delete s.sbsett;
}

// Når alt slettes, skal et bilde du har skjult, fortsatt være skjult, men uten navn.
const bareSkjult=B=>B&&Object.fromEntries(Object.entries(B).filter(([,o])=>o.h).map(([k,{i,b,s}])=>[k,{i,b,h:1,...(s?{s}:{})}]));

/* Favoritter, navn og skjulte bilder følger innholdet i bildet. Bare bilder med samme størrelse som et vi husker, leses for å sjekke det. */
const sbNokkel=async id=>{if(!SBN.has(id)){const h=await desk.fs.readFile('bildehash:'+id).catch(()=>'');if(!/^[0-9a-f]{20}$/.test(h))return'';SBN.set(id,h)}return SBN.get(id)};
async function sbKjenn(){
  SBR.clear();const st=store,R=Object.entries(st.bild||{});if(!R.length)return;const str=new Map;for(const x of SB){if(!str.has(x[5]))str.set(x[5],[]);str.get(x[5]).push(x[0])}
  const rett=[],naa=Date.now();
  for(const[h,o]of R){
    let i='';for(const id of str.get(o.b)||[]){
      if(id===o.i)SBN.set(id,h);
      if(await sbNokkel(id)===h){SBR.set(id,h);i=id===o.i?id:i||id}
    }
    // Finnes ikke bildet, kan mappen ligge på en disk som er koblet fra. Et bilde du har skjult, glemmes aldri, for da ville det vist seg igjen. Favoritter og navn ligger stille i et år.
    if(i?o.i!==i||o.s:!o.s||!o.h&&naa-o.s>=365*864e5)rett.push([h,o,i])
  }
  // Er alt slettet imens, skrives ingenting. Bildene er likevel kjent igjen, så de skjulte forblir skjult.
  if(store!==st)return;
  // Bruk dagens navn, hjerte og skjuling, også om de ble endret underveis.
  let ny;
  for(const[h,o,i]of rett){
    const x=st.bild?.[h];if(!x||x.i!==o.i||x.s!==o.s)continue;
    ny||={...st.bild};
    if(i){ny[h]={...x,i};delete ny[h].s}
    else if(!x.s)ny[h]={...x,s:naa};
    else if(x===o)delete ny[h]
  }
  if(ny){st.bild=ny;save()}
}
// Skriver o på bildene, og gir antallet det gikk bra med. Et bilde som bare er i skyen, kan ikke kjennes igjen før det er lastet ned.
async function sbNoter(I,o,tekst){
  if(venterPåFil())return 0;const st=store,H=[];for(const id of I){const h=await sbNokkel(id);if(store!==st)return 0;if(h)H.push([id,h])}if(!H.length){say('MAYA needs the file to remember this picture. If it is in the cloud, open it once first.');return 0}
  const før=store.bild,ny={...før};for(const[id,h]of H){const r={...(ny[h]||{i:id,b:SB.find(x=>x[0]===id)?.[5]}),...o};for(const k of['f','n','h'])if(!r[k])delete r[k];if(r.f||r.n||r.h)ny[h]=r;else delete ny[h];SBR.set(id,h);for(const x of SB)if(SBN.get(x[0])===h)SBR.set(x[0],h)}
  store.bild=ny;if(tekst)undone=tilFør({bild:før});save();if('h'in o){glBort();draw()}else if($('dlg').open){sbHold='-';draw()}else{const e=document.querySelector(`.sbw .sbo:has([data-sb="${I[0]}"]:hover)`)||document.querySelector(`.sbw .sbo:has([data-sb="${I[0]}"])`);sbHold=e?.dataset.bunke||'-';sbGli(draw)}sbHold='';if(tekst)say(tekst(H.length),true);return H.length;
}

/* En bunke er bildene fra én økt. Bilder uten en økt ligger sammen per dag. */
// Øktene ligger etter når de sluttet. Den siste som var begynt, brukes, og bare de nærmeste kan passe.
const sbOkt=(S,t)=>{let a=0,b=S.length;while(a<b){const m=a+b>>1;S[m].s-6e4<=t?a=m+1:b=m}for(let i=a-1;i>=0&&i>a-5;i--)if(t<=S[i].e+GAP)return S[i]};
function sbBunker(L){
  const S=new Map,N=new Map,B=new Map;for(const s of gameSess()){const n=likt(navnEkte(s.n));if(!S.has(n))S.set(n,[]);S.get(n).push(s)}
  for(const x of L){if(!N.has(x.n)){const m=medNavn(x.n);N.set(x.n,S.get(likt(navnEkte(m.m||m.n)))||[])}const s=sbOkt(N.get(x.n),x.t),id=(s?'o'+s.s:'d'+key(x.t))+'|'+x.n;if(!B.has(id))B.set(id,{id,n:x.n,s,L:[]});B.get(id).L.push(x)}
  return[...B.values()];
}
// Hvor mange timer spillet hadde da bildet ble tatt: alt du har nå, minus det som er spilt etterpå. Er bildet eldre enn MAYA, vet vi det ikke.
const SBT=new Map,sbFoer=(L,f)=>{let a=0,b=L.length;while(a<b){const m=a+b>>1;f(L[m])?a=m+1:b=m}return a},sbEtter=(S,t,slutt)=>{const R=[];for(let i=sbFoer(S,s=>s.e<=t);i<S.length;i++){if(S[i].s<slutt)R.push(S[i]);else if(S[i].s>slutt+864e5)break}return R};
function sbTimer(x){
  let o=SBT.get(x.n);if(!o){const m=medNavn(x.n),n=m.m,D=n?maalteDager().filter(k=>store.days[k].a?.[n]>=1).sort():[];let s=0;const E={};for(const k of[...D].reverse()){E[k]=s;s+=store.days[k].a[n]}o={n,D,E,sum:s,foer:n?foer(n):0,S:n?maalteOkter().filter(q=>q.n===n).sort((a,b)=>a.e-b.e):[]};SBT.set(x.n,o)}
  const k=key(x.t);if(!o.D.length||k<o.D[0])return'';const u=new Date(x.t),slutt=+new Date(u.getFullYear(),u.getMonth(),u.getDate()+1),i=o.D[sbFoer(o.D,q=>q<=k)-1];let etter=o.E[i];if(i===k)etter+=Math.min(store.days[k].a[o.n],add(sbEtter(o.S,x.t,slutt).map(s=>s.m*Math.max(0,Math.min(s.e,slutt)-Math.max(x.t,s.s))/Math.max(1,s.e-s.s))));
  const m=o.sum-etter+o.foer;return m<1?'':`${tt(m)} in`;
}
const sbKlokke=t=>`${p2(new Date(t).getHours())}:${p2(new Date(t).getMinutes())}`,SBD=new Map,sbDag=(t,lang)=>{const n=key(t),k=n+lang+key(Date.now());if(!SBD.has(k)){if(SBD.size>9e3)SBD.clear();SBD.set(k,sbDagen(t,-until(n),lang))}return SBD.get(k)},sbDagen=(t,k,lang)=>k===0?'today':k===1?'yesterday':!lang&&k>1&&k<7?fmt(t,{weekday:'long'}):fmt(t,{day:'numeric',month:lang?'long':'short',...(new Date(t).getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})}),stor1=s=>s.replace(/^./,c=>c.toUpperCase());
const sbNaar=t=>`${stor1(sbDag(t))}, ${sbKlokke(t)}`,sbKol=()=>{const k=store.sbkol||4,w=sideB();return w<=600?2:w<=1000?Math.min(k,3):k};
const sbNavn=x=>`${x.navn?x.navn+', ':''}${visX(x)}, ${sbDag(x.t,true)} at ${sbKlokke(x.t)}`;
// Ei rute: ett bilde, eller flere å bla i. o.L er bildene fra det eldste til det nyeste, og det nyeste ligger øverst.
function sbRute(o,{bunke=false,klokke=false,ring=true}={}){
  SBM.set(o.id,o.L);const x=o.L.at(-1),N=o.L.length,ny=sbNyFra!==null&&o.L.some(y=>y.t>sbNyFra),I=o.L.map(y=>y.id),t=sbTimer(x);
  return`<div class="sbo${bunke?` sbn${Math.min(3,N)}`:''}" data-bunke="${esc(o.id)}"><button class="sbk" data-do="sbapne" data-id="${x.id}" data-sb="${x.id}" aria-label="${esc(sbNavn(x))}"><i>${ic(x.sky?'globe':'image')}${x.sky?'<span>In the cloud</span>':''}</i>${t?`<span class="sbin">${t}</span>`:''}${N>1?`<span class="sbnr">${bunke?`${N} of ${N}`:`${N} in a row`}</span>`:''}${ny?'<span class="sbny">New</span>':''}${klokke?`<span class="sbkl">${x.navn?esc(x.navn):sbKlokke(x.t)}</span>`:''}</button>${ring?`<button class="sbring" data-do="sbring" data-id="${esc(o.id)}" aria-pressed="${I.every(i=>sbValgt.has(i))}" aria-label="Select ${N>1?fl(N,'picture'):'this picture'}">${ic('check')}</button>`:''}<button class="sbhj" data-do="sbhjerte" data-id="${x.id}" aria-pressed="${x.f}" aria-label="Star">${ic('star')}</button></div>`;
}
const sbSerier=L=>{const R=[];for(const x of L){const r=R.at(-1);r&&x.t-r.L.at(-1).t<=1e4?r.L.push(x):R.push({id:'s'+x.id,L:[x]})}return R};
function sbPanel(b){
  const L=[...b.L].reverse(),R=sbSerier(L),alle=sbAlle.has(b.id)||R.length<=20,x=L[0],y=L.at(-1),d=fmt(x.t,{weekday:'long',day:'numeric',month:'long',...(new Date(x.t).getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})}).replace(',','');
  return`<div class="sbp"><div>${spillIko(medNavn(b.n))}<b class="el">${esc(visX(b))}</b><span class="m">${d}, ${sbKlokke(x.t)}${L.length>1?` to ${sbKlokke(y.t)}`:''}</span><button class="bt" data-do="sbbred" data-id="">Close</button></div><div class="sbpg">${(alle?R:R.slice(0,20)).map(r=>sbRute(r,{klokke:true})).join('')}</div>${alle?'':`<button class="bt" data-do="sballe" data-id="${esc(b.id)}">Show all ${nf(L.length)}</button>`}</div>`;
}
// Kommer eller forsvinner det bilder over det du ser på, blir det du ser på, stående. Står siden øverst, ser du de nye med en gang.
// sbHold er ruta du nettopp satte stjerne på. Den første stjernen lager en egen rad øverst, og da skal ruta bli under musa.
let sbSted=null,sbStedNr=-1,sbHold='';
function sbMerkSted(){
  sbSted=null;const samme=sbStedNr===sbNr&&!sbHold;sbStedNr=sbNr;const m=faRuller();if(samme||!clBilder()||!m?.scrollTop||!document.querySelector('.sbw'))return;
  const o=m===document.scrollingElement?0:m.getBoundingClientRect().top;sbSted=[];for(const e of document.querySelectorAll('.sbw .sbo[data-bunke]')){const r=e.getBoundingClientRect(),y=glSkyv(e)+sbSkyv(e.closest('section'));if(!r.height||r.bottom-y<o)continue;sbSted.push([e.dataset.bunke,r.top-y]);if(sbSted.length>40&&!sbHold)break}
  sbSted.sort((a,b)=>(b[0]===sbHold)-(a[0]===sbHold));
}
function sbTilSted(){const S=sbSted;sbSted=null;if(!S)return;const N=new Map;for(const e of document.querySelectorAll('.sbw .sbo[data-bunke]'))N.has(e.dataset.bunke)||N.set(e.dataset.bunke,e);
  const s=S.find(s=>N.has(s[0]));if(!s)return;for(let i=0;i<3;i++){const d=N.get(s[0]).getBoundingClientRect().top-s[1];if(Math.abs(d)<1)return;faRuller().scrollBy({top:d,behavior:'instant'})}}
// Et panel eller en rad som kommer inn midt på siden, folder seg ut, og det under glir ned i samme takt. Er det borte, glir det opp igjen. Plassen til en rute regnes fra avsnittet den står i, som glir selv.
// sek er avsnittene, rad det i dem som flytter seg, og panel det som folder seg ut. hold gir det du trykket på, som blir stående under musa. Brukes også i Stats og PC time.
const sbSkyv=e=>parseFloat((e?getComputedStyle(e).translate:'').split(' ')[1])||0;
function glFold(tegn,{sek,rad,panel,hold}){
  const y0=hold?.()?.getBoundingClientRect().top,rolig=glRolig(),les=(i=0)=>new Map(glAlle(sek).map(s=>[s.id||s.dataset.alsg||s.className+i++,{s,y:s.getBoundingClientRect().top,R:(rad?glAlle(rad,s):[]).map(e=>[e,e.getBoundingClientRect()]),p:panel?s.querySelector(panel):null,pn:s.querySelector('[aria-expanded=true],[aria-pressed=true]')?.dataset.id}])),F=rolig?null:les();tegn();
  const e0=y0!==undefined&&hold(),d0=e0?e0.getBoundingClientRect().top-y0:0;if(Math.abs(d0)>=1)faRuller().scrollBy({top:d0,behavior:'instant'});if(rolig)return;
  const P=[],px=d=>`0 ${Math.max(-innerHeight,Math.min(innerHeight,d||0))}px`,D=new Map,gli=(e,d)=>{if(Math.abs(d)>=1){D.set(e,d);P.push([e,[{translate:px(d)},{translate:'0 0'}]])}},ut=(e,d)=>P.push([e,[{clipPath:'inset(0 0 100% 0)',translate:px(d)},{clipPath:'inset(0)',translate:'0 0'}]]);
  for(const[k,n]of les()){const f=F.get(k);if(!f){ut(n.s);continue}gli(n.s,f.y-n.y);n.R.forEach(([e,r],i)=>{const g=f.R[i]?.[1];if(g&&(glSynlig(r)||glSynlig(g)))gli(e,g.top-f.y-r.top+n.y)});
    // Panelet følger raden det hører til.
    if(n.p&&!(f.p&&n.pn===f.pn))ut(n.p,D.get(n.p.previousElementSibling));
    // Det som glir inn nedenfra, kuttes ikke av avsnittet sitt, og går ikke over streken under det.
    if(f.p||n.p){n.s.style.contentVisibility='visible';n.s.style.borderBottomColor='#0000';setTimeout(()=>{n.s.style.contentVisibility=n.s.style.borderBottomColor=''},320)}}
  for(const[e,K]of P)glSpill(e,K,{duration:300,easing:GLSTOR});
}
const sbGli=tegn=>glFold(tegn,{sek:'.sbw>div>section',rad:'.sbg>:not(.sbp),.skr>:not(.sbp)',panel:'.sbp'});
// Bildene som er framme på Clips, er sett.
function sbSett(L){if(!own||!loaded||!SB)return;sbNyFra??=store.sbsett??Infinity;const m=Math.max(0,...L.map(x=>x.t));if(m>(store.sbsett??0)){store.sbsett=m;save()}}
// Vises på Clips når Screenshots er valgt. Søket og spillene står på linjen over, i klippside.js.
function skjermside(){
  sbMerkSted();sbSok=oqSok.trim();sbSpill=oqSpill;hentSkjerm();sbTegnet=sbTegn();SBT.clear();SBM.clear();const{L:L0,H,ute}=sbListe(),L=sblBort?L0.filter(x=>!sblBort.I.includes(x.id)):L0;if(sbBare==='skjult'&&!H.length)sbBare='';
  sbSett(L);
  moLag(L);const skj=sbBare==='skjult',mo=!skj&&sbkV==='mo'&&MO.size>0,gr=!skj&&sbkV==='spill'&&L.length>0,alle=skj?H:mo?L.filter(x=>MO.has(x.id)):L,T=new Map;for(const x of alle)T.set(x.n,(T.get(x.n)||0)+1);const spill=[...T].sort((a,b)=>(a[0]==='Other')-(b[0]==='Other')||b[1]-a[1]||a[0].localeCompare(b[0],'en')).map(x=>x[0]);if(!T.has(sbSpill))sbSpill='';
  sbHel=null;SBV=alle.filter(x=>(!sbSpill||x.n===sbSpill)&&(!sbSok||sbPasser(x)));const har=new Set(SBV.map(x=>x.id));for(const i of sbValgt)if(!har.has(i))sbValgt.delete(i);
  const k=sbKol();
  SBB=sbBunker(SBV);const uke=+dayAt((new Date().getDay()+6)%7),mnd=key(Date.now()).slice(0,7);SBG=[];const E=skj||mo||gr?[]:[...SBB.map(b=>({...b,t:b.L[0].t})),...sbUten([...L,...H])].sort((a,b)=>b.t-a.t);for(const b of E){const t=b.t,id=t>=uke?'uke':key(t).slice(0,7);let g=SBG.at(-1);if(g?.id!==id)SBG.push(g={id,ut:id==='uke'?'This week':(id===mnd&&SBG.length?'Earlier in ':'')+fmt(t,{month:'long',...(new Date(t).getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})}),B:[]});const f=g.B.at(-1);if(b.U&&f?.U&&f.U.length+b.U.length<=40)f.U.push(...b.U);else g.B.push(b)}
  const uten=B=>add(B.map(b=>b.U?.length||0)),ord=B=>B.every(b=>b.s)?fl(B.length,'session'):fl(new Set(B.map(b=>b.id[0]==='d'?b.id.slice(1,11):key(b.s.s))).size,'day');
  const om=A=>{const B=A.filter(b=>!b.U),u=uten(A);return B.length?`${fl(add(B.map(b=>b.L.length)),'picture')} from ${ord(B)}${u?`, ${fl(u,'session')} without`:''}`:`${fl(u,'session')} without pictures`};
  const bunke=b=>{if(b.U)return sbUtenRute(b);const L=[...b.L].reverse(),x=b.L[0],en=L.length<2,ap=sbBunke===b.id;return`<div class="sbt" data-rute="${esc(b.id)}">${sbRute({id:b.id,L},{bunke:true})}<button class="sbc" ${en?`data-do="sbapne" data-id="${x.id}" tabindex="-1"`:`data-do="sbbred" data-id="${esc(b.id)}" aria-expanded="${ap}"`}>${spillIko(medNavn(b.n))}<span><b class="el">${esc(visX(b))}</b><span class="m el">${sbNaar(x.t)}</span></span><span class="m">${fl(L.length,'picture')}</span></button></div>${ap&&!en?sbPanel(b):''}`};
  const del=g=>{const M=2*k,vis=sbAlle.has(g.id)||g.B.length<=M?g.B:g.B.slice(0,M-1),r=g.B.slice(vis.length);return`<section id="sb-${g.id}">${hdr(g.ut,om(g.B))}<div class="sbg">${vis.map(bunke).join('')}${r.length?`<div class="sbt"><div class="sbo"><button class="sbk sbmer" data-do="sballe" data-id="${g.id}" ${(q=>q?`data-sb="${q.L[0].id}"`:'')(r.find(b=>!b.U))} aria-label="Show all from ${esc(g.ut)}"><i></i><b>+${nf(r.length)}</b></button></div><button class="sbc" data-do="sballe" data-id="${g.id}" tabindex="-1"><span><b>Show all</b></span><span class="m">${r.every(b=>b.s||b.U)?fl(add(r.map(b=>b.U?b.U.length:1)),'session'):nf(r.length)+' more'}</span></button></div>`:''}</div></section>`};
  const F=skj||mo||gr?[]:SBV.filter(x=>x.f),fAlle=sbBare==='fav',fav=F.length?`<section id="sb-fav">${hdr('Starred',fl(F.length,'picture'),F.length>6?`<button class="bt" data-do="sbfav">${fAlle?'Show fewer':'See all'}</button>`:'')}<div class="sbg sbfa">${(fAlle?F:F.slice(0,6)).map(x=>sbRute({id:'f'+x.id,L:[x]},{ring:false})).join('')}</div></section>`:'';
  const i=spill.indexOf(sbSpill),V=i>4?[...spill.slice(0,4),sbSpill]:spill.slice(0,5),knapp=(n,t,a,ik)=>`<button class="bt${sbSpill===n?' bk':''}" data-do="sbspill" data-id="${esc(n)}" aria-pressed="${sbSpill===n}">${ik}<span class="el">${t}</span><span class="sba">${nf(a)}</span></button>`;
  const knapper=()=>knapp('','All games',alle.length,'')+V.map(n=>knapp(n,esc(n),T.get(n),spillIko(medNavn(n)))).join('')+(spill.length>V.length?`<button class="bt" data-do="sbflere" aria-haspopup="menu">More${ic('chevron-down')}</button>`:'');
  const kal=sbkV==='1'&&!skj&&(!!sbSok||sbkMnd().length>0),rad=skj?spill.length>1?`<section class="sbrad sbspr"><div>${knapper()}</div></section>`:'':alle.length||gameSess().length?`<section class="sbrad sbsokr">${sbkVelger(kal?'1':mo?'mo':gr?'spill':'')}${kal||mo||gr?'':`<label class="sbutb"><input type="checkbox" class="sw" role="switch" id="sbuten" ${store.sbuten===true?'checked':''}>Sessions without pictures</label>`}${sblRad()}${sideB()>1000&&!kal?`<label class="sbz">${ic('layout-grid')}<input type="range" id="sbz" min="3" max="6" value="${9-(store.sbkol||4)}" aria-label="Size of the pictures">${ic('square')}</label>`:''}</section>`:'';

  const M=SBG.filter(g=>g.id.length===7&&g.B.some(b=>!b.U)),aar=new Set(M.map(g=>g.id.slice(0,4))),hopp=M.length>24?M.filter((g,i)=>!i||g.id.slice(0,4)!==M[i-1].id.slice(0,4)):M,har2=!kal&&!mo&&!gr&&hopp.length>2;
  const skjult=skj?`<section>${hdr('Hidden pictures','They are only hidden here. The files are where they were',`<button class="bt" data-do="sbtilbake">Back to Screenshots</button>`)}<div class="sbg">${SBV.map(x=>`<div class="sbt" data-rute="h${x.id}">${sbRute({id:'h'+x.id,L:[x]})}<div class="sbc">${spillIko(medNavn(x.n))}<span><b class="el">${esc(visX(x))}</b><span class="m el">${sbNaar(x.t)}</span></span></div></div>`).join('')}</div></section>`:'';
  const tom=sbFeil?`<section>${tomSide('image','Your screenshots can’t be read right now',esc(stor1(sbFeil)))}</section>`:SB||demo?`<section>${tomSide('image','No screenshots yet',`Take one in a game with ${oq().bilde?`${OQBILDE.find(t=>t[0]===oq().bildetast)?.[1]||OQBILDE[0][1]} in MAYA, F12`:"F12"} in Steam, or Windows + Alt + Print Screen. It shows up here.`)}</section>`:`<section>${empty('Looking for your pictures…')}</section>`;
  const rest=ute&&!skj?`<section class="srad"><div><b>${fl(ute,'picture')} from Windows ${ute===1?'is':'are'} not from a game</b><span class="m">They may be private, so they are left out until you turn them on.</span></div><button class="bt" data-do="sbvanlige">Show them too</button></section>`:'';
  return`${rad}<div class="sbw${har2?' har2':''}" style="--k:${k}"><div>${skjult||(kal||mo||gr?'':tguDel(k))+(kal?sbkSide():sbSok&&!SBV.length?`<p class="oqav">Nothing matches. <button class="lnk" data-do="sbsokalt">Show everything</button></p>`:mo?moSide(k):gr?sbgSide(k):fav+SBG.map(del).join(''))||tom}${rest}</div>${har2?`<nav class="sbd" aria-label="Go to month">${hopp.map((g,i)=>{const y=g.id.slice(0,4),ny=aar.size>1&&(!i||hopp[i-1].id.slice(0,4)!==y);if(M.length>24)return`<button data-do="sbhopp" data-id="${g.id}" aria-label="Go to ${y}">${y}</button>`;return`${ny?`<b>${y}</b>`:''}<button data-do="sbhopp" data-id="${g.id}" aria-label="Go to ${fmt(from(g.id+'-01'),{month:'long',year:'numeric'})}">${fmt(from(g.id+'-01'),{month:'short'})}</button>`}).join('')}</nav>`:''}</div>${sbLinje()}`;
}
// Knappene nederst når noe er valgt. Uten noen valgt er de borte.
const sbLinje=()=>`<div class="sbb" id="sbb" role="toolbar" aria-label="Selected pictures"${sbValgt.size?'':' hidden'}><span>${nf(sbValgt.size)} selected</span><button data-do="sbkopi">${ic('copy')}Copy</button><button data-do="sbskjul">${ic('eye-off')}${sbBare==='skjult'?'Show again':'Hide'}</button><button data-do="sbslett">${ic('trash-2')}Delete</button><button data-do="sbnull">Clear</button></div>`;
function sbMerk(){for(const b of document.querySelectorAll('.sbring'))b.setAttribute('aria-pressed',(SBM.get(b.dataset.id)||[]).every(x=>sbValgt.has(x.id)));$('view').classList.toggle('sbvelg',!!sbValgt.size);if($('sbb'))$('sbb').outerHTML=sbLinje()}
// Siden har ingen tall som går, så den tegnes bare på nytt når listen er ny. Da hopper den ikke mens du ruller.
const sbTegn=()=>sbNr+'|'+(sbkV==='1'?[oqNr,OQL?.length,store.sess.length]:'')+'|'+moMerke()+'|'+(store.vanlige?1:0)+'|'+sbKol(),sbRolig=()=>clBilder()&&sbTegnet===sbTegn()&&!!document.querySelector('.sbw')&&(hentSkjerm(),true);
addEventListener('resize',()=>{if(clBilder()&&document.querySelector('.sbw')&&sbTegnet!==sbTegn())soft()});
// Tallet på fanen: bilder som er kommet siden du sist så på siden. Går du bort fra siden, er de sett.
const sbNull=()=>{sbNyFra=null;sbkM=sbkD='';sbBunke=sbBare=sbSok='';sbValgt.clear();sbAlle.clear();sbTittVekk()};
function sbNye(){if(page==='clips')return 0;sbNull();if(!own||demo)return 0;hentSkjerm(3e5);const s=store.sbsett;return s===undefined||!SB?.some(x=>x[3]>s)?0:sbListe().L.filter(x=>x.t>s).length}
addEventListener('hashchange',()=>{if(!/^#clips\b/.test(location.hash))sbNull()});

/* Bildene i rutene. Samme bilde kan stå flere steder, så hver rute får sin egen kopi av det som er hentet. */
const sbFyll=(e,i)=>{const k=i.cloneNode();e.firstElementChild.replaceChildren(k);e.dataset.vist=e.dataset.sb};
const sbHent=e=>{const i=SBI.get(e.dataset.sb);if(i){if(e.dataset.vist!==e.dataset.sb)sbFyll(e,i);SBI.delete(e.dataset.sb);SBI.set(e.dataset.sb,i)}else if(e.dataset.tom!==e.dataset.sb&&!SBK.includes(e))SBK.push(e)};
function settSkjerm(){
  sbSer?.disconnect();SBK.length=0;$('view').classList.toggle('sbvelg',!!sbValgt.size);const E=$('view').querySelectorAll('[data-sb]');if(!E.length)return;
  sbSer=new IntersectionObserver(L=>{for(const o of L){o.target.synes=o.isIntersecting;if(o.isIntersecting)sbHent(o.target)}sbKjor()},{root:document.body.classList.contains('own')?$('main'):null,rootMargin:'500px 0px'});
  for(const e of E){const i=SBI.get(e.dataset.sb);if(i)sbFyll(e,i);sbSer.observe(e)}
  // Rutene utenfor skjermen har ikke sin rette høyde før de er tegnet én gang. Uten dette regnes plassen feil både her og i det som glir.
  const w=document.querySelector('.sbw');if(w){w.classList.add('sbmaal');requestAnimationFrame(()=>requestAnimationFrame(()=>w.classList.remove('sbmaal')))}
  sbTilSted();
}
// Små utgaver hentes to om gangen, bare for det som er nær skjermen, og aldri mens et spill er foran.
function sbKjor(){
  if(playing()){if(SBK.length)setTimeout(sbKjor,5e3);return}
  while(sbJobb<2&&SBK.length){const e=SBK.shift(),id=e.dataset.sb;if(e.forut?!e.forut():!e.synes||!e.isConnected)continue;if(SBI.has(id)){sbHent(e);continue}sbJobb++;
    desk.fs.readFile('litebilde:'+id).then(async u=>{if(!/^data:image\/jpeg;base64,/.test(u)){e.dataset.tom=id;return}const i=new Image;i.alt='';i.draggable=false;i.src=u;await i.decode();SBI.set(id,i);for(const m of document.querySelectorAll(`[data-sb="${id}"]`)){sbFyll(m,i);if(!glRolig())m.querySelector('img').classList.add('bhinn')}sbLiten(id);
      if(SBI.size>240)for(const k of SBI.keys()){if(SBI.size<=180)break;const B=[...document.querySelectorAll(`[data-sb="${k}"]`)];if(B.some(b=>b.synes))continue;SBI.delete(k);for(const b of B){b.firstElementChild.innerHTML=ic('image');delete b.dataset.vist}}}).catch(()=>{e.dataset.tom=id}).finally(()=>{sbJobb--;sbKjor()})}
}
// Bla i en bunke ved å dra musen over den, eller med piltastene når den har fokus.
function sbBla(o,i){
  const L=SBM.get(o.dataset.bunke),b=o.querySelector('.sbk');if(!L||L.length<2||!b)return;const n=L.length-1,j=i===null?n:Math.max(0,Math.min(n,i)),x=L[j];if(b.dataset.sb===x.id)return;
  b.dataset.sb=b.dataset.id=x.id;b.synes=true;b.setAttribute('aria-label',sbNavn(x));const s=c=>b.querySelector(c),hj=o.querySelector('.sbhj'),nr=s('.sbnr'),m=o.nextElementSibling?.matches('.sbc')&&o.nextElementSibling.querySelector('.m');if(nr)nr.textContent=i===null&&!o.matches('[class*=sbn]')?`${L.length} in a row`:`${j+1} of ${L.length}`;
  if(s('.sbin'))s('.sbin').textContent=sbTimer(x);if(s('.sbkl'))s('.sbkl').textContent=x.navn||sbKlokke(x.t);if(m)m.textContent=sbNaar(x.t);hj.dataset.id=x.id;hj.setAttribute('aria-pressed',x.f);sbHent(b);sbKjor();
}
let sbOver=null;const sbForlat=()=>{const o=sbOver;if(!o||$('smeny')||glVokser)return;sbOver=null;if(o.isConnected&&!o.querySelector(':focus-visible'))sbBla(o,null)};
document.addEventListener('pointermove',e=>{const o=e.pointerType!=='touch'&&e.target.closest?.('.sbo');if(o!==sbOver&&sbOver)sbForlat();if(!o||!SBM.has(o.dataset.bunke)||e.target.closest('.sbring,.sbhj'))return;sbOver=o;const r=o.getBoundingClientRect(),N=SBM.get(o.dataset.bunke).length;if(N>1)sbBla(o,Math.floor((e.clientX-r.left)/r.width*N))});
document.documentElement.addEventListener('pointerleave',sbForlat);
document.addEventListener('focusout',e=>{const o=e.target.closest?.('.sbo');if(o&&!o.contains(e.relatedTarget)&&!o.matches(':hover')&&!e.relatedTarget?.closest?.('#smeny'))sbBla(o,null)});

/* Titt inn i en måned fra linjen til høyre. */
const sbTittVekk=()=>$('sbtitt')?.remove();
function sbTitt(b){
  sbTittVekk();const g=SBG.find(g=>g.id===b.dataset.id);if(!g)return;const L=g.B.flatMap(b=>b.L),n=Math.min(4,L.length),V=Array.from({length:n},(_,i)=>L[Math.floor(i*L.length/n)]),e=document.createElement('div'),r=b.getBoundingClientRect();e.id='sbtitt';
  e.innerHTML=`<div><b>${fmt(from(g.id+'-01'),{month:'long'})}</b><span class="m">${fl(L.length,'picture')}</span></div><div>${V.map(x=>`<span class="sbk" data-sb="${x.id}"><i>${ic(x.sky?'globe':'image')}</i></span>`).join('')}</div>`;document.body.append(e);e.style.left=r.left-e.offsetWidth-10+'px';e.style.top=Math.max(8,Math.min(r.top-20,innerHeight-e.offsetHeight-8))+'px';for(const q of e.querySelectorAll('[data-sb]')){q.synes=true;sbHent(q)}sbKjor();
}
for(const h of['pointerover','focusin'])document.addEventListener(h,e=>{const b=e.target.closest?.('.sbd button');if(b&&e.pointerType!=='touch')sbTitt(b);else sbTittVekk()});

/* Det store bildet: navn, kveldene som en stripe, og alt om bildet når du trykker på navnet på spillet. */
let sbDet=false;
// Kvelden som er valgt, folder seg ut og viser bildene sine. De andre er ett bilde med dag og antall.
const sbStripe=b=>{const i=SBB.indexOf(b),ute=b.L.length>1,N=ute?5:6,f=Math.max(0,Math.min(i-2,SBB.length-N)),dag=q=>fmt(q.L[0].t,{weekday:'short',day:'numeric'}),bilde=x=>`<span class="sbk" data-sb="${x.id}"><i>${ic('image')}</i></span>`,her=SBV[sbApen];
  return SBB.slice(f,f+N).map(q=>{if(q!==b||!ute)return`<button data-do="sbkveld" data-id="${esc(q.id)}" ${q===b?'aria-current="true"':''} aria-label="${esc(visX(q))}, ${sbDag(q.L[0].t,true)}, ${fl(q.L.length,'picture')}">${bilde(q===b?her:q.L[0])}<span><span>${dag(q)}</span><span>${nf(q.L.length)}</span></span></button>`;
    const k=Math.max(0,Math.min(q.L.indexOf(her)-1,q.L.length-4)),V=q.L.slice(k,k+4);return`<div class="sbut" role="group" aria-label="${esc(visX(q))}, ${sbDag(q.L[0].t,true)}"><div>${V.map(x=>`<button data-do="sbapne" data-id="${esc(x.id)}" ${x===her?'aria-current="true"':''} aria-label="Picture ${q.L.length-q.L.indexOf(x)} of ${q.L.length}, ${sbKlokke(x.t)}">${bilde(x)}</button>`).join('')}</div><span><span>${dag(q)}</span><span>${nf(q.L.length)}</span></span></div>`}).join('')};
let sbSistVist=0,sbTekstT=0;
// De to neste til hver side hentes på forhånd, så bildet er der når du blar. Er du alt forbi, hentes det ikke.
function sbForut(i){for(const j of[i,i+1,i-1,i+2,i-2]){const x=SBV[j];if(!x||x.sky&&j!==i||SBI.has(x.id)||SBK.some(e=>e.forut&&e.dataset.sb===x.id))continue;const e=document.createElement('span');e.innerHTML='<i></i>';e.dataset.sb=x.id;e.forut=()=>$('dlg').open&&!!$('sbv')&&Math.abs(SBV.indexOf(x)-sbApen)<3;SBK.push(e)}}
// Det lille bildet kom etter at du åpnet det store. Det står til det store er lest.
function sbLiten(id){const s=$('sbs');if(!s||SBV[sbApen]?.id!==id||s.dataset.vist===id)return;clearTimeout(sbTekstT);s.replaceChildren(SBI.get(id).cloneNode());s.dataset.vist=id}
// Ruta bildet ligger i på siden, helst den du åpnet det fra. Ligger det nede i en bunke, blar bunken fram til det. Er den ikke på skjermen, er svaret null.
let sbFraB='';
function sbRuteTil(id){
  const B=e=>e.closest('[data-bunke]')?.dataset.bunke||'',finn=()=>glAlle(`#view [data-sb="${CSS.escape(id)}"]:not(.sbmer)`).filter(e=>e.dataset.vist===id).sort((a,b)=>(B(b)===sbFraB)-(B(a)===sbFraB)).map(e=>[e,glUtsnitt(e)]).find(r=>r[1]);let r=finn();
  if(!r&&SBI.has(id)){const o=glAlle('#view .sbo[data-bunke]').filter(o=>SBM.get(o.dataset.bunke)?.some(x=>x.id===id)&&o.querySelector('.sbk:not(.sbmer)')&&glUtsnitt(o.querySelector('.sbk'))).sort((a,b)=>(B(b)===sbFraB)-(B(a)===sbFraB)||SBM.get(B(a)).length-SBM.get(B(b)).length)[0];if(o){sbBla(o,SBM.get(B(o)).findIndex(x=>x.id===id));sbOver=o;r=finn()}}
  return r?{...r[1],b:B(r[0])}:null;
}
// Lukkes vinduet, går bildet tilbake til ruta si. Et bilde i 4K tar mye minne, så det slippes når det er borte.
document.addEventListener('close',e=>{
  const s=$('sbs'),d=$('dlg');if(e.target!==d||d.open)return;if(!s||glRolig()){glVoksSlutt();s?.replaceChildren();return}
  const x=SBV[sbApen],i=s.querySelector('img'),S=s.getBoundingClientRect(),r=i&&S.width&&x&&s.dataset.vist===x.id?sbRuteTil(x.id):null;
  if(r||glVokser&&i){glVoks(i,S,r,true,()=>s.classList.remove('sbreis'));if(r)s.replaceChildren()}else glVoksSlutt();
  setTimeout(()=>{if(!d.open)s.replaceChildren()},300);
},true);
// Opptaket som gikk da bildet ble tatt, helst av det samme spillet. Hele økta går foran et klipp, for den har mer rundt. Et skjult spill gir ingenting.
const sbOpptak=x=>{const S=oqSkjult(),L=(OQL||[]).filter(o=>S(o)&&o.l>0&&x.t>=o.s&&x.t<=o.s+oqHel(o)*1e3&&oqTil(o,(x.t-o.s)/1e3)!==null);const M=L.filter(o=>likt(navnEkte(o.n))===likt(navnEkte(x.n))),V=M.length?M:L;return V.find(o=>o.type==='okt')||V[0]};
// Knappen vises bare når opptaket finnes. Den står først, så de andre knappene ligger der de lå når du blar. Er listen ikke lest ennå, leses den nå.
function sbVideo(x,n=0){
  const k=$('sbvi');if(!k)return;const o=sbOpptak(x),f=document.activeElement===k;k.hidden=!o;if(f&&!o)$('dlg').querySelector('.bk')?.focus();if(OQL||n>5||!own)return;
  oqLes().then(()=>setTimeout(()=>{if($('dlg').open&&SBV[sbApen]?.id===x.id)sbVideo(x,n+1)},OQL?0:500));
}
async function sbVis(i,fraRute=true){
  const x=SBV[i];if(!x)return;bkjUt();$('sbs')?.querySelector('.shuo')?.remove();glVoksSlutt();sbApen=i;const tr=trykket?.closest?.('.sbo,.sbt');if(!$('dlg').open)sbFraB=(tr?.matches('.sbt')?tr.querySelector('[data-bunke]'):tr)?.dataset.bunke||'';const rute=fraRute&&!$('dlg').open&&!glRolig()&&SBI.has(x.id)?sbRuteTil(x.id):null;const ny=!$('sbv'),b=SBB.find(b=>b.L.includes(x));
  if(ny){sbDet=false;moLag(sbListe().L);$('dlg').innerHTML=`<div class="f sbv" id="sbv"><div class="sbs" id="sbs"></div><aside class="sbask" id="sbask" aria-label="Ask about this picture" hidden></aside><div class="mon" id="mon" hidden></div><label class="sbnv">${ic('pencil')}<input class="in" id="sbnavn" maxlength="80" placeholder="Give it a name" aria-label="Name of the picture" autocomplete="off"></label><dl class="sbdt" id="sbdt" hidden></dl><div class="sbst" id="sbst"></div><div class="sbf"><div><button class="el" id="sbn" data-do="sbdet" aria-expanded="false" title="About this picture"></button><span class="m el" id="sbt"></span></div><button class="bt" id="sbvi" data-do="sbvideo" hidden>${ic('play')}Watch</button><button class="bt ikon sbhj2" id="sbhj" data-do="sbhjerte2" aria-label="Star" title="Star">${ic('star')}</button><button class="bt" id="sbaik" data-do="sbaiap" aria-expanded="false" aria-controls="sbask"${own&&!demo?'':' hidden'}>${ic('sparkles')}Ask</button><label class="shub" id="shub" hidden><input type="checkbox" class="sw" role="switch" id="shuid">Hide UID</label><button class="bt" id="sbkp" data-do="sbkopi2">${ic('copy')}<span>Copy</span></button><button class="bt" id="bkjk" data-do="bkjap" disabled>${ic('crop')}Crop</button><button class="bt" id="sbm" data-do="sbmappe">Show in folder</button><button class="bt ikon" id="sbsl" data-do="sbslett2" aria-label="Delete" title="Delete">${ic('trash-2')}</button><button class="bt ikon" id="sbf" data-do="sbforrige" aria-label="Newer picture" title="Newer picture">${ic('chevron-left')}</button><button class="bt ikon" id="sbe" data-do="sbneste" aria-label="Older picture" title="Older picture">${ic('chevron-right')}</button><button class="bt bk" data-do="close">Close</button></div></div>`}
  const t=sbTimer(x),N=b.L.length;$('sbn').textContent=x.n;$('sbt').textContent=`${stor1(sbDag(x.t,true))} at ${sbKlokke(x.t)}${t?', '+t:''}${N>1?`, ${N-b.L.indexOf(x)} of ${N} from this ${b.s?'session':'day'}`:''}${x.gjett?`, taken while you played`:x.n===x.k||t?'':`, from ${x.k}`}`;$('sbf').disabled=!i;$('sbe').disabled=i===SBV.length-1;$('sbhj').setAttribute('aria-pressed',x.f);$('sbkp').lastElementChild.textContent='Copy';$('bkjk').disabled=true;sbVideo(x);
  const inn=$('sbnavn');inn.value=x.navn;inn.dataset.id=x.id;$('sbst').hidden=SBB.length<2;$('sbst').innerHTML=SBB.length<2?'':sbStripe(b);for(const q of $('sbst').querySelectorAll('[data-sb]')){q.synes=true;sbHent(q)}sbForut(i);sbOm(x,b);moRad(x);shuVis(x);sbaiVis();
  const liten=SBI.get(x.id);clearTimeout(sbTekstT);if(liten){$('sbs').replaceChildren(liten.cloneNode());$('sbs').dataset.vist=x.id}else{delete $('sbs').dataset.vist;const tekst=()=>{if(sbApen===i&&$('sbs')&&!$('sbs').dataset.vist)$('sbs').innerHTML=`<p>${x.sky?'Getting it from the cloud…':'Opening…'}</p>`};
    // Bildet før står til det nye er klart. Ellers ble det svart mellom hvert bilde når du blar fort.
    if(x.sky||!$('sbs').querySelector('img'))tekst();else sbTekstT=setTimeout(tekst,300)}if(!$('dlg').open){$('dlg').showModal();$('dlg').querySelector('.bk').focus();
    // Det lille bildet vokser. Det store leses imens og ligger klart under når det er framme.
    if(rute){const s=$('sbs');s.classList.add('sbreis');glVoks(SBI.get(x.id).cloneNode(),s.getBoundingClientRect(),rute,false,()=>s.classList.remove('sbreis'))}}sbKjor();
  // Holder du pilen nede, leses bare det bildet du stopper på. Et bilde i 4K kan være over ti megabyte.
  const n=Date.now(),fort=n-sbSistVist<250;sbSistVist=n;if(fort){await new Promise(r=>setTimeout(r,160));if(sbApen!==i||sbSistVist!==n||!$('dlg').open)return}
  let borte=true;try{const u=await desk.fs.readFile('stortbilde:'+x.id);if(!/^data:image\/(png|jpeg|webp);base64,/.test(u)){borte=!SB?.some(q=>q[0]===x.id);throw 0}borte=false;const k=new Image;k.src=u;k.alt=x.navn||`Screenshot from ${visX(x)}`;await k.decode();if(sbApen===i&&$('dlg').open&&$('sbs')&&SBV[i]?.id===x.id){clearTimeout(sbTekstT);$('sbs').replaceChildren(k);$('sbs').dataset.vist=x.id;$('bkjk').disabled=false;shuVis(x);sbOm(x,b,k)}}catch{if(sbApen===i&&$('sbs')&&SBV[i]?.id===x.id&&(borte||!$('sbs').dataset.vist)){clearTimeout(sbTekstT);$('sbs').dataset.vist=x.id;$('sbs').innerHTML='<p>Couldn’t open this picture. It may have been moved or deleted.</p>'}}
}
async function sbOm(x,b,k=$('sbs')?.querySelector('img[alt]:not([alt=""])')){
  const e=$('sbdt');if(!e)return;if(!sbDet)e.hidden=true;$('sbn').setAttribute('aria-expanded',sbDet);if(!sbDet)return;let o={};try{o=JSON.parse(await desk.fs.readFile('bildeinfo:'+x.id))||{}}catch{}if(!$('sbdt')||!sbDet||SBV[sbApen]?.id!==x.id)return;
  const inn=b.s?Math.floor((x.t-b.s.s)/6e4):-1,mb=(o.b||x.b||0)/1048576,type=k&&/^data:image\/(\w+)/.exec(k.src)?.[1].toUpperCase(),R=[['Size',k?`${k.naturalWidth} × ${k.naturalHeight}`:''],['File',[type,mb?mb<1?`${nf(Math.max(1,Math.round(mb*1024)))} KB`:`${nf(mb,1)} MB`:''].filter(Boolean).join(', ')],['Folder',o.d],['From',x.k],['Hours in',sbTimer(x).replace(/ in( MAYA)?$/,'$1')],['In the session',inn>=0&&x.t<=b.s.e?`${dur(inn)} in`:'']];
  e.innerHTML=R.filter(r=>r[1]).map(([a,c])=>`<div><dt>${a}</dt><dd class="el">${esc(c)}</dd></div>`).join('');e.hidden=false;
}
const sbKveld=d=>{const b=SBB.find(b=>b.L.includes(SBV[sbApen])),q=SBB[SBB.indexOf(b)+d];if(q)sbVis(SBV.indexOf(q.L[0]))};
document.addEventListener('keydown',e=>{
  const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(e.key==='Escape'&&sbValgt.size&&!$('dlg').open&&!$('smeny')){sbValgt.clear();return sbMerk()}if(e.key==='Enter'&&e.target.id==='sbnavn')return e.target.blur();
  if(e.key==='Delete'&&!e.repeat&&!e.target.matches('input,textarea')&&!$('smeny')){if($('dlg').open&&$('sbv')){e.preventDefault();return GDO.sbslett2()}if(!$('dlg').open&&sbValgt.size&&clBilder()){e.preventDefault();return GDO.sbslett()}}
  if(!d||e.target.matches('input,textarea'))return;if($('dlg').open){if(!$('sbv'))return;e.preventDefault();return e.ctrlKey?sbKveld(d):sbVis(sbApen+d)}
  const o=e.target.closest?.('.sbo'),L=o&&SBM.get(o.dataset.bunke);if(L?.length>1){e.preventDefault();sbBla(o,L.findIndex(x=>x.id===o.querySelector('.sbk').dataset.sb)+d)}
});
// Etter at noe er husket om det åpne bildet, står du fortsatt på det.
const sbIgjen=id=>{if(!$('sbv')||!$('dlg').open)return;const i=SBV.findIndex(x=>x.id===id);if(i>=0){sbApen=i;const x=SBV[i];$('sbhj').setAttribute('aria-pressed',x.f)}};
document.addEventListener('change',async e=>{const i=e.target;if(i.id==='sbnavn'){const id=i.dataset.id,n=i.value.trim().replace(/\s+/g,' ');if(await sbNoter([id],{n})===0&&n)i.value='';else sbIgjen(id)}
  if(i.id==='sbz'){store.sbkol=9-i.value;if(loaded&&own)save();draw()}});
document.addEventListener('input',e=>{if(e.target.id==='sbz')document.querySelector('.sbw')?.style.setProperty('--k',9-e.target.value)});
const sbKopier=I=>desk.fs.writeFile('kopierbilder:',I.join('\n')),sbUkjent=()=>say('Couldn’t find the file. It may have been moved or deleted.');
const sbMappe=id=>desk.fs.writeFile('visbilde:',id).catch(sbUkjent);
const sbFinn=id=>SBV.find(x=>x.id===id),sbGjem=I=>{const skj=sbBare==='skjult';sbValgt.clear();return sbNoter(I,{h:skj?0:1},n=>`${n===1?'Picture':nf(n)+' pictures'} ${skj?'back in Screenshots':'hidden'}.`)};
async function sbSomBilde(x){try{const u=await desk.fs.readFile('stortbilde:'+x.id);if(!/^data:image\/(png|jpeg|webp);base64,/.test(u))throw Error('bilde');const g=medNavn(x.n);if(await settSpillbilde(g,u))say(`This is the picture for ${g.n} now.`)}catch(e){sbUkjent()}}
// Høyreklikk på et bilde. En bunke gjelder bildet som ligger øverst akkurat nå.
const sbPunkter=(x,velg)=>{const g=medNavn(x.n);return[['star',x.f?'Remove the star':'Star',()=>GDO.sbhjerte(x.id)],...(g.m||g.k.length?[['image','Use as game picture',()=>{if(!venterPåFil())sbSomBilde(x)}]]:[]),['copy','Copy',()=>shuKopier(x).then(()=>say('Picture copied.'),sbUkjent)],['folder','Show in folder',()=>sbMappe(x.id)],...(velg?[['check','Select',velg]]:[]),null,sbBare==='skjult'?['undo-2','Show again',()=>sbGjem([x.id])]:['eye-off','Hide',()=>sbGjem([x.id])],['trash-2','Delete',()=>sbSlettSpor([x.id]),{fare:true}]]};
// Slette: ett eller flere bilder til papirkurven i Windows, alltid etter et spørsmål. sbSlettes er de som er spurt om, og sbSlettFra er plassen i det store bildet når det var åpent.
let sbSlettes=[],sbSlettFra=-1;
function sbSlettSpor(I,fra=-1){
  glVoksSlutt();  const V=I.map(i=>sbFinn(i)||SBV.find(x=>x.id===i)).filter(Boolean),n=V.length;if(!n)return;sbSlettes=V.map(x=>x.id);sbSlettFra=fra;const f=V.filter(x=>x.f).length;
  bekreft(n===1?'Delete this picture?':`Delete ${nf(n)} pictures?`,`${n===1?`${sbNavn(V[0])}. `:''}${f?n===1?'It has a star. ':`${f===n?'All of them have':f===1?'1 has':`${nf(f)} have`} a star. `:''}${n===1?'The file goes':'The files go'} to the Recycle Bin.`,n===1?'Delete':`Delete ${nf(n)}`,'sbslettja');
}
async function sbSlettNaa(){
  const I=sbSlettes,fra=sbSlettFra;sbSlettes=[];sbSlettFra=-1;$('dlg').close();if(!I.length)return;const bort=new Set,valgt=I.filter(i=>sbValgt.has(i));let borte=0,feil=0;for(const i of valgt)sbValgt.delete(i);sbMerk();if(I.length>9)say(`Deleting ${nf(I.length)} pictures…`);
  for(const i of I)try{await desk.fs.writeFile('slettbilde:',i);bort.add(i)}catch(e){/ENOENT|ESTALE/.test(e.message)?borte++:feil++;console.warn(e)}
  if(bort.size){SB=SB.filter(x=>!bort.has(x[0]));sbNr++;for(const i of bort){sbValgt.delete(i);SBI.delete(i);SBR.delete(i);SBN.delete(i)}SBV=SBV.filter(x=>!bort.has(x.id));SBB=sbBunker(SBV)}for(const i of valgt)if(!bort.has(i))sbValgt.add(i);
  // Listen leses på nytt med en gang, så et bilde som ble flyttet eller hentet tilbake, stemmer.
  sbRaa='';sbSist=0;glBort();draw();hentSkjerm(0);
  say(feil||borte?`${bort.size?`${fl(bort.size,'picture')} deleted. `:''}Couldn’t delete ${fl(feil+borte,'picture')}: ${feil?'the file is in use, or Windows said no':'the file has been moved or changed'}.`:`${bort.size===1?'Picture':nf(bort.size)+' pictures'} deleted. You can get ${bort.size===1?'it':'them'} back from the Recycle Bin.`);
  // Gikk du gjennom bildene i det store vinduet, står du på det neste.
  if(fra>=0&&!feil&&!borte&&SBV.length)sbVis(Math.min(fra,SBV.length-1),false);
}
function sbMeny(e){
  const c=e.closest?.('#view .oqt[data-clb]');if(c){const x=sbFinn(c.dataset.clb);return x?sbPunkter(x):null}
  const b=e.closest?.('#view .sbo');if(!b)return null;const x=sbFinn(b.querySelector('.sbk').dataset.sb),L=SBM.get(b.dataset.bunke);if(!x||!L)return null;
  return sbPunkter(x,b.querySelector('.sbring')?()=>GDO.sbring(b.dataset.bunke):null);
}
const sbValg=(row,sw)=>row('Screenshots outside games','Include pictures from Windows that were taken when no game was running. They may be private',sw('vanlige',!!store.vanlige),'vanlige')+(sbSkjulte()?row('Hidden pictures',`${fl(sbSkjulte(),'picture')} you have hidden from Screenshots`,'<button class="bt" data-do="sbskjulte">Show them</button>'):''),harSkjult=()=>Object.values(store.bild||{}).some(o=>o.h&&!o.s),sbSkjulte=()=>{if(!harSkjult())return 0;hentSkjerm(3e5);return sbListe().H.length};
document.addEventListener('change',e=>{if(e.target.id!=='vanlige')return;if(venterPåFil())return draw();store.vanlige=e.target.checked;save()});
// Bilder med navn i søket, bare de som også vises på siden. Et navn på et privat bilde eller et skjult spill kommer aldri fram her.
const sbTreff=m=>{if(!Object.values(store.bild||{}).some(o=>o.n&&!o.h&&!o.s&&m(o.n)))return[];if(!SB)hentSkjerm().then(()=>SB&&q0()&&find());const T=new Map;for(const x of sbListe().L)if(x.navn&&m(x.navn)&&!T.has(SBR.get(x.id)))T.set(SBR.get(x.id),x);return[...T.values()].slice(0,sokN(3)).map(x=>[ic('image'),x.navn,'Screenshot',()=>sbAapne(x.id)])};
async function sbAapne(id){
  clGaa('bilde','');for(let i=0;i<50&&!(clBilder()&&document.querySelector('.sbw')&&sbFinn(id));i++)await new Promise(r=>setTimeout(r,100));
  if(!clBilder())return;sbFinn(id)?GDO.sbapne(id):sbUkjent();
}
// Et bilde på linjen for kvelden kan være utenfor søket. Da blar du i alle bildene.
// Fra Starred blar du bare i bildene med stjerne. Uten det går pilene videre til bilder uten.
let sbHel=null;const sbFraStjerne=()=>{const s=!!trykket?.closest?.('.sbfa');if(s){sbHel??=SBV;SBV=sbHel.filter(x=>x.f);SBB=sbBunker(SBV)}else if(sbHel&&!trykket?.closest?.('#dlg')){SBV=sbHel;SBB=sbBunker(SBV);sbHel=null}};
const GDO={sbvideo:()=>{const x=SBV[sbApen],o=x&&sbOpptak(x);if(!o)return;kvFra=Math.max(0,oqTil(o,(x.t-o.s)/1e3)-5);$('dlg').close();oqVis(o.id)},sbapne:id=>{sbFraStjerne();if(!SBV.some(x=>x.id===id)){SBV=sbListe().L;SBB=sbBunker(SBV)}sbVis(SBV.findIndex(x=>x.id===id))},sbneste:()=>sbVis(sbApen+1),sbforrige:()=>sbVis(sbApen-1),sbkveld:id=>{const b=SBB.find(b=>b.id===id);if(b)sbVis(SBV.indexOf(b.L[0]))},sbdet:()=>{sbDet=!sbDet;const x=SBV[sbApen];if(x)sbOm(x,SBB.find(b=>b.L.includes(x)))},
  sbhopp:id=>{sbTittVekk();$('sb-'+id)?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},sbspill:n=>{sbSpill=oqSpill=n;sbBunke='';sbAlle.clear();draw()},
  sbflere:()=>{const T=new Map;for(const x of sbListe()[sbBare==='skjult'?'H':'L'])T.set(x.n,(T.get(x.n)||0)+1);const synes=new Set([...document.querySelectorAll('[data-do=sbspill]')].map(b=>b.dataset.id)),r=document.querySelector('[data-do=sbflere]').getBoundingClientRect();meny([...T].filter(([n])=>!synes.has(n)).sort((a,b)=>b[1]-a[1]).map(([n,a])=>[spillIko(medNavn(n)),n,()=>GDO.sbspill(n),{h:nf(a)}]),r.left,r.bottom+4)},
  sbbred:id=>{sbBunke=sbBunke===id?'':id;sbGli(draw)},sballe:id=>{sbAlle.add(id);draw()},sbfav:()=>{sbBare=sbBare==='fav'?'':'fav';draw()},sbtilbake:()=>{sbBare='';sbValgt.clear();draw()},
  sbskjulte:()=>{sbBare='skjult';clGaa('bilde','')},
  sbring:id=>{const L=SBM.get(id)||[],av=L.every(x=>sbValgt.has(x.id));for(const x of L)av?sbValgt.delete(x.id):sbValgt.add(x.id);sbMerk()},sbnull:()=>{sbValgt.clear();sbMerk()},
  sbkopi:()=>{const V=SBV.filter(x=>sbValgt.has(x.id)),I=V.map(x=>x.id);(V.length===1?shuKopier(V[0]):sbKopier(I)).then(()=>{sbValgt.clear();sbMerk();say(I.length===1?'Picture copied.':`${nf(I.length)} pictures copied. Paste them in a folder or a chat.${shuMange(V)}`)},sbUkjent)},sbskjul:()=>sbGjem([...sbValgt]),sbslett:()=>sbSlettSpor(SBV.filter(x=>sbValgt.has(x.id)).map(x=>x.id)),sbslett2:()=>{const x=SBV[sbApen];if(x)sbSlettSpor([x.id],sbApen)},sbslettja:sbSlettNaa,
  sbhjerte:id=>{const x=sbFinn(id);if(x)sbNoter([id],{f:x.f?0:1})},sbhjerte2:async()=>{const x=SBV[sbApen];if(x){await sbNoter([x.id],{f:x.f?0:1});sbIgjen(x.id)}},
  sbkopi2:()=>{const x=SBV[sbApen],s=$('sbkp')?.lastElementChild;if(x)shuKopier(x).then(()=>s.textContent='Copied',sbUkjent)},
  sbvanlige:()=>{store.vanlige=true;undone=tilFør({vanlige:false});save();draw();say('Pictures outside games are shown too. You can change it in Settings.',true)},
  sbmappe:()=>{const x=SBV[sbApen];if(x)sbMappe(x.id)}};
