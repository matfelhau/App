/* De tre nivåene øverst i Settings, Notifications (he-niva). Settes inn etter varselstopp.js av build.py. */
// Et nivå skriver bare store.varsel, én verdi for hvert slag, så tiden for dailies, egne grenser og Next er som før. Hvilket nivå du har, leses av valgene selv.
// [nøkkel, ikon, farge, navn, tekst, slagene det har med]. Uten liste er alle med.
const VNVTRE=[['krever','triangle-alert','or','Only what needs me','Something went wrong, or an AI waits for your answer',['feil','aispor']],
  ['viktig','bell','bl','The important things','Also energy, banners that end, and your wishlist',['feil','aispor','disk','energi','daglig','event','onske']],
  ['alt','list','li','Everything','Also records, Arcade, free games and updates',null]];
let vnvApen=false;
const vnvWin=()=>VTYPER.some(([t])=>vValg(t).w),vnvVil=([,,,,,S],w)=>Object.fromEntries(VTYPER.map(([t])=>{const med=!S||S.includes(t);return[t,{m:med&&!KUNWIN.has(t),w:med&&w&&!KUNMAYA.has(t)}]}));
const vnvNaa=()=>{const w=vnvWin();return VNVTRE.find(n=>{const V=vnvVil(n,w);return VTYPER.every(([t])=>{const v=vValg(t);return(KUNWIN.has(t)||v.m===V[t].m)&&v.w===V[t].w})})?.[0]||''};
// Radene som finnes hos deg nå: [navnet, varslene, radene i Next].
const vnvRader=()=>VRADER.map(([T,V,N])=>[T,V.filter(t=>tnVis([t])&&(t!=='live'||stPaa())&&(!['energi','daglig'].includes(t)||gqSpill().length)),vNext(N)]).filter(([,V,N])=>V.length||N.length);
// Hvor mange av radene nivået slår på. Noen styrer bare Next, og «When you are done playing» kommer bare fra Windows.
const vnvTall=(n,w=vnvWin())=>{const V=vnvVil(n,w),R=vnvRader(),a=R.filter(([,T])=>T.some(t=>V[t].m||V[t].w)).length;return a===R.length?`All ${a}`:fl(a,'kind')};
const vnvSier=()=>vnvNaa()?'':VTYPER.some(([t,,,,,m,w])=>{const v=vValg(t);return!KUNWIN.has(t)&&v.m!==m||v.w!==(w&&!KUNMAYA.has(t))})?'Your own choice':'MAYA’s own choice';
const vnvVis=()=>vnvApen||idSokt()||valgtDel()==='alle',vnvKnapp=()=>vnvVis()?'Hide':`Show all ${vnvRader().length}`;
const vnvDel=()=>{const naa=vnvNaa(),w=vnvWin();return`<div class="vnv" role="group" aria-label="How much MAYA tells you">${VNVTRE.map(n=>`<button data-do="vnv" data-id="${n[0]}" aria-pressed="${n[0]===naa}"><i class="${n[2]}">${ic(n[1])}</i><b>${n[3]}</b><span class="m">${n[4]}</span><em>${vnvTall(n,w)}</em></button>`).join('')}</div>
<div class="row"><div><label for="vnvwin">Also from Windows</label><p class="m">When MAYA is not in front</p></div><div class="ctl"><input type="checkbox" class="sw" role="switch" id="vnvwin" ${w?'checked':''}></div></div>
<div class="row vnvr"><div><b>Choose one by one</b><p class="m" id="vnvs">${vnvSier()}</p></div>${idSokt()?'':`<div class="ctl"><button class="bt" data-do="vnvalle" aria-expanded="${vnvVis()}">${vnvKnapp()}${ic('chevron-down')}</button></div>`}</div>`};
// Det som står over tabellen, følger med når du bytter én rad, uten at siden tegnes på nytt under fingeren.
function vnvFrisk(){const naa=vnvNaa(),w=vnvWin();for(const b of document.querySelectorAll('.vnv>button')){b.setAttribute('aria-pressed',b.dataset.id===naa);nyTekst(b.querySelector('em'),vnvTall(VNVTRE.find(n=>n[0]===b.dataset.id),w))}const b=$('vnvwin'),t=$('vnvs');if(b)b.checked=w;if(t)nyTekst(t,vnvSier())}
// Alle slagene skrives på én gang. Undo legger tilbake bare det valget endret.
function vnvSkriv(V,hva){if(venterPåFil())return draw();const før=tilFør({varsel:store.varsel||{}});store.varsel={...store.varsel,...V};undone=()=>{før();if(!Object.keys(store.varsel||{}).length)delete store.varsel;tegnVarsler()};if(loaded)save();say(hva,true);draw();tegnVarsler()}
const vnvVelg=k=>{const n=VNVTRE.find(x=>x[0]===k);if(n&&vnvNaa()!==k)vnvSkriv(vnvVil(n,vnvWin()),`You get: ${n[3]}.`)};
// Med egne valg slås det på det MAYA pleier å si fra Windows, av det du har på. Har du ikke noe av det på, kommer alt du har på.
function vnvWinSett(paa){
  const n=VNVTRE.find(x=>x[0]===vnvNaa());let V=n?vnvVil(n,paa):Object.fromEntries(VTYPER.map(([t,,,,,,w])=>[t,{m:vValg(t).m,w:paa&&!!w&&(KUNWIN.has(t)||vValg(t).m)}]));
  if(paa&&!Object.values(V).some(v=>v.w))V=Object.fromEntries(Object.entries(V).map(([t,v])=>[t,{...v,w:!KUNMAYA.has(t)&&v.m}]));
  vnvSkriv(V,paa?'You’re told from Windows too.':'Nothing comes from Windows.');
}
// Søket og lenkene til én bestemt bryter åpner tabellen først.
const vnvAapne=()=>{vnvApen=true;if(page==='innstillinger')draw()};
Object.assign(VARDO,{vnv:vnvVelg,vnvalle:()=>{vnvApen=!vnvApen;draw()}});
document.addEventListener('change',e=>{if(e.target.id==='vnvwin')vnvWinSett(e.target.checked);else if(e.target.dataset?.vars)vnvFrisk()});
