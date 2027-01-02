/* PC time: typene du vil ha øverst, og tiden dag for dag for hvert program. Settes inn foran start.js av build.py. */
// store.topp er typene på de tre kortene, og toppApen er menyen som er åpen (1 til 3, 0 er ingen).
const TOPP=['Spill','Video','AI'],TIKON={Spill:'gamepad-2',Video:'video',AI:'sparkles',Nett:'globe',Prat:'message-circle',Musikk:'music'};
const topptyper=()=>{const A=alleTyper(),L=(Array.isArray(store.topp)?store.topp:[]).filter((c,i,T)=>A.includes(c)&&T.indexOf(c)===i);for(const c of [...TOPP,...A])if(L.length<3&&!L.includes(c))L.push(c);return L.slice(0,3)};
let toppApen=0;
// Målte MAYA alt før perioden begynte, er den tom fordi PC-en ikke ble brukt, og ikke fordi MAYA er ny.
const pcTomTid=()=>age()>=pB()+len()?'The PC wasn’t used in this period.':'';
// Overskriften på kortet er en knapp. Menyen viser alle typene, og hvor lenge du har brukt hver av dem.
const toppHode=(i,c)=>`<span class="kalw tph"><button data-do="toppapne" data-id="${i}" id="tpk${i}" aria-expanded="${toppApen===i}" aria-label="${esc(visT(c))}, choose another type">${esc(visT(c))}${ic('chevron-down')}</button>${toppApen===i?toppMeny(i,c):''}</span>`;
function toppMeny(i,c){const e=pB(),a=e+len()-1;return`<div class="meny tpm" role="group" aria-label="Type on this card">${alleTyper().map(t=>[t,span(a,e,'c:'+t)]).sort((x,y)=>y[1]-x[1]).map(([t,m])=>`<button data-do="toppvelg" data-id="${esc(i+t)}" aria-pressed="${t===c}"><i class="${hueC(t)}"></i>${esc(visT(t))}<span class="m">${m>=1?dur(m):'–'}</span></button>`).join('')}</div>`}
// Står typen alt på et annet kort, bytter de to plass.
function toppVelg(id){const i=+id[0]-1,c=id.slice(1),L=topptyper(),j=L.indexOf(c);if(j>=0)L[j]=L[i];L[i]=c;store.topp=L;toppApen=0;save();draw();$('tpk'+(i+1))?.focus({preventScroll:true})}
/* ---------- Dag for dag ---------- */
// Ett program slås rett opp i dagene. Med mins ville hver rad i listen gått gjennom alle programmene hver dag i perioden.
const progDager=n=>{const e=pB(),a=Math.min(e+len()-1,Math.max(e,age())),P=punkter(a,e);return[P,P.map(p=>{let s=0;for(let k=p.a;k>=p.b;k--){const A=store.days[dagNk(k)]?.a;if(A&&has(A,n))s+=A[n]}return s/(p.a-p.b+1)})]};
const progStrek=n=>{const[,D]=progDager(n),M=Math.max(1,...D);return D.length<2?'<span class="m">–</span>':`<svg class="pgs" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="${curve(D.map((m,i)=>[i/(D.length-1)*100,27-m/M*24]))}"/></svg>`};
const PCDO={toppapne:i=>{toppApen=toppApen===+i?0:+i;draw()},toppvelg:toppVelg};
document.addEventListener('click',e=>{
  if(toppApen&&e.target.isConnected&&!e.target.closest('.tph')){toppApen=0;draw()}
  // Hele raden åpner programmet, men ikke når du merker tekst eller bytter type.
  const r=e.target.isConnected&&e.target.closest('tr[data-prog]');if(r&&!e.target.closest('button,select,a')&&!getSelection()?.toString())PPDO.progapne(r.dataset.prog);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toppApen){const i=toppApen;toppApen=0;draw();$('tpk'+i)?.focus()}});
addEventListener('hashchange',()=>{toppApen=0});
/* ---------- Inn i et program og tilbake ---------- */
// Dagen, uka, typene og sorteringen står der du forlot dem når du kommer tilbake fra et program, et spill eller en annen side. pcNy er sann når du åpner PC time på nytt, og da begynner de forfra. huskFane i ramme.js har merket stedene du har vært.
const pcNy=e=>/^#pc-tid(\/|$)/.test(location.hash)&&!/#pc-tid(\/|$)/.test(e.oldURL)&&!history.state?.sf;
// pcRull er fanen du var på, og hvor langt ned. Leses før siden byttes.
let pcRull=['',0];
addEventListener('hashchange',e=>{
  if(/#pc-tid$/.test(e.oldURL)){pcRull=[pcFane,faRuller().scrollTop];return}if(pcNy(e))pcRull=['',0];
  const[f,r]=pcRull;if(r&&location.hash==='#pc-tid')setTimeout(()=>{if(location.hash==='#pc-tid'&&pcFane===f)faRuller().scrollTo({top:r,behavior:'instant'})});
},true);
