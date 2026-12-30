/* Faner over siden: flere sider åpne samtidig. Settes inn foran start.js av build.py. */
// Hver fane er {id, h: adressen uten #, f: fanen inne i Games eller Challenges, r: hvor langt siden er rullet, v: valgene på siden}. Raden vises når det er to eller flere.
const FAMAKS=12,FASIDER={next:['Next','circle-check'],uka:['Your week','calendar'],snart:['Coming up','flag'],utenom:['What stands out','sparkles'],versjoner:['Version history','history'],lest:['Is everything read right?','check'],jakten:['Frames','layers'],milepaeler:['Milestones','flag'],veien:['Road','route'],progkort:['Program cards','monitor'],albumet:['Album','book-open'],ferdig:['Finished game','flag'],okt:['Session','history'],kveld:['Evening','history'],to:['Compare','versus'],stats:['All stats','chart-column'],graf:['Your graphs','chart-line'],prest:['Achievements','trophy'],hylle:['Shelf','layers']};
let faL=[],faNaa='',faLukket=[],faRull=null,faVei=false,faNr=1,faLest=false;
try{const d=JSON.parse(localStorage.getItem('altmulig-faner')||'{}');if(Array.isArray(d.L))faL=d.L.filter(t=>t&&typeof t.h==='string'&&/^[\w-]+(\/.*)?$/.test(t.h)).slice(0,FAMAKS).map(t=>({id:'f'+faNr++,...(t.h==='spill'&&/^(bilder|klipp)$/.test(t.f)?{h:t.f==='bilder'?'clips/screenshots':'clips',f:''}:{h:t.h,f:typeof t.f==='string'?t.f:''}),r:+t.r||0}));faNaa=faL[d.i]?.id||faL[0]?.id||''}catch{}
const faPaa=()=>store.faner!==false,faAktiv=()=>faL.find(t=>t.id===faNaa);
const faHusk=()=>{try{localStorage.setItem('altmulig-faner',JSON.stringify({i:faL.findIndex(t=>t.id===faNaa),L:faL.map(({h,f,r})=>({h,f,r}))}))}catch{}};
const faRuller=()=>{if(!document.body.classList.contains('own'))return document.scrollingElement;const d=document.querySelector('.idd');return d&&getComputedStyle(d).overflowY==='auto'?d:$('main')};
const faHer=()=>page==='spill'&&sideNavn?'spill/'+encodeURIComponent(sideNavn):['ferdig','milepaeler','okt','kveld','hylle','musikk','ai','pc-tid','graf','stats','clips'].includes(page)?location.hash.slice(1):page,faSubNaa=()=>page==='spill'&&!sideNavn?spillFane():page==='challenges'?fane:page==='pc-tid'&&pcFane!=='pcover'?pcFane:'';
// Valgene som følger med fanen, så to faner kan vise hver sin periode, dag eller serie.
const faValg=()=>({peri,per,serie,valgt,dagV,filt}),faSett=v=>{if(v){peri=v.peri;per=v.per;serie=v.serie;valgt=v.valgt;dagV=v.dagV;filt=v.filt}};
// [navn, ikon] for en fane.
function faNavn(t){
  const[p,...R]=t.h.split('/');if(p==='hylle'){const N=R.map(i=>hyller().find(h=>h.id===i)?.n).filter(Boolean);return[esc(N.join(' and ')||'Shelf'),ic('layers')]}if(p==='spill'&&R.length){let n='';try{n=decodeURIComponent(R.join('/'))}catch{}const x=medNavn(n);return[visX(x),spillIko(x)]}
  if(p==='spill'&&has(FANENAVN,t.f))return[FANENAVN[t.f],ic({bib:'gamepad-2',ko:'list',tid:'chart-line'}[t.f])];if(p==='challenges'&&t.f!=='alt'&&has(UTFNAVN,t.f))return[UTFNAVN[t.f],ic(UFIKON[t.f])];
  if(p==='pc-tid'&&R.length){let n='';try{n=decodeURIComponent(R.join('/'))}catch{}return[esc(vis(n)),ico(n)]}
  if(p==='ai')return['AI',ic('sparkles')];if(p==='musikk'&&R.length){let n='';try{n=decodeURIComponent(R.join('/'))}catch{}return[esc(artNavnet(n)),ic('music')]}
  const s=FASIDER[p]||PAGES.find(q=>q[0]===p)?.slice(1);return s?[s[0],ic(s[1])]:['Overview',ic('layout-grid')];
}
// Fanen for et spill som er skjult eller borte, tas bort. Den du er på, blir stående til du går videre.
const faFinnes=(t,SK)=>{if(!t.h.startsWith('spill/'))return true;try{const x=medNavn(decodeURIComponent(t.h.slice(6)));return!!(x.m||x.k.length||komSpill(x.n))&&!SK.has(likt(x.n))&&!SK.has(likt(x.m||x.n))}catch{return false}};
// Der MAYA åpner: fanen du sto på sist, like langt nede på siden. Settings er ikke et sted å begynne.
function faStart(){
  const t=faAktiv();if(!t||t.h==='innstillinger'&&faL.length<2)return'';if(t.f==='pass'){t.h='gacha';delete t.f}else if(has(FANENAVN,t.f))sfane=t.f;else if(has(UTFNAVN,t.f))fane=t.f;else if(has(PCFANER,t.f))pcFane=t.f;faRull=t.r||0;return t.h;
}
// Kjøres ved hver tegning: fanen du er på, følger siden.
function tegnFaner(){
  if(loaded){const SK=skjulteNavn(),L=faL.filter(t=>t.id===faNaa||faFinnes(t,SK));if(L.length<faL.length){faL=L;faHusk()}
    if(!faLest){faLest=true;const t=faAktiv();if(t&&!faFinnes(t,SK)&&location.hash==='#'+t.h)setTimeout(()=>{location.hash='spill'});setTimeout(faTilbake)}}
  let t=faAktiv();if(!t){t={id:'f'+faNr++,h:'',f:'',r:0};faL.push(t);faNaa=t.id}
  const h=faHer(),f=faSubNaa();if(!faVei&&(t.h!==h||t.f!==f)){if(t.h&&t.h!==h)t.r=0;t.h=h;t.f=f;faHusk()}if(!faVei&&history.state?.fa!==faNaa)try{history.replaceState({...history.state,fa:faNaa},'')}catch{}
  const paa=faPaa(),mob=menyForm()==='mob',rad=$('frad'),v=paa&&!mob&&faL.length>1;$('app').classList.toggle('medfaner',v);rad.hidden=!v;$('nyfa').hidden=true;
  if(v){
    const plass=Math.max(1,Math.floor((rad.clientWidth-52)/112)),N=faL.length<=plass?faL:(()=>{const n=Math.max(1,Math.floor((rad.clientWidth-52-96)/112)),L=faL.slice(0,n);if(!L.includes(t))L[n-1]=t;return L})(),igjen=faL.length-N.length;
    menySett(rad,`<div role="tablist" aria-label="Open pages">${N.map(q=>{const[n,i]=faNavn(q),a=q===t;return`<span class="fan" role="presentation" data-nk="w${q.id}"><button role="tab" id="fa-${q.id}" data-do="favelg" data-id="${q.id}" data-nk="${q.id}" aria-selected="${a}" ${a?'aria-controls="view"':'tabindex="-1"'} title="${esc(n)}">${i}<span class="el">${esc(n)}</span></button><button class="fax" data-do="falukk" data-id="${q.id}" data-nk="x${q.id}" tabindex="-1" aria-label="Close ${esc(n)}">${ic('x')}</button></span>`}).join('')}</div>${igjen?`<button class="bt" data-do="famer" data-nk="famer" aria-haspopup="menu">${igjen} more${ic('chevron-down')}</button>`:''}<button class="bt ikon pil" data-do="faany" data-nk="faany" aria-label="New tab" title="New tab (Ctrl + T)">${ic('plus')}</button>`);
    $('view').setAttribute('role','tabpanel');$('view').setAttribute('aria-labelledby','fa-'+faNaa);
  }else{menySett(rad,'');$('view').removeAttribute('role');$('view').removeAttribute('aria-labelledby')}
  menySett($('aapnefa'),mob&&paa&&faL.length>1?`<h6>Open pages</h6>${faL.map(q=>{const[n,i]=faNavn(q);return`<div class="fam"><button data-do="favelg" data-id="${q.id}" data-nk="${q.id}" ${q===t?'aria-current="page"':''}>${i}<span class="el">${esc(n)}</span></button><button class="fax" data-do="falukk" data-id="${q.id}" data-nk="x${q.id}" aria-label="Close ${esc(n)}">${ic('x')}</button></div>`}).join('')}<button class="fam2" data-do="faany" data-nk="faany">${ic('plus')}<span>New tab</span></button>`:'');
}
const faTaVare=()=>{const t=faAktiv();if(t){t.r=faRuller().scrollTop;if(zoom){peri=zoom.peri;per=zoom.per;grain=zoom.grain;zoom=null}t.v=faValg()}}; // en utvidet graf følger ikke med over i en annen fane
function faGaa(id){
  const t=faL.find(q=>q.id===id);if(!t||id===faNaa)return;faTaVare();faNaa=id;faSett(t.v);if(t.f&&has(FANENAVN,t.f))sfane=t.f;else if(t.f&&has(UTFNAVN,t.f))fane=t.f;pcFane=has(PCFANER,t.f)?t.f:'pcover';faRull=t.r||0;faHusk();mobLukk();
  if(location.hash==='#'+t.h||!location.hash&&t.h===page){history.pushState({fa:id,...(t.f?{sf:t.f}:{})},'');draw();faTilbake()}else{faVei=true;location.hash=t.h} // siden bytter først når adressen har byttet
}
// Siden kan bli lengre mens bildene og tallene kommer. Da prøves det igjen, til du ruller selv.
let faRort=0;for(const n of['wheel','pointerdown','keydown','hashchange'])addEventListener(n,()=>{faRort++},{capture:true,passive:true});
const faTilbake=()=>{if(faRull===null)return;const r=faRull,n=faRort;faRull=null;const sett=()=>{const e=faRuller();if(n===faRort&&Math.abs(e.scrollTop-r)>1)e.scrollTop=r};sett();if(r)for(const ms of[150,500,1200])setTimeout(sett,ms)};
// Hvor langt du har rullet, lagres når du har stått stille et øyeblikk, så MAYA åpner samme sted neste gang.
let faRullT=0;const faRullet=()=>{faRullT=0;const t=faAktiv();if(!t||faRull!==null||!faLest)return;const r=Math.round(faRuller().scrollTop);if(t.r!==r){t.r=r;faHusk()}};
document.addEventListener('scroll',e=>{const m=e.target;if(m!==document&&m.id!=='main'&&!m.classList?.contains('idd'))return;clearTimeout(faRullT);faRullT=setTimeout(faRullet,300)},{capture:true,passive:true});addEventListener('pagehide',faRullet);
addEventListener('hashchange',()=>{faVei=false},true);addEventListener('hashchange',()=>setTimeout(faTilbake));
// Piltastene tilbake og fram går til fanen siden lå i.
addEventListener('popstate',e=>{const id=e.state?.fa;if(!id||id===faNaa||!faL.some(t=>t.id===id))return;faTaVare();faNaa=id;faSett(faAktiv().v);faRull=faAktiv().r||0;faHusk();if(location.hash==='#'+page){draw();faTilbake()}});
function faNy(h='oversikt',f='',vis1=true){
  if(!faPaa())return;if($('sf').contains(document.activeElement)){document.activeElement.blur();sokLukk()}if(faL.length>=FAMAKS)return say(`You can have ${FAMAKS} tabs open. Close one first.`);faTaVare();const t={id:'f'+faNr++,h,f,r:0,v:{...faValg(),peri:null,dagV:'',filt:'',valgt:''}};faL.splice(faL.findIndex(q=>q.id===faNaa)+1,0,t);faHusk();if(vis1)faGaa(t.id);else draw();
}
function faBort(id){
  if(faL.length<2)return;const i=faL.findIndex(t=>t.id===id);if(i<0)return;const t=faL[i],inne=$('frad').contains(document.activeElement);if(id===faNaa)faTaVare();faLukket=[...faLukket.slice(-9),{t,i}];const neste=faL[i+1]||faL[i-1];
  if(id===faNaa)faGaa(neste.id);faL=faL.filter(q=>q!==t);faHusk();draw();if(inne)($('fa-'+faNaa)||$('nyfa')).focus({preventScroll:true});
}
function faHent(){const x=faLukket.pop();if(!x||faL.length>=FAMAKS)return;faL.splice(Math.min(x.i,faL.length),0,x.t);faGaa(x.t.id)}
// En lenke i menyen eller på siden, åpnet med Ctrl eller midtknappen, legges i en ny fane bak.
function faLenke(e){
  if(!faPaa()||menyForm()==='mob'||$('dlg').open)return false;const a=e.target.closest?.('a[href^="#"]'),b=!a&&e.target.closest?.('[data-do=undertil],#mpop [data-do=slgaa],[data-do=stitil]');if(!a&&!b)return false;let h='',f='';
  if(a)h=a.getAttribute('href').slice(1);else if(b.dataset.do==='undertil'){h='spill';f=b.dataset.id}else if(b.dataset.do==='stitil')[h,f]=b.dataset.id.split('/');else if(has(UTFNAVN,b.dataset.id)){h='challenges';f=b.dataset.id}else h=b.dataset.id;
  if(!h)return false;if(!f&&h==='spill')f=spillFane();else if(!f&&h==='challenges')f='alt';e.preventDefault();e.stopImmediatePropagation();faNy(h,f,false);return true;
}
document.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey)faLenke(e)},true);
document.addEventListener('mousedown',e=>{if(e.button===1&&e.target.closest?.('a[href^="#"],.fan'))e.preventDefault()});
document.addEventListener('auxclick',e=>{if(e.button!==1)return;const x=e.target.closest?.('.fan');if(x){e.preventDefault();faBort(x.querySelector('[role=tab]').dataset.id)}else faLenke(e)},true);
document.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&['t','w','tab'].includes(k)){
    // Ctrl + W lukker aldri vinduet, heller ikke når bare én side er åpen.
    e.preventDefault();if(e.repeat&&k!=='tab'||!faPaa()||$('dlg').open||$('yr')?.open)return;if(k==='t')return e.shiftKey?faHent():faNy();if(k==='w')return e.shiftKey?undefined:faBort(faNaa);
    const n=faL.length,i=faL.findIndex(t=>t.id===faNaa);if(n>1)faGaa(faL[(i+(e.shiftKey?n-1:1))%n].id);return;
  }
  const b=document.activeElement?.closest?.('#frad [role=tab]');if(!b||e.ctrlKey||e.altKey)return;const B=[...$('frad').querySelectorAll('[role=tab]')],i=B.indexOf(b),til=j=>{e.preventDefault();B[(j+B.length)%B.length].focus()};
  if(e.key==='ArrowRight')til(i+1);else if(e.key==='ArrowLeft')til(i-1);else if(e.key==='Home')til(0);else if(e.key==='End')til(B.length-1);else if(e.key==='Delete'){e.preventDefault();faBort(b.dataset.id)}
});
let faBredde=0;new ResizeObserver(([o])=>{const w=Math.floor(o.contentRect.width/112);if(w!==faBredde){faBredde=w;if(!$('frad').hidden)tegnFaner()}}).observe(document.getElementById('main'));
addEventListener('pagehide',()=>{faTaVare();faHusk()});
const FADO={favelg:faGaa,falukk:faBort,faany:()=>faNy(),famer:()=>{const r=document.querySelector('[data-do=famer]').getBoundingClientRect(),V=new Set([...$('frad').querySelectorAll('[role=tab]')].map(b=>b.dataset.id));meny(faL.filter(t=>!V.has(t.id)).map(t=>{const[n,i]=faNavn(t);return[i,n,()=>faGaa(t.id)]}),r.left,r.bottom+4)}};
