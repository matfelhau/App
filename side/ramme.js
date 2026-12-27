/* Rammen rundt siden: pilene og stien øverst, menyen med levende tall, og statuslinjen nederst. Settes inn foran start.js av build.py. */
/* ---------- Pilene og stien ---------- */
const FANENAVN={bib:'Library',ko:'Up next',tid:'Time and stats',bilder:'Screenshots'},UTFNAVN={norge:'Across Norway',league:'League',market:'Game Market',fantasy:'Fantasy',pass:'Battle pass'};
// Stien er alltid den samme for en side, uansett hvordan du kom dit. Hvert ledd er [navn, adresse, det som skal åpnes først].
function sti(){
  const P=k=>{const p=PAGES.find(x=>x[0]===k);return[p[1],k]},S={uka:['oversikt','Your week'],snart:['oversikt','Coming up'],jakten:['samlekort','Your hunt'],to:['spill','Two games'],graf:['spill','Your graph']}[page];
  if(S)return[P(S[0]),...(S[0]==='spill'?[[FANENAVN.tid,'spill','tid']]:[]),[S[1]]];
  if(page==='spill')return sideNavn?[P('spill'),[FANENAVN.bib,'spill','bib'],[medNavn(sideNavn).n]]:[P('spill'),[FANENAVN[spillFane()]]];
  return page==='challenges'?[P('challenges'),[UTFNAVN[fane]||'']]:[P(page)];
}
function tegnSti(){
  const S=sti(),h=`<button class="bt ikon pil" data-do="tilbake1" aria-label="Back" title="Back" ${window.navigation&&!navigation.canGoBack?'disabled':''}>${ic('arrow-left')}</button><button class="bt ikon pil" data-do="fram1" aria-label="Forward" title="Forward" ${window.navigation&&!navigation.canGoForward?'disabled':''}>${ic('arrow-right')}</button><nav aria-label="You are here">${S.map(([n,a,f],i)=>i===S.length-1?`<b class="el" aria-current="location">${esc(n)}</b>`:`<button class="el" data-do="stitil" data-id="${a}/${f||''}">${esc(n)}</button>${ic('chevron-right')}`).join('')}</nav>`;
  const w=$('where');if(w.dataset.h!==h){w.dataset.h=h;w.innerHTML=h}
}
/* ---------- Menyen ---------- */
// Korte tall til høyre i menyen. Under ett minutt står det ingenting.
const kortTid=m=>m<1?'':egenTid(m)||(m<60?`${Math.floor(m)} min`:`${Math.floor(m/60)} h ${p2(Math.floor(m%60))}`);
const menyTall={
  spill:()=>kortTid(iDag('c:Spill')),'pc-tid':()=>kortTid(iDag('')),okter:()=>{const n=gameSess().filter(x=>key(x.e)===key(Date.now())).length;return n?n+' today':''},
  // Kort som er nye siden du sist så på beskjedene.
  samlekort:()=>{const n=(Array.isArray(store.varsler)?store.varsler:[]).filter(v=>v?.t==='kort'&&!v.l&&!v.lest).length;return n?`<em>${n} new</em>`:''},
  challenges:()=>{const l=store.league&&Array.isArray(store.league.lag)&&Array.isArray(store.league.hist)?liga():null,G=playing();if(!l||l.lag.length<3||!G||!l.lag.includes(G.n))return'';return plass(stilling(l,l.uke).findIndex(t=>t.n===G.n)+1)}};
let underApen=false;try{underApen=localStorage.getItem('altmulig-under')==='1'}catch{}
let grpBytt=[];try{grpBytt=JSON.parse(localStorage.getItem('altmulig-grpbytt')||'[]');if(!Array.isArray(grpBytt))grpBytt=[]}catch{}
const menySide=()=>({uka:'oversikt',snart:'oversikt',jakten:'samlekort',to:'spill',graf:'spill'})[page]||page;
// De tre spillene du spilte sist, uten de skjulte.
function menySpill(){const SK=skjulteNavn(),G=playing(),V=new Set,L=[];for(const x of[...(G?[{n:G.n}]:[]),...gameSess().slice(-200).reverse()]){const k=likt(x.n);if(V.has(k)||SK.has(k)||SK.has(likt(vis(x.n))))continue;V.add(k);L.push(x.n);if(L.length===3)break}return L}
function tegnMeny(){
  const her=menySide(),sett=(e,h)=>{if(e.dataset.h===h)return;const f=e.contains(document.activeElement)&&document.activeElement.dataset.nk;e.dataset.h=h;e.innerHTML=h;if(f)e.querySelector(`[data-nk="${CSS.escape(f)}"]`)?.focus({preventScroll:true})};
  const lenke=([p,n,i])=>`<div class="ml"><a href="#${p}" data-nk="${p}" ${her===p&&!(p==='spill'&&sideNavn&&menySpill().some(q=>likt(q)===likt(medNavn(sideNavn).m||sideNavn)))?'aria-current="page"':''}>${ic(i)}<span>${n}</span><small>${loaded||demo?menyTall[p]?.()||'':''}</small></a>${p==='spill'?`<button data-do="under" data-nk="under" aria-expanded="${underApen}" aria-label="Pages in Games">${ic('chevron-down')}</button>`:''}</div>${p==='spill'&&underApen?`<div class="mu2">${Object.entries(FANENAVN).map(([k,t])=>`<button data-do="undertil" data-id="${k}" data-nk="u-${k}" ${page==='spill'&&!sideNavn&&spillFane()===k?'aria-current="page"':''}>${t}</button>`).join('')}</div>`:''}`;
  sett($('nav'),PAGES.slice(0,-1).map(lenke).join('')+`<div class="ml"><button data-do="mermeny" data-nk="mer" aria-haspopup="menu">${ic('ellipsis')}<span>More</span></button></div>`);
  const G=playing(),L=menySpill(),her2=page==='spill'&&sideNavn?likt(medNavn(sideNavn).m||sideNavn):'';
  sett($('minespill'),L.length?`<h6>Your games</h6>${L.map(n=>{const m=mins(0,'a:'+n);return`<a href="${sideAdr(sideFor(medNavn(n)))}" data-nk="s-${esc(n)}" ${likt(n)===her2?'aria-current="page"':''}>${spillIko(medNavn(n))}<span class="el">${esc(vis(n))}</span><small>${G?.n===n?`<i class="gaar" role="img" aria-label="Running"></i>${kortTid(nowMin())||'Now'}`:kortTid(m)}</small></a>`}).join('')}`:'');
  const q=night(),N=[...new Set(store.links.map(l=>l.g).filter(Boolean))].sort((a,b)=>(b===q)-(a===q)),aapen=(g,i)=>(i===0)!==grpBytt.includes(g);
  sett($('quick'),N.map((g,i)=>{const S=store.links.filter(l=>l.g===g),o=aapen(g,i);return`<h6><button data-do="grpvis" data-id="${esc(g)}" data-nk="g-${esc(g)}" aria-expanded="${o}">${esc(vis(g))}${ic('chevron-down')}</button></h6>${o?`<div class="qik">${S.slice(0,12).map(l=>`<button data-do="open" data-id="${l.id}" data-nk="l-${l.id}" title="${esc(l.n)}">${lenkeIko(l)}<span class="skjul">${esc(l.n)}</span></button>`).join('')}</div>`:''}`}).join(''));
  const t=$('inng');if(page==='innstillinger')t.setAttribute('aria-current','page');else t.removeAttribute('aria-current');
}
/* ---------- Statuslinjen ---------- */
function tegnStatus(){
  const e=$('slin');e.hidden=store.linje===false;if(e.hidden)return;
  const on=!!child,V=[],H=[],ting=(k,i,t,tip)=>`<button data-do="slgaa" data-id="${k}" data-tip="${esc(tip)}">${i}<span>${t}</span></button>`;
  V.push(ting('innstillinger',`<i class="prikk ${on&&!pauset?'':'av'}"></i>`,demo?'Sample data':on?pauset?'Paused':'Tracking':'Tracking is off','Open Settings'));
  const l=store.league&&Array.isArray(store.league.lag)&&Array.isArray(store.league.hist)?liga():null;if(l&&lHva(l)==='tid'&&l.lag.length>=3){const T=stilling(l,l.uke,'tid'),d=T[0].min-T[1].min;if(T[0].min>=1&&d>=1)V.push(ting('league',ic('trophy'),`${esc(vis(T[0].n))} leads by ${dur(d)}`,'Open League'))}
  const{V:N,m}=nVei();if(N.length){const r=reise(m),i=r.P.findLastIndex(([,k])=>k<=r.km+1e-9),n=r.P[Math.min(i+1,r.P.length-1)];V.push(ting('norge',ic('footprints'),`${nf(Math.max(0,Math.ceil(n[1]-r.km)))} km to ${esc(n[0])}`,'Open Across Norway'))}
  if(perf){H.push(ting('oversikt',ic('cpu'),perf.c+'%','Processor'));if(perf.g!==null)H.push(ting('oversikt',ic('gauge'),perf.g+'%','Graphics card'))}
  const D=info?.disks?.[0];if(D)H.push(ting('oversikt',ic('hard-drive'),`${nf(D[1])} GB free`,'Disk '+D[0]));
  if(own)H.push(newV?ting('oppdater',ic('download'),`MAYA ${esc(newV)} is ready`,'Update now'):ting('nytt',ic('check'),`MAYA ${esc(own.version)}`,'You have the newest version. See what is new'));
  const h=`<div>${V.join('')}</div><div>${H.join('')}</div>`;if(e.dataset.h===h)return;e.dataset.h=h;e.innerHTML=h;e.querySelectorAll('[data-tip]').forEach(b=>b.setAttribute('aria-label',`${b.textContent}. ${b.dataset.tip}`));
}
const RAMDO={tilbake1:()=>history.back(),fram1:()=>history.forward(),stitil:x=>{const[a,f]=x.split('/');if(f)BDO.sfane(f);if(location.hash==='#'+a)draw();else location.hash=a},
  under:()=>{underApen=!underApen;try{localStorage.setItem('altmulig-under',underApen?'1':'0')}catch{}draw()},undertil:k=>{BDO.sfane(k);location.hash='spill'},
  grpvis:g=>{grpBytt=grpBytt.includes(g)?grpBytt.filter(x=>x!==g):[...grpBytt,g].slice(-40);try{localStorage.setItem('altmulig-grpbytt',JSON.stringify(grpBytt))}catch{}draw()},
  mermeny:()=>{const r=document.querySelector('[data-do=mermeny]').getBoundingClientRect(),til=h=>()=>{location.hash=h};meny([['calendar','Your week',til('uka')],['flag','Coming up',til('snart')],['layers','Your hunt',til('jakten')],['versus','Two games',til('to')],['chart-line','New graph',()=>DO.gny()]],r.left,r.bottom+4)},
  slgaa:k=>{if(k==='oppdater')return DO.update();if(k==='nytt')return DO.news();if(has(UTFNAVN,k))return FLDO.seutf(k);location.hash=k}};
