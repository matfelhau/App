/* Når det du sto på med tastaturet, blir tegnet på nytt eller forsvinner, går fokus tilbake til det samme eller til det nærmeste. Settes inn foran start.js av build.py.
   Uten dette havner fokus på hele siden, og en skjermleser begynner forfra. Gjelder bare når du bruker tastaturet, så musa aldri får en ring eller et hint den ikke ba om.
   Setter siden selv fokus etterpå, vinner den. */
const FMLAG='dialog,#itk,#smeny,#mpop,#bfil,#vp,#aich,#npp,#nyo,#skp,#ltp,#sxcp,.bpn,#side,#top',FMKAN='a[href],button,input,select,textarea,summary,[tabindex]';
let fmTast=false,fmHist=[],fmTrykk=0;
addEventListener('keydown',()=>{fmTast=true;fmTrykk++},true);addEventListener('pointerdown',()=>{fmTast=false;fmTrykk++},true);
const fmLagAv=e=>e.closest(FMLAG)?.matches('.bpn')?'.bpn':e.closest(FMLAG)?.id?'#'+e.closest(FMLAG).id:e.closest('#main')?'#main':'body';
const fmVises=e=>(e.tabIndex>=0||e.matches('[data-hp],[data-ekt],[role=img]'))&&!e.disabled&&!e.closest('[inert],[hidden]')&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
// Det som skiller én knapp fra en annen, uten det som endrer seg når den trykkes på.
const fmMerke=e=>e.tagName+[...e.attributes].filter(a=>/^(id|href|name|role|data-(?!tip|hp|v$))/.test(a.name)).map(a=>a.name+a.value).join();
const fmAlle=lag=>[...document.querySelectorAll(lag)].filter(r=>r.tagName!=='DIALOG'||r.open).flatMap(r=>[...r.querySelectorAll(FMKAN)]),fmLike=(lag,m)=>fmAlle(lag).filter(e=>(m===undefined||fmMerke(e)===m)&&fmVises(e));
document.addEventListener('focusin',e=>{const t=e.target;if(t===document.body||!t.matches?.(FMKAN)&&t.tabIndex<0)return;const lag=fmLagAv(t);fmHist=fmHist.filter(h=>h.lag!==lag);fmHist.push({e:t,lag,sted:location.hash})});
// Hva som synes, sjekkes først når fokus skal tilbake. Å spørre om det for hver knapp ved hvert tastetrykk er tregt i lange lister.
// h.n er de neste knappene: står en av dem der fortsatt, er den nærmere enn det samme nummeret i en liste som er blitt kortere.
// h.o er merkene på det som sto rundt. Er ingenting av det igjen, er det en annen side, og da er overskriften et bedre sted enn det samme nummeret.
// Plassene regnes ut rett før noe tegnes på nytt, for da står alt der det sto.
function fmHusk(){const h=fmHist.at(-1);if(!h||!fmTast||h.e!==document.activeElement)return;h.m=fmMerke(h.e);const A=fmAlle(h.lag);h.j=A.indexOf(h.e);h.n=A.slice(h.j+1,h.j+9);h.o=h.lag==='#main'?[...A.slice(Math.max(0,h.j-8),h.j),...h.n].filter(e=>e.closest('#view')).map(fmMerke).filter(m=>/data-|id|href/.test(m)):[];h.i=0;for(let i=0;i<h.j;i++)if(A[i].tagName===h.e.tagName&&fmMerke(A[i])===h.m)h.i++}
for(const t of['keydown','focusin'])addEventListener(t,()=>queueMicrotask(fmHusk));
// Er fokus alt på vei til en annen knapp, bestemmer nettleseren. Ellers hoppet Tab over bjella når forslagene i søket lukket seg underveis.
let fmVei=false;document.addEventListener('focusout',e=>{if(fmTast&&e.relatedTarget){fmVei=true;setTimeout(()=>{fmVei=false;fmTilbake()})}},true);document.addEventListener('focusin',()=>{fmVei=false},true);
function fmTilbake(){
  if(!fmTast||fmVei||document.activeElement!==document.body||!document.hasFocus())return;const D=document.querySelector('dialog[open]');
  for(const h of fmHist.toReversed()){
    if(D&&h.lag!=='#'+D.id&&h.lag!=='#smeny')continue;
    if(h.e.isConnected&&fmVises(h.e)){if(h===fmHist.at(-1)&&!D)return;return h.e.focus({preventScroll:true})}
    if(h.m===undefined)continue;const A=fmAlle(h.lag),L=A.filter(e=>fmMerke(e)===h.m),annen=h.o?.length&&!A.some(e=>h.o.includes(fmMerke(e))),j=Math.max(0,h.j),ny=[L[h.i],...L].find(e=>e&&fmVises(e))||((h.sted===location.hash&&!annen)||h.lag!=='#main'?h.n?.find(e=>A.includes(e)&&fmVises(e))||A.slice(j).find(fmVises)||A.slice(0,j).findLast(fmVises):null);
    if(ny)return ny.focus({preventScroll:true});
    if(h.lag==='#main'){const o=document.querySelector('#head h1');if(o){o.tabIndex=-1;o.focus({preventScroll:true})}return}
  }
  if(D)fmLike('#'+D.id)[0]?.focus();
}
// For en knapp som blir borte av trykket: lag fmNeste() før det skjer, og kall svaret med det som skal ha fokus etterpå. Har du gjort noe annet imens, flyttes ingenting.
const fmNeste=()=>{const n=fmTrykk;return e=>{if(fmTast&&n===fmTrykk)e?.focus({preventScroll:true})}};
new MutationObserver(fmTilbake).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden']});
// Det som blir skjult uten å bli fjernet, mister fokus først når siden er tegnet ferdig.
document.addEventListener('focusout',e=>{if(!e.relatedTarget)queueMicrotask(fmTilbake)});
// Går du med Tab ut av noe som ligger over siden, lukkes det, så det aldri dekker det du står på. Det samme gjør et klikk utenfor.
// Bare den flyttingen Tab selv gjør, teller. Skriver du i et felt eller tegnes siden på nytt, blir det stående.
let fmTab=false;addEventListener('keydown',e=>{fmTab=e.key==='Tab'},true);for(const t of['pointerdown','click','input'])addEventListener(t,()=>{fmTab=false},true);
document.addEventListener('focusin',e=>{const t=e.target,tab=fmTab;fmTab=false;if(!tab||!t.closest||t.closest('dialog,#smeny'))return;
  if(mobApen&&t.closest('#main'))mobLukk();if(vApen&&!t.closest('#vk'))vLukk();if(bfAapen()&&!t.closest('#bfil,[data-do=bfapne]'))bfLukk()});
