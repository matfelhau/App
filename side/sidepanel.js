/* Panelet ved siden av en liste, felles for Library, Music og Sessions: bredde, piler, lukke, tastatur, plassen i lista og bevegelsen.
   Hver side lager sitt eget med sipLag, og fyller det med innhold. Bare ett panel er åpent om gangen. Settes inn foran bibpanel.js av build.py.
   deler: velger for det i lista som skal gli når panelet åpnes og lukkes (ellers brukes trykk.rad).
   o: valgt() og sett(id): hvem som er åpen, '' for ingen. rekke(): id-ene pilene går gjennom. aapen(): om siden med panelet er den som vises.
      rad(id): velger for raden i lista. fokus(id): velger for det som får fokus når panelet lukkes. sperret(e): sant når tastene tilhører noe annet.
      trykk: {rad: velger, id(e): id-en, unntatt(e,rad), dobbel(id)}. Uten den åpnes panelet bare av det siden selv gjør. */
const SIPAN=[];let sipTrykk=null,sipBeveger=0;
// Bevegelsen for alle panelene står her og ingen andre steder. Valgt av Mathias 28.12.2026 (A og C sammen): hele panelet glir inn fra høyre som ett stykke,
// det i lista gir plass i samme takt, og tallene teller og kurven tegnes. Merk tall med data-siltall="navn|verdi|form" (SIPFORM) og boksen rundt en spark() med data-silkurve="1,2,3".
const SIPINN=420,SIPUT=340,SIPTELL=700,SIPVENT=200,SIPBYTT=600,SIPGLID='cubic-bezier(.32,.72,0,1)',SIPFORM={tid:m=>m<600?dur(m):heleTimer(m),tall:v=>nf(Math.round(v))};
const sipRamme=()=>document.querySelector('.bpv>.bpn'),sipX=e=>e?new DOMMatrix(getComputedStyle(e).transform).m41:0;
// Hvor radene og kortene er på skjermen nå. Det samme kan stå flere steder, så nummer to av det samme får sin egen plass. alle: også det utenfor skjermen.
function sipPlasser(P,alle){const M=new Map,N={},H=innerHeight;for(const e of document.querySelectorAll(P.o.deler||P.o.trykk?.rad||'.bpi [data-sipd]')){const id=e.dataset.spill||e.dataset.sipd||e.dataset.id||'',k=id+'#'+(N[id]=(N[id]||0)+1),q=e.getBoundingClientRect();if((alle||q.bottom>-80&&q.top<H+80)&&q.width)M.set(k,{e,id,q,B:e.matches('.blr,.mql>li')?[...e.children].map(c=>c.getBoundingClientRect()):null})}return M}
function sipGi(P,id,F,ms){
  const T=sipPlasser(P),o={duration:ms,easing:SIPGLID},glid=(e,f,n)=>{const x=f.left-n.left,y=f.top-n.top,s=n.width&&f.width/n.width;if(Math.abs(x)+Math.abs(y)<.5)return;e.animate({transform:[`translate(${x}px,${y}px)`+(s>.6&&s<1.6&&Math.abs(s-1)>.01&&e.matches('.spk,.abk')?` scale(${s})`:''),'none'],transformOrigin:['0 0','0 0']},o)},ref=[...T].find(([k,t])=>t.id===id&&F.has(k)),dy=ref?F.get(ref[0]).q.top-ref[1].q.top:0;
  for(const[k,t]of T){const f=F.get(k);
    // Det som bytter rad, lysner der det skal stå, uten å bli helt borte, så lista ikke blinker. Resten glir.
    if(!f||Math.abs(f.q.top-t.q.top-dy)>8)t.e.animate({opacity:[.35,1]},{duration:ms*.8,easing:'ease-out'});
    else if(t.B&&f.B)[...t.e.children].forEach((c,i)=>{if(t.B[i].width&&f.B[i]?.width)glid(c,f.B[i],t.B[i]);else if(t.B[i].width)c.animate({opacity:[0,1]},{duration:240,easing:'ease-out'})});
    else glid(t.e,f.q,t.q)}
}
const sipVerdier=e=>({T:Object.fromEntries([...e?.querySelectorAll('[data-siltall]')||[]].map(b=>{const[n,v]=b.dataset.siltall.split('|');return[n,+v]})),K:e?.querySelector('[data-silkurve]')?.dataset.silkurve.split(',').map(Number)});
// Tallene og kurven går fra det som sto der, eller fra null. Når panelet glir inn, venter de til det nesten er framme, så bare én ting skal tegnes om gangen og det går jevnt.
function sipTell(e,fra,ms,vent=0){
  const b=[...e.querySelectorAll('[data-siltall]')].map(x=>{const[n,v,f]=x.dataset.siltall.split('|');return{x,v:+v,f:SIPFORM[f]||SIPFORM.tall,a:fra.T[n]||0,slutt:x.textContent}}).filter(x=>x.a!==x.v),
    kb=e.querySelector('[data-silkurve]'),K=kb?.dataset.silkurve.split(',').map(Number)||[],V=[...kb?.querySelectorAll('svg.sp>path')||[]],D=V.map(v=>v.getAttribute('d')),nm=A=>{const m=Math.max(1,...A);return A.map(v=>v/m)},til=nm(K),A=fra.K?.length===K.length?nm(fra.K):K.map(()=>0),t0=performance.now();
  /* Bare teksten byttes. Et nytt tekstelement får nettleseren til å regne ut utseendet på hele siden, for hvert bilde i bevegelsen. */const skriv=(e,t)=>{const n=e.firstChild;if(e.childNodes.length===1&&n.nodeType===3){if(n.data!==t)n.data=t}else e.textContent=t};const sett=k=>{for(const x of b)skriv(x.x,k<1?x.f(x.a+(x.v-x.a)*k):x.slutt);if(V.length===2&&K.length>1){const d=k<1?curve(til.map((v,i)=>[i/(til.length-1)*100,28-(A[i]+(v-A[i])*k)*25])):'';V[0].setAttribute('d',k<1?d+'L100 30L0 30Z':D[0]);V[1].setAttribute('d',k<1?d:D[1])}},
    steg=()=>{if(!e.isConnected)return;const x=Math.min(1,Math.max(0,performance.now()-t0-vent)/ms);if(x)sett(1-(1-x)**3);if(x<1)requestAnimationFrame(steg)};
  if(b.length||V.length){sett(0);requestAnimationFrame(steg)}
}
// På smale skjermer er lista borte mens panelet er åpent. Den blir liggende der den sto, bak panelet, til det er framme. Ellers ble siden hvit med en gang, og panelet gled inn over ingenting.
function sipBak(P,F,e){
  const v=e.parentElement,l=v.querySelector(':scope>.bpi');if(!l||l.getClientRects().length)return;v.classList.add('sipbak');l.inert=true;
  const bort=()=>{v.classList.remove('sipbak');l.inert=false;l.style.top=''},T=sipPlasser(P,1),k=[...F.keys()].find(k=>T.has(k));if(!k)return bort();
  l.style.top=F.get(k).q.top-T.get(k).q.top+'px';const a=e.getAnimations().at(-1);a?a.finished.then(bort,bort):bort();
}
const sipBort=()=>document.querySelector('.sipg')?.remove();
const SIPBEV={
  apne:{for:P=>{const g=document.querySelector('.sipg>.sipk'),x=g?sipX(g):null;return{F:sipPlasser(P),x}},etter(P,id,m){sipBort();const e=sipRamme();if(!e)return 0;e.animate({transform:[`translateX(${m.x??e.offsetWidth}px)`,'none']},{duration:SIPINN,easing:SIPGLID});sipGi(P,id,m.F,SIPINN);sipBak(P,m.F,e);sipTell(e,{T:{}},SIPTELL,SIPVENT);return SIPTELL+SIPVENT}},
  bytt:{for:()=>{const e=sipRamme(),g=e?.querySelector('.bpb')?.cloneNode(true);return{v:sipVerdier(e),g,x:sipX(e)}},etter(P,id,m){const e=sipRamme();if(!e)return 0;const o={duration:260,easing:'ease-out',fill:'both'};
    if(m.x>1)e.animate({transform:[`translateX(${m.x}px)`,'none']},{duration:SIPINN,easing:SIPGLID});
    sipBort();/* Det gamle bildet ligger utenfor siden, oppå det nye. Settes det inn i panelet, må hele siden regnes ut på nytt to ganger. */const b=e.querySelector('.bpb')?.getBoundingClientRect();if(m.g&&b?.height){m.g.className='bpb sipb sipg';m.g.inert=true;m.g.setAttribute('aria-hidden','true');m.g.style.cssText=`left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px`;document.getElementById('app').append(m.g);m.g.animate({opacity:[1,0]},o).finished.then(()=>m.g.remove(),()=>{})}
    for(const x of e.querySelectorAll('.bph>h2,.bph+p,.bpr'))x.animate({opacity:[0,1]},{duration:220,easing:'ease-out'});sipTell(e,m.v,SIPBYTT);return SIPBYTT}},
  // Siden er alt tegnet uten panelet, så en kopi av det glir ut.
  lukk:{for:P=>{const e=sipRamme(),F=sipPlasser(P);if(!e)return{F};const x=sipX(e),q=e.getBoundingClientRect(),g=document.createElement('div'),k=e.cloneNode(true),rull=e.scrollTop;g.className='sipg';g.inert=true;g.setAttribute('aria-hidden','true');k.className='sipk';k.removeAttribute('data-spill');k.removeAttribute('data-sipd');k.querySelectorAll('[id]').forEach(n=>{if(!n.closest('svg'))n.removeAttribute('id')});g.style.cssText=`left:${q.left-x}px;top:${q.top}px;width:${q.width}px;height:${Math.min(innerHeight,document.getElementById('main').getBoundingClientRect().bottom-1)-q.top}px`;g.append(k);return{F,g,k,x,rull}},
    etter(P,id,m){sipBort();if(m.g){document.getElementById('app').append(m.g);m.k.scrollTop=m.rull;m.k.animate({transform:[`translateX(${m.x}px)`,`translateX(${m.k.offsetWidth+1}px)`]},{duration:SIPUT,easing:SIPGLID,fill:'both'}).finished.then(()=>m.g.remove(),()=>{})}sipGi(P,id,m.F,SIPUT);return SIPUT}}};
const sipRolig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function sipFlytt(hva,P,id,gjor,vei=0){const b=sipRolig()?null:SIPBEV[hva],m=b?.for?.(P,id,vei);gjor();const ms=b?.etter(P,id,m,vei);if(ms)sipBeveger=Date.now()+ms}
const sipI=()=>Date.now()<sipBeveger;
// Det du trykker på, blir stående der det er på skjermen når panelet åpnes og lukkes, selv om radene får færre eller flere bilder.
// På smale skjermer er lista borte mens panelet er åpent. Da åpnes panelet fra toppen, og hjem er stedet lista sto da det ble åpnet.
// Står det noe høyt over panelet, som toppen i Library, åpnes det ved panelet i stedet, så navnet og knappene synes med en gang.
const sipTopp=m=>{const e=document.querySelector('.bpn'),r=m.getBoundingClientRect(),o=e?e.getBoundingClientRect().top-Math.max(0,r.top)+m.scrollTop:0;m.scrollTo({top:o>m.clientHeight/3?o-12:0,behavior:'instant'})};
function sipHold(velger,gjor,hjem=null){
  const alle=()=>[...document.querySelectorAll(velger)].filter(e=>e.getClientRects().length),y=e=>e.getBoundingClientRect().top,midt=innerHeight/2,F=alle(),i=F.reduce((a,e,j)=>Math.abs(y(e)-midt)<Math.abs(y(F[a])-midt)?j:a,0),m=faRuller(),fra=F.length?y(F[i]):null;
  gjor();if(fra===null){if(hjem!==null)m.scrollTo({top:hjem,behavior:'instant'});return}if(!alle().length)return sipTopp(m);
  for(let n=0;n<4;n++){const e=alle()[i],d=e?y(e)-fra:0;if(Math.abs(d)<1)break;const mangler=m.scrollTop+d-(m.scrollHeight-m.clientHeight);if(mangler>0)ssSett(ssLuft+mangler);m.scrollTo({top:m.scrollTop+d,behavior:'instant'})}
}
function sipLag(o){
  let hjem=null;const P={o,
    apne(id){if(id===o.valgt())return;const nytt=!o.valgt();if(nytt)hjem=faRuller().scrollTop;sipFlytt(nytt?'apne':'bytt',P,id,()=>sipHold(o.rad(id),()=>{o.sett(id);draw()}));if(fmTast)sipFokus()},
    lukk(){const id=o.valgt();if(!id)return;sipFlytt('lukk',P,id,()=>sipHold(o.rad(id),()=>{o.sett('');draw()},hjem));document.querySelector(o.fokus(id))?.focus({preventScroll:true})},
    // Vinduet ble smalt eller bredt med panelet åpent. Smalt viser panelet fra toppen, og bredt viser lista der den sto.
    form(smal){if(smal){hjem=sipY;sipTopp(faRuller())}else if(hjem!==null)faRuller().scrollTo({top:hjem,behavior:'instant'})},
    veksle(id){o.valgt()===id?P.lukk():P.apne(id)},
    bla(d){const R=o.rekke(),n=R.length;if(n<2)return;const id=R[(Math.max(0,R.indexOf(o.valgt()))+ +d+n)%n];sipFlytt('bytt',P,id,()=>{o.sett(id);draw()},+d)},
    // Lista til venstre og panelet til høyre. x: id, navn, tilbake (navnet på siden, for smale vinduer), hva (det pilene bytter, som «game»), bilde, under og innhold (HTML), attr (til aside), adr (siden navnet åpner).
    skall(liste,x){const pil=(d,k,t)=>`<button class="bt ikon" data-do="bpbla" data-id="${d}" aria-label="${t}" title="${t}" ${o.rekke().length<2?'disabled':''}>${ic(k)}</button>`;
      return`<div class="bpv"><div class="bpi">${liste}</div><aside class="bpn" aria-label="${esc(x.navn)}" data-span="${esc(x.id)}"${x.attr?' '+x.attr:''}><button class="bt bptb" data-do="bplukk">${ic('arrow-left')}${x.tilbake}</button><div class="bpb">${x.bilde}</div><div class="bpc"><div class="bph"><h2 class="el${x.navn.length>24?' langt':''}" title="${esc(x.navn)}">${x.adr?`<a href="${x.adr}">${esc(x.navn)}</a>`:esc(x.navn)}</h2>${pil(-1,'chevron-left','Previous '+x.hva)}${pil(1,'chevron-right','Next '+x.hva)}<button class="bt ikon" data-do="bplukk" id="bpx" aria-label="Close" title="Close">${ic('x')}</button></div>${x.under?`<p class="m">${x.under}</p>`:''}${x.innhold}</div></aside></div>`}};
  SIPAN.push(P);return P;
}
// Er lista borte bak panelet, som på smale skjermer, går fokus til den første knappen i panelet i stedet for noe du ikke ser.
function sipFokus(){const a=document.activeElement,n=document.querySelector('.bpn');if(n&&!n.contains(a)&&(!document.querySelector('.bpi')?.getClientRects().length||document.querySelector('.sipbak')))[...n.querySelectorAll('button:not(:disabled)')].find(e=>e.getClientRects().length)?.focus({preventScroll:true})}
const sipNaa=()=>SIPAN.find(P=>P.o.valgt()&&P.o.aapen());
// Siden flytter seg når panelet åpnes. Det andre trykket i et dobbelttrykk gjelder derfor det du traff først, og kan aldri starte noe annet.
document.addEventListener('click',e=>{
  if(e.detail>1&&sipTrykk&&Date.now()-sipTrykk.t<600){e.preventDefault();e.stopImmediatePropagation();const T=sipTrykk;sipTrykk=null;T.P.o.trykk.dobbel(T.id);return}sipTrykk=null;
  for(const P of SIPAN){const t=P.o.trykk,s=t&&P.o.aapen()&&e.target.closest?.(t.rad);if(!s||e.detail>1||t.unntatt(e,s)||getSelection()?.toString())continue;
    e.stopImmediatePropagation();const id=t.id(s);if(e.detail)sipTrykk={P,id,t:Date.now()};P.veksle(id);return}
},true);
document.addEventListener('keydown',e=>{const P=sipNaa();if(!P||$('smeny')||$('dlg').open||vApen||e.target.closest?.('#top')||P.o.sperret?.(e))return;
  if(e.key==='Escape'){e.preventDefault();P.lukk()}else if(e.target.closest?.('.bpn')&&!e.target.matches('input,textarea,select')&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();P.bla(e.key==='ArrowLeft'?-1:1)}});
// sipY er hvor lista sto mens vinduet var bredt. sipSmal byttes først når formen er byttet, så rullingen nettleseren gjør selv når siden blir kortere, ikke teller.
const sipMq=matchMedia('(max-width:760px)');let sipY=0,sipSmal=sipMq.matches;
document.addEventListener('scroll',e=>{const m=faRuller();if(!sipSmal&&!sipMq.matches&&(e.target===m||e.target===document))sipY=m.scrollTop},true);
sipMq.addEventListener('change',()=>{sipSmal=sipMq.matches;sipNaa()?.form(sipSmal)});
// Panelet ruller for seg selv, er aldri høyere enn siden, og står der du rullet når siden tegnes på nytt.
// Streken til venstre for det går helt ned til bunnen av siden, også når lista er kort. --bpm er høyden som er igjen, og --bpp lufta nederst på siden.
let sipM=null;
// En ny tegning får målene fra forrige med en gang, ellers er siden kort et øyeblikk og rullingen mister plassen.
const sipSett=()=>{const v=sipM&&document.querySelector('.bpv');if(v)for(const e of[v,v.firstElementChild])for(const k in sipM)if(e.style.getPropertyValue(k)!==sipM[k])e.style.setProperty(k,sipM[k])};
function sipBunn(){const v=document.querySelector('.bpv');if(!v)return;const m=document.getElementById('main'),r=faRuller();let luft=0;for(let e=v.parentElement;e;e=e.parentElement){const c=getComputedStyle(e);luft+=parseFloat(c.paddingBottom)-(e.id==='view'?ssLuft:0);if(e===m)break}
  // Står målene øverst på siden, arves de av alt, og hele siden regnes ut på nytt.
  const ned=Math.max(0,Math.floor(m.clientHeight-(v.getBoundingClientRect().top-m.getBoundingClientRect().top)-(r===m?m.scrollTop:0)))+'px';sipM={'--bpp':luft+'px','--bpm':ned};sipSett()}
{const m=document.getElementById('main');new ResizeObserver(()=>{document.documentElement.style.setProperty('--mh',Math.min(m.clientHeight,innerHeight)+'px');sipBunn()}).observe(m)}
const sipRull=()=>{const e=document.querySelector('.bpn');return e?.scrollTop?[e.dataset.span,e.scrollTop]:null},sipRullTil=r=>{sipBunn();const e=r&&document.querySelector('.bpn');if(e&&e.dataset.span===r[0])e.scrollTop=r[1]};
const SIPDO={bplukk:()=>sipNaa()?.lukk(),bpbla:d=>sipNaa()?.bla(d)};
