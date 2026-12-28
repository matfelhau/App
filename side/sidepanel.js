/* Panelet ved siden av en liste, felles for Library, Music og Sessions: bredde, piler, lukke, tastatur, plassen i lista og bevegelsen.
   Hver side lager sitt eget med sipLag, og fyller det med innhold. Bare ett panel er åpent om gangen. Settes inn foran bibpanel.js av build.py.
   o: valgt() og sett(id): hvem som er åpen, '' for ingen. rekke(): id-ene pilene går gjennom. aapen(): om siden med panelet er den som vises.
      rad(id): velger for raden i lista. fokus(id): velger for det som får fokus når panelet lukkes. sperret(e): sant når tastene tilhører noe annet.
      trykk: {rad: velger, id(e): id-en, unntatt(e,rad), dobbel(id)}. Uten den åpnes panelet bare av det siden selv gjør. */
const SIPAN=[];let sipTrykk=null,sipBeveger=0;
// Bevegelsen for alle panelene står her og ingen andre steder. for: før siden tegnes, og det den gir, går videre til etter. etter gir hvor mange ms det varer.
// apne, bytt og lukk: {for?:(P,id,vei)=>noe, etter:(P,id,noe,vei)=>ms}. Tom til Mathias har valgt.
const SIPBEV={};
const sipRolig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function sipFlytt(hva,P,id,gjor,vei=0){const b=sipRolig()?null:SIPBEV[hva],m=b?.for?.(P,id,vei);gjor();const ms=b?.etter(P,id,m,vei);if(ms)sipBeveger=Date.now()+ms}
const sipI=()=>Date.now()<sipBeveger;
// Det du trykker på, blir stående der det er på skjermen når panelet åpnes og lukkes, selv om radene får færre eller flere bilder.
function sipHold(velger,gjor){
  const alle=()=>[...document.querySelectorAll(velger)].filter(e=>e.getClientRects().length),y=e=>e.getBoundingClientRect().top,midt=innerHeight/2,F=alle(),i=F.reduce((a,e,j)=>Math.abs(y(e)-midt)<Math.abs(y(F[a])-midt)?j:a,0),m=faRuller(),fra=F.length?y(F[i]):null;
  gjor();if(fra===null)return;
  for(let n=0;n<4;n++){const e=alle()[i],d=e?y(e)-fra:0;if(Math.abs(d)<1)break;const mangler=m.scrollTop+d-(m.scrollHeight-m.clientHeight);if(mangler>0)ssSett(ssLuft+mangler);m.scrollTo({top:m.scrollTop+d,behavior:'instant'})}
}
function sipLag(o){
  const P={o,
    apne(id){if(id===o.valgt())return;const nytt=!o.valgt();sipFlytt(nytt?'apne':'bytt',P,id,()=>sipHold(o.rad(id),()=>{o.sett(id);draw()}))},
    lukk(){const id=o.valgt();if(!id)return;sipFlytt('lukk',P,id,()=>sipHold(o.rad(id),()=>{o.sett('');draw()}));document.querySelector(o.fokus(id))?.focus({preventScroll:true})},
    veksle(id){o.valgt()===id?P.lukk():P.apne(id)},
    bla(d){const R=o.rekke(),n=R.length;if(n<2)return;const id=R[(Math.max(0,R.indexOf(o.valgt()))+ +d+n)%n];sipFlytt('bytt',P,id,()=>{o.sett(id);draw()},+d)},
    // Lista til venstre og panelet til høyre. x: id, navn, tilbake (navnet på siden, for smale vinduer), hva (det pilene bytter, som «game»), bilde, under og innhold (HTML), attr (til aside).
    skall(liste,x){const pil=(d,k,t)=>`<button class="bt ikon" data-do="bpbla" data-id="${d}" aria-label="${t}" title="${t}" ${o.rekke().length<2?'disabled':''}>${ic(k)}</button>`;
      return`<div class="bpv"><div class="bpi">${liste}</div><aside class="bpn" aria-label="${esc(x.navn)}" data-span="${esc(x.id)}"${x.attr?' '+x.attr:''}><button class="bt bptb" data-do="bplukk">${ic('arrow-left')}${x.tilbake}</button><div class="bpb">${x.bilde}</div><div class="bpc"><div class="bph"><h2 class="el" title="${esc(x.navn)}">${esc(x.navn)}</h2>${pil(-1,'chevron-left','Previous '+x.hva)}${pil(1,'chevron-right','Next '+x.hva)}<button class="bt ikon" data-do="bplukk" id="bpx" aria-label="Close" title="Close">${ic('x')}</button></div>${x.under?`<p class="m">${x.under}</p>`:''}${x.innhold}</div></aside></div>`}};
  SIPAN.push(P);return P;
}
const sipNaa=()=>SIPAN.find(P=>P.o.valgt()&&P.o.aapen());
// Siden flytter seg når panelet åpnes. Det andre trykket i et dobbelttrykk gjelder derfor det du traff først, og kan aldri starte noe annet.
document.addEventListener('click',e=>{
  if(e.detail>1&&sipTrykk&&Date.now()-sipTrykk.t<600){e.preventDefault();e.stopImmediatePropagation();const T=sipTrykk;sipTrykk=null;T.P.o.trykk.dobbel(T.id);return}sipTrykk=null;
  for(const P of SIPAN){const t=P.o.trykk,s=t&&P.o.aapen()&&e.target.closest?.(t.rad);if(!s||e.detail>1||t.unntatt(e,s)||getSelection()?.toString())continue;
    e.stopImmediatePropagation();const id=t.id(s);if(e.detail)sipTrykk={P,id,t:Date.now()};P.veksle(id);return}
},true);
document.addEventListener('keydown',e=>{const P=sipNaa();if(!P||$('smeny')||$('dlg').open||vApen||e.target.closest?.('#top')||P.o.sperret?.(e))return;
  if(e.key==='Escape'){e.preventDefault();P.lukk()}else if(e.target.closest?.('.bpn')&&!e.target.matches('input,textarea,select')&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();P.bla(e.key==='ArrowLeft'?-1:1)}});
// Panelet ruller for seg selv, er aldri høyere enn siden, og står der du rullet når siden tegnes på nytt.
{const m=document.getElementById('main');new ResizeObserver(()=>document.documentElement.style.setProperty('--mh',Math.min(m.clientHeight,innerHeight)+'px')).observe(m)}
const sipRull=()=>{const e=document.querySelector('.bpn');return e?.scrollTop?[e.dataset.span,e.scrollTop]:null},sipRullTil=r=>{const e=r&&document.querySelector('.bpn');if(e&&e.dataset.span===r[0])e.scrollTop=r[1]};
const SIPDO={bplukk:()=>sipNaa()?.lukk(),bpbla:d=>sipNaa()?.bla(d)};
