/* Library: spill med voksent innhold. Merket «Mature», valget i filteret, og vinduet der flere merkes samtidig. Settes inn foran start.js av build.py. */
// store.voksen=[spillene, uten tegn i navnet], som på hyllene. Ligger bare i datafilen på PC-en.
const vokL=()=>store.voksen||[],vokEr=x=>vokL().length>0&&navnene(x).some(n=>vokL().includes(n));
const vokMerke=x=>vokEr(x)?'<em class="nym vokm">Mature</em>':'';
// Steam sier det selv: 1, 3 og 4 er nakenhet eller seksuelt innhold. Vold (2) og «general mature content» (5) står på nesten alle store spill, og brukes ikke.
const vokSteam=x=>{const d=OML.get(omSteam(x))?.[3];return Array.isArray(d)&&d.some(n=>[1,3,4].includes(n))};
function vokLagre(L,t){const gml=store.voksen;store.voksen=[...new Set(L)];if(!store.voksen.length)delete store.voksen;undone=tilFør({voksen:gml});save();bfHold();bfTegn();say(t,true)}
function vokBytt(id){const x=finnSpill(id);if(!x||venterPåFil())return;const N=navnene(x);vokEr(x)?vokLagre(vokL().filter(n=>!N.includes(n)),`${visX(x)} is no longer marked as mature.`):vokLagre([...vokL(),fastNavn(x)],`${visX(x)} is marked as mature.`)}
// Vinduet: de Steam kjenner som voksne først, så de du har merket, så resten. Ingenting er merket før du lagrer.
function vokSkjema(){
  bfLukk();omAlle();const A=[...synlige()],P=new Set(A.filter(vokEr).map(x=>x.id)),start=new Set(P);for(const x of A)VIST.set(x.id,x);
  const S=A.filter(x=>!P.has(x.id)&&vokSteam(x)).sort(BIBSORT.navn),M=A.filter(x=>P.has(x.id)).sort(BIBSORT.navn),R=A.filter(x=>!S.includes(x)&&!M.includes(x)).sort(BIBSORT.navn),
    del=(t,L)=>L.length?`<section><h3>${t}</h3><div class="hyg">${L.map(x=>`<label data-sok="${esc(likt(visX(x)))}"><input type="checkbox" value="${esc(x.id)}" ${P.has(x.id)?'checked':''} aria-label="${esc(visX(x))}">${osBilde(x)}<span>${esc(visX(x))}</span></label>`).join('')}</div></section>`:'';
  $('dlg').innerHTML=`<form id="vokf"><h2>Mature games</h2><label class="sfl">${ic('search')}<input class="in" id="voks" type="search" placeholder="Find a game" aria-label="Find a game" autocomplete="off" spellcheck="false"></label><div class="vokd" tabindex="0" role="group" aria-label="Games">${del('Marked',M)}${del('Adult on Steam',S)}${del('Your games',R)}<p class="m" id="vokt" hidden>No games fit</p></div><div class="end"><span class="m" id="vokn" role="status"></span><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk" id="vokk">Save</button></div></form>`;
  settBilder();const d=$('vokf'),tell=()=>{$('vokn').textContent=`${nf(P.size)} marked`;$('vokk').disabled=P.size===start.size&&[...P].every(i=>start.has(i))};tell();
  d.onchange=e=>{if(e.target.type!=='checkbox')return;e.target.checked?P.add(e.target.value):P.delete(e.target.value);tell()};
  $('voks').oninput=()=>{const q=likt($('voks').value);let n=0;for(const s of d.querySelectorAll('section')){let k=0;for(const l of s.querySelectorAll('label')){l.hidden=!l.dataset.sok.includes(q);k+=!l.hidden}s.hidden=!k;n+=k}$('vokt').hidden=n>0};
  // Enter i søket lagrer ikke. Da ville et halvt søk lukket vinduet.
  $('voks').onkeydown=e=>{if(e.key==='Enter')e.preventDefault()};
  d.onsubmit=e=>{e.preventDefault();if(venterPåFil())return;const alle=new Set(A.flatMap(navnene)),L=[...vokL().filter(n=>!alle.has(n)),...A.filter(x=>P.has(x.id)).map(fastNavn)];$('dlg').close();vokLagre(L,P.size?`${fl(P.size,'game')} marked as mature.`:'No games are marked as mature.')};
  $('dlg').showModal();$('voks').focus();
}
const VOKDO={vokbytt:vokBytt,vokvelg:()=>vokSkjema(),vokfil:k=>{bfV=bfSett({vok:k});bfHold();bfTegn()}};
