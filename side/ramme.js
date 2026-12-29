/* Rammen rundt siden: menyen med levende tall, og statuslinjen nederst. Settes inn foran start.js av build.py. */
/* ---------- Stien ---------- */
const FANENAVN={bib:'Library',ko:'Up next',tid:'Time and stats'},UTFNAVN={boss:'Boss',krig:'War',alt:'All',norge:'World',league:'League',market:'Game Market',fantasy:'Fantasy'};
// Stien er alltid den samme for en side, uansett hvordan du kom dit. Hvert ledd er [navn, adresse, det som skal åpnes først].
function sti(){
  const P=k=>{const p=PAGES.find(x=>x[0]===k);return[p[1],k]},S={next:['oversikt','Next'],uka:['oversikt','Your week'],snart:['samlekort','Coming up'],utenom:['oversikt','What stands out'],versjoner:['innstillinger','Version history'],lest:['innstillinger','Is everything read?'],jakten:['samlekort','Frames'],milepaeler:['samlekort','Milestones'],veien:['samlekort','Road'],progkort:['samlekort','Programs'],albumet:['samlekort','Album'],ferdig:['samlekort','Finished games'],okt:['okter',page==='okt'&&eoHer()?vis(eoHer().n):'Session'],kveld:['okter',page==='kveld'&&afHer()?afTittel(afHer()):'Evening'],klippvis:['clips',oqX?kvNavn(oqX):'Clip'],to:['spill','Compare'],stats:['spill','All stats'],graf:['spill','Your graphs'],prest:['spill','Achievements'],hylle:['spill',page==='hylle'?hsHer()?.n||'Shelf':'']}[page];
  if(S)return[P(S[0]),...(S[0]==='spill'?[page==='hylle'?[FANENAVN.bib,'spill','bib']:[FANENAVN.tid,'spill','tid']]:[]),[S[1]]];
  if(page==='spill')return sideNavn?[P('spill'),komHer()?[FANENAVN.ko,'spill','ko']:[FANENAVN.bib,'spill','bib'],[visX(medNavn(sideNavn))]]:[P('spill'),[FANENAVN[spillFane()]]];
  if(page==='pc-tid'&&pcProg())return[[...P('pc-tid'),'pcover'],[vis(pcProg())]];
  if(page==='pc-tid'&&pcFane!=='pcover')return[[...P('pc-tid'),'pcover'],[PCFANER[pcFane]]];
  if(page==='ai'){const id=aiHer(),r=id&&AINAA?.L.find(r=>r.id===id);return id?[[...P('ai'),'ainaa'],[r?.tit?r.tit.length>26?r.tit.slice(0,25).trimEnd()+'…':r.tit:'Session']]:aiFane==='ainaa'?[P('ai')]:aiFane==='aipro'&&aiValgt?[[...P('ai'),'ainaa'],[AIFANER.aipro[0],'ai','aipro'],[aiNavn(aiValgt==='?'?'':aiValgt)]]:[[...P('ai'),'ainaa'],[AIFANER[aiFane][0]]]}
  if(page==='musikk'){const{a,hva,n}=muAdr(),l=lstHer();return l?[[...P('musikk'),'muover'],[MUFANER.mulister,'musikk','mulister'],[l.n]]:a?[[...P('musikk'),'muover'],...(hva?[[artNavnet(a),artAdr(a).slice(1)],[n]]:[[MUFANER.muart,'musikk','muart'],[artNavnet(a)]])]:muFane==='muover'?[P('musikk')]:[[...P('musikk'),'muover'],[MUFANER[muFane]]]}
  return page==='challenges'&&fane!=='alt'?[[...P('challenges'),'alt'],[UTFNAVN[fane]]]:[P(page)];
}
// Bytter bare det som er nytt, så et trykk og tastaturet ikke mister plassen når et tall endres.
function menySett(e,h){
  if(e.dataset.h===h)return;e.dataset.h=h;const n=document.createElement('div');n.innerHTML=h;const f=e.contains(document.activeElement)&&document.activeElement.dataset.nk;likGjor(e,n);if(f&&!e.contains(document.activeElement))e.querySelector(`[data-nk="${CSS.escape(f)}"]`)?.focus({preventScroll:true});
}
function likGjor(a,b){
  const N=[...b.childNodes];
  N.forEach((n,i)=>{
    const g=a.childNodes[i];if(!g)return a.append(n);
    if(g.nodeType===3&&n.nodeType===3){if(g.data!==n.data)g.data=n.data;return}
    // En klokke som teller, og en knapp som gjelder noe annet, byttes helt.
    if(g.nodeName!==n.nodeName||g.nodeType!==1||g.dataset.nk!==n.dataset.nk||g.dataset.do!==n.dataset.do||g.dataset.id!==n.dataset.id||n.classList.contains('ntid'))return g.replaceWith(n);
    for(const{name}of[...g.attributes])if(!n.hasAttribute(name))g.removeAttribute(name);for(const{name,value}of n.attributes)if(g.getAttribute(name)!==value)g.setAttribute(name,value);likGjor(g,n);
  });
  while(a.childNodes.length>N.length)a.lastChild.remove();
}
// Fanene i Games og Challenges får hver sin plass i historikken, så Back går til den forrige.
function huskFane(){
  const f=page==='okter'?'okt-'+oktV:page==='spill'&&!sideNavn?spillFane():page==='challenges'?fane:page==='pc-tid'?pcFane:page==='musikk'&&!msArtist()&&!lstHer()?abFaneNk():page==='to'?'cm-'+cmVis:page==='prest'?'pq-'+pqVis:page==='ai'&&!aiHer()?aiFane+(aiFane==='aipro'&&aiValgt?'~'+aiValgt:''):'';if(!f||history.state?.sf===f)return;
  try{history.state?.sf?history.pushState({sf:f},''):history.replaceState({sf:f},'')}catch{}
}
addEventListener('popstate',e=>{const f=e.state?.sf;if(!f)return;const samme=location.hash==='#'+page;if(has(FANENAVN,f)){if(sfane===f)return;sfane=f}else if(has(UTFNAVN,f)){if(fane===f)return;fane=f}else if(has(PCFANER,f)){if(pcFane===f)return;pcFane=f}else if(has(MUFANER,f.split('~')[0])){const[m,...g]=f.split('~');if(abFaneNk()===f)return;muFane=m;if(m==='muart')abSj=g.join('~')}else if(has(AIFANER,f.split('~')[0])){const[m,...g]=f.split('~'),v=g.join('~');if(aiFane===m&&aiValgt===v)return;aiFane=m;aiValgt=v}else if(f.startsWith('okt-')){if(oktV===f.slice(4))return;oktV=f.slice(4)}else if(f.startsWith('cm-')){if(cmVis===f.slice(3))return;cmVis=f.slice(3)}else if(f.startsWith('pq-')){if(pqVis===f.slice(3))return;pqVis=f.slice(3)}else return;if(samme)draw()});
function tegnSti(){
  huskFane();
  const S=sti();
  // Toppen har ingen vei. Den står foran navnet på siden (vei.js), og her bare for skjermlesere.
  menySett($('where'),menyForm()==='mob'?`<button id="mobk" data-do="mobmeny" aria-expanded="${mobApen}" aria-label="Menu, ${esc(undTittel()?.[0]||S.at(-1)[0])}"><span class="el">${(u=>u?`<i class="mobover">${esc(u[1])} / </i>`:'')(undTittel())}${esc(undTittel()?.[0]||S.at(-1)[0])}</span>${ic('chevron-down')}</button>`:`<nav class="skjul" aria-label="You are here">${S.map(([n],i)=>i===S.length-1?`<b>${esc(n)}</b>`:`<span>${esc(n)}</span>`).join('')}</nav>`);
}
// Alt og pil, og knappene på siden av musa, går fram og tilbake som i en nettleser.
document.addEventListener('keydown',e=>{if(!e.altKey||e.ctrlKey||e.shiftKey||e.metaKey||!/^Arrow(Left|Right)$/.test(e.key)||$('dlg').open||e.target.closest?.('input,textarea,select,[contenteditable],[aria-keyshortcuts*="Alt+Arrow"]'))return;e.preventDefault();e.key==='ArrowLeft'?history.back():history.forward()});
for(const h of['mousedown','mouseup'])document.addEventListener(h,e=>{if(e.button!==3&&e.button!==4)return;e.preventDefault();if(h==='mouseup'&&!$('dlg').open)e.button===3?history.back():history.forward()});
/* ---------- Menyen ---------- */
// Korte tall til høyre i menyen. Under ett minutt står det ingenting.
// Tiden i dag for et spill i menyen, skrevet likt enten det er åpent eller ikke. Klokka med sekunder står bare på Overview.
const menyTid=(åpent,m)=>kortTid(m)||(åpent?'Just started':'Not today');
const kortTid=m=>m<1?'':egenTid(m)||(m<60?`${Math.floor(m)} min`:`${Math.floor(m/60)} h ${p2(Math.floor(m%60))}`);
const menyTall={
  // Skjermbilder du ikke har sett ennå.
  clips:()=>{const n=sbNye();return n?`<em>${nf(n)} new</em>`:''},
  spill:()=>kortTid(iDag('c:Spill')),'pc-tid':()=>kortTid(iDag('')),musikk:()=>kortTid(add(lyDag(key(Date.now())).map(x=>x.m))/60),ai:()=>{const v=(AINAA?.L||[]).filter(r=>!ayFast(r)&&aiVenter(r)).length,j=AINAA?AINAA.L.filter(r=>!ayFast(r)&&aiKol(r)==='jobb').length:new Set(ais.filter(x=>Date.now()-x.t<12e4).map(x=>x.a+x.id)).size;return v?`<em>${v} ${v===1?'waits':'wait'}</em>`:j?`${j} working`:kortTid(iDagAi(0))},okter:()=>{const SK=skjulteNavn(),n=gameSess().filter(x=>key(x.e)===key(Date.now())&&!SK.has(likt(x.n))).length;return n?n+' today':''},
  // Kort som er nye siden du sist så på beskjedene.
  samlekort:()=>{const n=(Array.isArray(store.varsler)?store.varsler:[]).filter(v=>v?.t==='kort'&&!v.l&&!v.lest).length;return n?`<em>${n} new</em>`:''},
  challenges:()=>{const l=store.league&&Array.isArray(store.league.lag)&&Array.isArray(store.league.hist)?liga():null,G=aapentSpill();if(!l||l.lag.length<3||!G||!l.lag.includes(G.n)||skjulteNavn().has(likt(G.n)))return'';return plass(stilling(l,l.uke).findIndex(t=>t.n===G.n)+1)}};
let underApen=false;try{underApen=localStorage.getItem('altmulig-under')==='1'}catch{}
let grpBytt=[];try{grpBytt=JSON.parse(localStorage.getItem('altmulig-grpbytt')||'[]');if(!Array.isArray(grpBytt))grpBytt=[]}catch{}
const menySide=()=>({next:'oversikt',uka:'oversikt',utenom:'oversikt',versjoner:'innstillinger',lest:'innstillinger',snart:'samlekort',jakten:'samlekort',milepaeler:'samlekort',veien:'samlekort',progkort:'samlekort',albumet:'samlekort',ferdig:'samlekort',okt:'okter',kveld:'okter',to:'spill',stats:'spill',graf:'spill',prest:'spill',hylle:'spill',klippvis:'clips'})[page]||page;
// De tre spillene du spilte sist, uten de skjulte.
function menySpill(){const SK=skjulteNavn(),G=aapentSpill(),V=new Set,L=[];for(const x of[...(G?[{n:G.n}]:[]),...gameSess().slice(-200).reverse()]){const k=likt(x.n);if(V.has(k)||SK.has(k)||SK.has(likt(navnEkte(x.n))))continue;V.add(k);L.push(x.n);if(L.length===3)break}return L}
function tegnMeny(){
  const F=menyForm(),kol=F==='liste',bred=F==='fliser'||F==='mob',app=$('app');app.dataset.meny=F;if(bred&&F!=='mob'&&underApen)app.dataset.under='';else delete app.dataset.under;
  if(undMeny())undKom(tkHer());const her=menySide(),k=kol?tegnKolonner():(tkRydd(),''),spilt=page==='spill'&&sideNavn&&undSpill();
  const nGr=new Set(store.links.map(l=>l.g).filter(Boolean)).size;
  const lenke=([p,n,i])=>`<div class="ml"${F==='fliser'?` style="--fk:${FFARGE[p]||'var(--acc)'}"`:''}><a href="#${p}" data-nk="${p}" ${her===p&&!(p==='spill'&&spilt)?'aria-current="page"':''}>${ic(i)}<span>${n}</span><small>${loaded||demo?menyTall[p]?.()||(F==='fliser'&&p==='snarveier'&&nGr?fl(nGr,'group'):''):''}</small></a>${p==='spill'&&bred?`<button data-do="under" data-nk="under" aria-expanded="${underApen}" aria-label="Pages in Games">${ic('chevron-down')}</button>`:''}</div>${p==='spill'&&underApen&&bred?`<div class="mu2">${Object.entries(FANENAVN).map(([k,t])=>`<button data-do="undertil" data-id="${k}" data-nk="u-${k}" ${page==='spill'&&!sideNavn&&spillFane()===k?'aria-current="page"':''}>${t}</button>`).join('')}</div>`:''}`;
  if(F==='mob')menySett($('nav'),[...TKDELER.flatMap(d=>tkSider(d[0])),PAGES.at(-1)].map(p=>undRad(p,{tall:loaded||demo?menyTall[p[0]]?.()||'':'',merk:!(p[0]==='spill'&&spilt)})).join(''));else if(!kol)menySett($('nav'),menySider().map(lenke).join('')+`<div class="ml"><button data-do="mermeny" data-nk="mer" aria-haspopup="menu" ${menyForm()==='topp'&&menySide()==='clips'?'aria-current="page"':''}>${ic('ellipsis')}<span>More</span></button></div>`);
  const G=aapentSpill(),L=menySpill(),her2=page==='spill'&&sideNavn?likt(medNavn(sideNavn).m||sideNavn):'';
  menySett($('minespill'),(!kol||k==='spille')&&(L.length||planIdag())?`<h6>Your games</h6>${menyPlan(F==='ikoner')}${L.filter(n=>n!==planIdag()).map(n=>{const m=mins(0,'a:'+n);return`<a href="${sideAdr(sideFor(medNavn(n)))}" data-nk="s-${esc(n)}" ${F==='ikoner'?`data-tip="${esc(vis(n))}" `:`data-spill="${esc(n)}" `}${likt(n)===her2?'aria-current="page"':''}>${kol?`<span class="tki">${spillIko(medNavn(n))}${G?.n===n?'<i class="gaar" role="img" aria-label="Running"></i>':''}</span><span class="tks"><b class="el">${esc(vis(n))}</b><small>${menyTid(G?.n===n,m)}</small></span>`:`${spillIko(medNavn(n))}<span class="el">${esc(vis(n))}</span><small>${G?.n===n?`<i class="gaar" role="img" aria-label="Running"></i>${menyTid(true,m)}`:kortTid(m)}</small>`}</a>`}).join('')}`:'');
  const q=night(),N=[...new Set(store.links.map(l=>l.g).filter(Boolean))].sort((a,b)=>(b===q)-(a===q)),aapen=(g,i)=>(i===0)!==grpBytt.includes(g);
  menySett($('quick'),kol&&k!=='hjem'?'':N.map((g,i)=>{const S=store.links.filter(l=>l.g===g),o=aapen(g,i);return`<h6><button data-do="grpvis" data-id="${esc(g)}" data-nk="g-${esc(g)}" aria-expanded="${o}">${esc(vis(g))}${ic('chevron-down')}</button></h6>${o?`<div class="qik">${S.slice(0,12).map(l=>`<button data-do="open" data-id="${l.id}" data-nk="l-${l.id}" title="${esc(l.n)}">${lenkeIko(l)}<span class="skjul">${esc(l.n)}</span></button>`).join('')}</div>`:''}`}).join(''));
  const t=$('inng');if(menySide()==='innstillinger')t.setAttribute('aria-current','page');else t.removeAttribute('aria-current');
  undSyn();
}
/* ---------- Bunnlinjen ---------- */
// Hvor hardt PC-en jobber, som en ring som fylles.
const slRing=(p,n,hva)=>{const v=Math.max(0,Math.min(100,Math.round(p)||0));return`<button class="slr ${n.toLowerCase()}" data-do="pcmore" data-nk="slr${n}" data-tip="${hva}. Open Your PC now" aria-label="${hva} ${v}%"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15"/><circle cx="18" cy="18" r="15" style="stroke-dasharray:${(v*.9425).toFixed(1)} 95"/></svg><span><b>${v}%</b><small>${n}</small></span></button>`};
function tegnStatus(){
  if(musDra!==null||volDra!==null)return; // ikke bytt linjen under musa mens du drar i sangen eller volumet
  const ingen=store.linje===false,R=ingen||!perf?'':slRing(perf.c,'CPU','Processor')+(perf.g!==null?slRing(perf.g,'GPU','Graphics card'):''),e=$('slin'),M=musFelt(e,(ingen?'':`<div class="ltm">${ltHtml()}</div>`)+R);e.hidden=ingen&&!M;lyrSjekk(!!M);if(e.hidden)return menySett(e,'');
  if(M){menySett(e,M);return musFyll()}
  const on=!!child,V=[],ting=(k,i,t,tip)=>`<button data-do="slgaa" data-id="${k}" data-tip="${esc(tip)}" aria-label="${t}. ${esc(tip)}">${i}<span>${t}</span></button>`;
  V.push(ting('innstillinger',`<i class="prikk ${on&&!pauset?'':'av'}"></i>`,demo?'Sample data':on?pauset?'Paused':'Tracking':'Tracking is off','Open Settings'));
  const SK=skjulteNavn(),l=store.league&&Array.isArray(store.league.lag)&&Array.isArray(store.league.hist)?liga():null;if(l&&lHva(l)==='tid'&&l.lag.length>=3){const T=stilling(l,l.uke,'tid').filter(t=>!SK.has(likt(t.n))),d=T.length>1?T[0].min-T[1].min:0;if(d>=1&&T[0].min>=1)V.push(ting('league',ic('trophy'),`${esc(vis(T[0].n))} leads by ${dur(d)}`,'Open League'))}
  menySett(e,`<div class="slv">${V.join('')}${ltHtml()}${musHint()}</div><div class="slh">${own&&newV?ting('oppdater',ic('download'),'An update is ready','Update'):''}${R}</div>`);
}
const RAMDO={stitil:x=>{if(/^musikk\/./.test(x)&&!has(MUFANER,x.slice(7))){location.hash=x.slice(0,-1);return}const[a,f]=x.split('/');if(has(PCFANER,f))pcFane=f;else if(has(MUFANER,f)){muFane=f;msAntall=1}else if(has(UTFNAVN,f))velgFane(f);else if(has(AIFANER,f)){AISDO.aifane(f);return}else if(f)BDO.sfane(f);if(location.hash==='#'+a)draw();else location.hash=a},
  under:()=>{underApen=!underApen;try{localStorage.setItem('altmulig-under',underApen?'1':'0')}catch{}draw()},undertil:k=>{if(!clFane(k))return;BDO.sfane(k);location.hash='spill'},
  grpvis:g=>{grpBytt=grpBytt.includes(g)?grpBytt.filter(x=>x!==g):[...grpBytt,g].slice(-40);try{localStorage.setItem('altmulig-grpbytt',JSON.stringify(grpBytt))}catch{}draw()},
  mermeny:()=>{const r=document.querySelector('[data-do=mermeny]').getBoundingClientRect(),til=h=>()=>{location.hash=h};meny([...(menyForm()==='topp'?[['video','Clips',til('clips')]]:[]),['circle-check','Next',til('next')],['calendar','Your week',til('uka')],['layers','Frames',til('jakten')],['flag','Milestones',til('milepaeler')],['calendar-days','Coming up',til('snart')],['chart-column','All stats',til('stats')],['versus','Compare',til('to')],['chart-line','New graph',()=>DO.gny()]],r.left,r.bottom+4)},
  slgaa:k=>{if(k==='oppdater')return DO.update();if(k==='nytt')return DO.news();if(k==='pass'||has(UTFNAVN,k))return FLDO.seutf(k);if(k==='innstillinger')velgDel('General');location.hash=k}};
