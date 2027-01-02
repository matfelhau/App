/* Coming soon og Free this week, nederst på Up next. Settes inn foran start.js av build.py. */
// store.slipp=[{id, n:navn, q:Wikidata-id, s:Steam-id, d:dato, e:1 når datoen er din egen, f:datoen før den ble flyttet, fd:dagen MAYA så det, v:en ny dato som venter på å bli bekreftet, vt:da den ble sett}]. Datoen er '2027-03-12', '2027-03', '2027-Q1', '2027' eller ''.
const DATO=/^(\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?|-Q[1-4])?)?$/,DOGN=864e5,rekke=(a,b)=>(a||'9999')<(b||'9999')?-1:(a||'9999')>(b||'9999')?1:0; // uten dato kommer sist
function renskSlipp(s){
  if(s.slipp!==undefined)s.slipp=(Array.isArray(s.slipp)?s.slipp:[]).filter(x=>x&&typeof x==='object'&&typeof x.id==='string'&&typeof x.n==='string'&&x.n&&typeof x.d==='string'&&DATO.test(x.d)).map(x=>({...x,q:/^Q\d+$/.test(x.q)?x.q:'',s:/^\d+$/.test(x.s)?x.s:'',f:typeof x.f==='string'&&DATO.test(x.f)?x.f:'',fd:typeof x.fd==='string'&&/^\d{4}-\d\d-\d\d$/.test(x.fd)?x.fd:'',sd:typeof x.sd==='string'&&DATO.test(x.sd)?x.sd:'',w:['o','f'].includes(x.w)?x.w:undefined,v:typeof x.v==='string'&&x.v&&DATO.test(x.v)&&x.vt>0?x.v:undefined,vt:x.vt>0?x.vt:undefined}));slippRett(s);renskSteamliste(s);
  if(s.gratisnei!==undefined)s.gratisnei=(Array.isArray(s.gratisnei)?s.gratisnei:[]).filter(x=>typeof x==='string').slice(-100);
  if(s.hentet!==undefined)s.hentet=(Array.isArray(s.hentet)?s.hentet:[]).filter(x=>typeof x==='string');
}
// Til og med 0.143.0 kunne et spill bli flyttet til en dag som alt var over, når Wikidata mente et eldre spill med samme navn. Da gjelder datoen fra før, og varselet er feil.
function slippRett(s){
  for(const x of s.slipp||[]){
    if(x.e||!x.f||x.d.length!==10||typeof x.fd!=='string'||!(x.d<x.fd))continue;const id='slipp'+x.id+x.d;if(Array.isArray(s.varsler))s.varsler=s.varsler.filter(v=>v?.id!==id);
    if(s.kosett?.d&&Object.hasOwn(s.kosett.d,x.id)&&s.kosett.d[x.id]===x.d)s.kosett.d[x.id]=x.f;x.d=x.f;x.f='';x.fd='';s.slippT=0;
  }
}
// Første og siste dag datoen kan bety.
function spenn(d){
  if(!d)return null;const y=+d.slice(0,4),q=/Q(\d)/.exec(d),m=q?(q[1]-1)*3:+d.slice(5,7)-1;if(d.length===10)return[d,d];
  return d.length===4?[d+'-01-01',d+'-12-31']:[key(new Date(y,m,1)),key(new Date(y,m+(q?3:1),0))];
}
const slippTekst=(d,lang)=>{const a=lang?'long':'short';if(!d)return'No date yet';if(/Q/.test(d))return`${d.slice(5)} ${d.slice(0,4)}`;if(d.length===4)return d;if(d.length===7)return fmt(from(d+'-01'),{month:a,year:'numeric'});return fmt(from(d),{day:'numeric',month:a,...(d.slice(0,4)===iAar()?{}:{year:'numeric'})})};
// Kommer det en ny dato, er spillet bare flyttet når den ikke passer med den gamle. Fra «Q1» til 12. mars er ikke en flytting.
const slippLikt=(a,b)=>{a=spenn(a);b=spenn(b);return!a||!!b&&b[0]<=a[1]&&b[1]>=a[0]},slippFortid=d=>d.length===10&&until(d)<=0;
const erUte=x=>x.d.length===10&&until(x.d)<=0,slippVises=()=>(store.slipp||[]).filter(x=>!(erUte(x)&&until(x.d)<=-14)).sort((a,b)=>rekke(spenn(a.d)?.[1],spenn(b.d)?.[1])||a.n.localeCompare(b.n,'en'));
function slippUnder(x){
  if(erUte(x))return until(x.d)?`Came out on ${slippTekst(x.d,true)}`:'Came out today';if(x.f&&x.fd&&until(x.fd)>-30)return`Moved from ${slippTekst(x.f,true)}`;if(!x.d)return x.q||x.s?'MAYA checks once a day':'Add a date when you know it';
  const e=x.e?', your date':'';if(x.d.length===10){const k=until(x.d);return(k===1?'Tomorrow':`In ${nf(k)} days`)+e}return until(spenn(x.d)[1])<0?'Still no exact date':`Only the ${/Q/.test(x.d)?'quarter':x.d.length===4?'year':'month'} is known`;
}
// Datoen kilden sier nå (k er 's' for Steam og 'w' for Wikidata). Har du skrevet din egen, blir den stående.
// Flyttes spillet, må to lesinger med minst en time mellom si det samme før datoen byttes og du får én beskjed. Til da står den gamle.
// En dag som er over, er aldri en flytting. Sier Steam det, er spillet ute. Sier Wikidata det, er det helst et eldre spill med samme navn.
function slippFlytt(x,d,k='s'){
  const over=slippFortid(d);if(over&&k==='w'&&until(d)<-SLNYLIG)return;if(x.e){x.sd=d;x.sk=k;return}
  if(d===x.d||erUte(x)&&!(d&&until(spenn(d)[0])>0)){delete x.v;delete x.vt;return}
  if(slippLikt(x.d,d)){delete x.v;delete x.vt;x.d=d;return}
  if(x.v!==d){x.v=d;x.vt=Date.now();return}if(alderNaa(x.vt)<36e5)return;
  const f=x.d;delete x.v;delete x.vt;x.d=d;varselBorte(i=>i==='slipp'+x.id+f);if(over){x.f='';x.fd='';return}x.f=f;x.fd=key(Date.now());
  if(d)varsle('slipp',{id:'slipp'+x.id+d,n:x.n,T:`${x.n} moved to ${slippTekst(d,true)}`,s:`The date was ${slippTekst(f,true)}`,k:['Show','upnext']});
}
const SLNYLIG=60; // så mange dager siden kan et spill du følger, ha kommet ut uten at MAYA har sett det
let slippProvd=0;
async function hentSlipp(){
  hentSteamliste();const st=store,L=(store.slipp||[]).filter(x=>(x.q||x.s)&&!(x.w&&slPaa(x.w))&&!(erUte(x)&&until(x.d)<=-14));if(!own||!loaded||playing()||!L.length||alderNaa(store.slippT||0)<DOGN||alderNaa(slippProvd)<36e5)return;slippProvd=Date.now();
  // Er spillet på Steam, er det Steam som vet datoen, og nummeret er alltid riktig spill. Wikidata spørres om resten, og om dem Steam ikke har dagen til.
  const les=async S=>{const R=[];for(let i=0;i<S.length;i+=50){R.push(...JSON.parse(await desk.fs.readFile('slipp:'+JSON.stringify(S.slice(i,i+50)),'utf8')));if(st!==store||!loaded)return null}return R.filter(r=>r&&DATO.test(r.d))},finn=f=>(store.slipp||[]).find(f);
  try{
    const R=await les(L.map(x=>x.s?{q:'',s:x.s}:{q:x.q,s:''}));if(!R){slippProvd=0;return}const D=new Map(R.filter(r=>!r.q).map(r=>[r.s,r.d])),V=L.filter(x=>x.s&&x.q&&D.has(x.s)&&D.get(x.s).length<10);let W=[];
    if(V.length)try{W=await les(V.map(x=>({q:x.q,s:''})));if(!W){slippProvd=0;return}}catch(e){console.warn(e);for(const x of V)D.delete(x.s)} // svarte ikke Wikidata, kan datoen være dårligere enn den du har
    for(const[s,d]of D){const x=finn(x=>x.s===s);if(!x)continue;const w=x.q&&W.find(r=>r.q===x.q&&(!r.s||r.s===s)&&r.d.length===10&&!slippFortid(r.d)&&slippLikt(d,r.d));slippFlytt(x,w?w.d:d,w?'w':'s')}
    for(const r of R)if(r.q){const x=finn(x=>x.q===r.q&&!x.s);if(!x||slippFortid(r.d)&&until(r.d)<-SLNYLIG)continue;if(/^\d+$/.test(r.s))x.s=r.s;slippFlytt(x,r.d,'w')}
    store.slippT=Date.now();save();soft();
  }catch(e){console.warn(e)}
}
// Et spill som er ute, eller som du har hentet gratis, kan rett i køen.
const koKnapp=(x,g)=>{const y=medNavn(x.n);return iKo(y)>=0?`<b class="m">${iLater(y)?'In Later':'In your queue'}</b>`:iAlltid(y)>=0?'':`<button class="bt" data-do="${g}" data-id="${esc(x.id)}" aria-label="Add ${esc(x.n)} to Later">Add to Later</button>`};
// Bildet er det Steam har av spillet. Uten Steam står navnet på en rolig flate.
const slippSpill=x=>({id:'k:'+x.n,n:x.n,m:'',k:[],v:null,s:'ikke',gb:0,min:0,sist:0,sa:x.s}),slippBilde=x=>{const y=slippSpill(x);VIST.set(y.id,y);return spillPynt(y)},SLVIS=5;let slippAlle=false;
// Ett kort per spill, som i køen: bildet med dagene igjen, navnet og datoen. Det siste kortet følger et nytt spill. Er det bare ett mer enn det er plass til, vises det også.
const slippDag=d=>d.length===10?fmt(from(d),{weekday:'long',day:'numeric',month:'long',...(d.slice(0,4)===iAar()?{}:{year:'numeric'})}).replace(',',''):d?slippTekst(d,true):'No date yet';
function slippKort(x){
  const ute=erUte(x),k=x.d.length===10?until(x.d):0,u=slippUnder(x),mer=komSier(x)||(ute||/^(In |Tomorrow|Only )/.test(u)?x.e&&!ute?'Your date':'':u);
  return`<article class="spk"><button class="slka" data-do="slippside" data-slipp="${esc(x.id)}" data-id="${esc(x.id)}">${slippBilde(x)}${ute?'<em>Out now</em>':k>0?`<em>${k===1?'Tomorrow':`${nf(k)} days`}</em>`:''}<b>${esc(x.n)}</b><span class="m">${esc(ute?u:slippDag(x.d))}</span>${mer?`<span class="m">${esc(mer)}</span>`:''}</button>${ute?koKnapp(x,'slippko'):''}</article>`;
}
function slippFelt(){
  const L=slippVises(),V=slippAlle||L.length<=SLVIS+1?L:L.slice(0,SLVIS);return`<section class="slkg">${hdr('Coming soon','')}<div class="lg3">${V.map(slippKort).join('')}<article class="spk"><button class="ktom" data-do="folg">${ic('plus')}<b>Follow a game</b></button></article></div>${L.length>SLVIS+1?`<button class="bt flere" data-do="slippalle">${slippAlle?'Show fewer':`Show all ${L.length}`}</button>`:''}</section>`;
}
// Søket svarer mens du skriver. Et svar som kommer etter at du har skrevet mer, kastes.
let slippTreff=[],slippTid=0,slippNr=0;
function folgSkjema(){
  slippTreff=[];$('dlg').innerHTML=`<form id="fo"><h2>Follow a game</h2><label>Game<input class="in" id="fos" maxlength="160" autocomplete="off" placeholder="Type the name of a game"></label><div id="fot" class="kliste slk" role="status"></div><button type="button" class="bt foh" id="foh" data-do="slipphand" hidden>Write the date yourself</button>${kryss}</form>`;
  $('fos').oninput=()=>{clearTimeout(slippTid);slippNr++;const t=$('fos').value.trim();if(t.length<3){$('fot').innerHTML='';$('foh').hidden=true;return}slippTid=setTimeout(()=>folgSok(t),300)};$('fo').onsubmit=e=>{e.preventDefault();clearTimeout(slippTid);const t=$('fos').value.trim();if(t)folgSok(t)};
  if(!$('dlg').open)$('dlg').showModal();$('fos').focus();
}
async function folgSok(t){
  const st=store,nr=++slippNr,ut=(h,hand=false)=>{if($('fot')){$('fot').innerHTML=`<p class="m">${h}</p>`;$('foh').hidden=!hand}};if(!own)return ut('Available in the app on your PC.',true);if(!slippTreff.length)ut('Searching…');
  let R;try{R=JSON.parse(await desk.fs.readFile('slippsok:'+t,'utf8'))}catch{if(st===store&&loaded&&nr===slippNr){slippTreff=[];ut('Couldn’t search right now. Try again, or write the date yourself.',true)}return}if(st!==store||!loaded||nr!==slippNr||!$('fot'))return;
  slippTreff=R.filter(r=>r&&r.n&&DATO.test(r.d)).slice(0,6);if(!slippTreff.length)return ut('No games found. You can write the date yourself.',true);$('foh').hidden=true;
  $('fot').innerHTML=slippTreff.map((r,i)=>{const ute=r.d.length===10&&until(r.d)<=0;return`<button type="button" class="krad" data-do="slippvelg" data-id="${i}" ${ute?'disabled':''}><span class="bi uten"${/^\d{1,10}$/.test(r.s)?` data-fob="${r.s}"`:''}>${ic('gamepad-2')}</span><span><b class="el">${esc(r.n)}</b><span class="m el">${esc(r.o)}</span></span><b class="${r.d?'':'m'}">${ute?'Already out':esc(slippTekst(r.d))}</b></button>`}).join('');
  for(const e of $('fot').querySelectorAll('[data-fob]'))desk.fs.readFile('varebilde:'+e.dataset.fob,'utf8').then(u=>{if(!/^data:image\/jpeg/.test(u))return;const i=new Image;i.alt='';i.src=u;e.classList.remove('uten');e.replaceChildren(i)}).catch(()=>{});
}
function leggSlipp(x){
  const l=likt(x.n);if((store.slipp||[]).some(y=>likt(y.n)===l||x.q&&y.q===x.q||x.s&&y.s===x.s))return say(`You already follow ${visX(x)}.`);
  const y={id:uid(),q:'',s:'',f:'',...x},nei=store.slippnei;store.slipp=[...(store.slipp||[]),y];if(y.s&&nei)store.slippnei=nei.filter(s=>s!==y.s);undone=tilFør({slippnei:nei},()=>{store.slipp=store.slipp.filter(z=>z.id!==y.id)});save();draw();say(`You follow ${visX(x)} now.`,true);bhVent=0;forhent();
}
// Din egen dato: ny, eller en rettelse på et spill du alt følger.
function slippHand(id=''){
  const x=(store.slipp||[]).find(x=>x.id===id),navn=x?x.n:$('fos')&&!/^https?:/.test($('fos').value)?$('fos').value.trim().slice(0,80):'';
  $('dlg').innerHTML=`<form id="sh"><h2>${x?esc(x.n):'Follow a game'}</h2>${x?`<p class="m">${x.e||!(x.q||x.s)?'The date is your own.':'MAYA looks for a new date once a day. If you change it, MAYA keeps yours.'}</p>`:`<label>Game<input class="in" id="shn" required maxlength="80" autocomplete="off" value="${esc(navn)}"></label>`}<label>Release date<input class="in" id="shd" type="date" min="2000-01-01" max="2099-12-31" value="${x&&x.d.length===10?x.d:''}"></label>${x&&x.d&&x.d.length<10?`<p class="m">Known so far: ${esc(slippTekst(x.d,true))}</p>`:x?'':'<p class="m">Leave it empty if there is no date yet.</p>'}<div class="end">${x?'<button type="button" class="bt red" id="shx">Stop following</button>':''}<button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;
  if(x)$('shx').onclick=()=>{$('dlg').close();slippSlutt(x.id)};
  $('sh').onsubmit=e=>{e.preventDefault();const d=$('shd').value,n=x?x.n:$('shn').value.trim();if(!n||!DATO.test(d))return;$('dlg').close();if(!x)return leggSlipp({n,d,e:1});if(d===x.d||!d&&x.d.length<10)return;Object.assign(x,{d,e:1,f:'',fd:''});save();draw();say('Saved.')};
  if(!$('dlg').open)$('dlg').showModal();
}

/* Gratis nå, rett fra Epic og Steam når siden åpnes. Listen blir bare liggende i minnet. Uten svar vises ingenting. */
let GRATIS=null,gratisT=0,alleGratis=false,gratisApen=false,gratisKlikk=new Set;
const gratisNei=x=>(store.gratisnei||[]).includes(String(x.id)),gratisGjelder=x=>!x.t||x.t>Date.now();
const gratisRens=L=>(Array.isArray(L)?L:[]).filter(x=>x&&typeof x.n==='string'&&x.n&&/^(epic:\w{8,64}|steam:\d{1,10})$/.test(x.id)&&/^https:\/\/store\.(epicgames|steampowered)\.com\//.test(x.u)).map(x=>({id:x.id,n:x.n,u:x.u,b:x.b==='Steam'?'Steam':'Epic',t:x.d>0?x.d:0,d:x.d>0?key(x.d):''})).filter(gratisGjelder);
// Svarer ikke en butikk, blir det den hadde sist, stående, og MAYA prøver igjen etter ti minutter.
async function hentGratis(){
  if(!own||playing()||iVente(gratisT,216e5))return;gratisT=Date.now()+6e5;const st=store,F=(GRATIS||[]).filter(gratisGjelder);let L,feil;try{const r=JSON.parse(await desk.fs.readFile('gratis:','utf8'));feil=Array.isArray(r.feil)?r.feil:[];L=gratisRens(r.l)}catch{if(GRATIS)GRATIS=F;return}
  if(playing()||st!==store||!loaded){gratisT=0;return}L.push(...F.filter(x=>feil.includes(x.b)));const ny=JSON.stringify(L)!==JSON.stringify(GRATIS);GRATIS=L;sistGjem('gratis',L.map(x=>({...x,d:x.t})));if(!feil.length)gratisT=Date.now()+216e5;gratisVarsel();if(ny)soft();
}
// De du verken har, har hentet eller har sagt nei til.
const gratisLedige=L=>{const H=new Set(store.hentet||[]),E=new Set(bibliotek().flatMap(navnene));return L.filter(x=>!H.has(x.id)&&!gratisNei(x)&&!E.has(likt(x.n)))};
const gratisTekst=V=>V.length>1?[`${V.length} new free games`,ramse(V.length>3?[...V.slice(0,2).map(x=>x.n),`${V.length-2} more`]:V.map(x=>x.n))]:[`${V[0].n} is free`,`${gratisTil(V[0])}, yours to keep`];
// En beskjed går bort når ingen av spillene i den er til å hente lenger. «until tomorrow» blir til «until today» dagen etter.
function gratisRydd(){
  if(!GRATIS||!loaded||demo)return;const L=gratisLedige(GRATIS.filter(gratisGjelder)),finn=id=>L.filter(x=>id.slice(6).split('+').includes(x.id));varselBorte(id=>/^gratis(epic|steam):/.test(id)&&!finn(id).length);
  for(const v of store.varsler||[])if(/^gratis(epic|steam):/.test(v.id))itTekst(v.id,...gratisTekst(finn(v.id)));
}
// Nye gratisspill gir én beskjed. store.gratissett er det det alt er sagt fra om. Bare tall er fra kilden før 0.87.0, og da huskes lista på nytt. Første gang huskes lista bare, og et spill du har, nevnes ikke.
function gratisVarsel(){
  gratisRydd();if(!GRATIS||!loaded||demo)return;const S=Array.isArray(store.gratissett)&&!store.gratissett.some(i=>/^\d+$/.test(i))?store.gratissett:null,N=GRATIS.filter(x=>!S?.includes(String(x.id)));if(S&&!N.length)return;
  store.gratissett=[...(S||[]),...N.map(x=>String(x.id))].slice(-200);const V=S&&!(page==='spill'&&!sideNavn&&spillFane()==='ko')?gratisLedige(N):[];if(!V.length)return save();
  varsle('gratis',{id:'gratis'+V.map(x=>x.id).join('+'),T:gratisTekst(V)[0],s:gratisTekst(V)[1],k:['Show','gratis']});save()
}
// Lista hentes også når Up next er lukket, så sant du vil ha beskjeden.
const gratisSjekk=()=>{const v=vValg('gratis');gratisRydd();if((v.m||v.w)&&loaded&&!demo)hentGratis()};
const gratisTil=x=>{if(!x.d)return`On ${x.b}`;const k=until(x.d);return`On ${x.b} until ${k<=0?'today':k===1?'tomorrow':fmt(from(x.d),k<7?{weekday:'long'}:{day:'numeric',month:'long'})}`};
function gratisFelt(){
  const AL=(demo?GRATISPROVE():GRATIS||[]).filter(gratisGjelder),A=AL.filter(x=>!gratisNei(x)),N=AL.filter(gratisNei);if(!AL.length)return'';const H=new Set(store.hentet||[]),E=new Set(bibliotek().flatMap(navnene)),har=x=>H.has(x.id)||E.has(likt(x.n)),L=[...A].sort((a,b)=>har(a)-har(b)||rekke(a.d,b.d)),V=alleGratis?L:L.slice(0,4);
  return`<section>${hdr('Free this week','')}<div class="kliste">${V.map((x,i)=>{const h=har(x);return`<div class="krad ${h?'har':''}"><i class="gbi" data-gratis="${esc(x.id)}"></i><span><b class="el" title="${esc(x.n)}">${esc(x.n)}</b><span class="m el">${h?'Yours now':gratisTil(x)}</span></span>${h?koKnapp(x,'gratisko'):`${gratisKlikk.has(x.id)?`<button class="bt" data-do="gratishar" data-id="${esc(x.id)}" aria-label="I got ${esc(x.n)}">Got it</button>`:''}<button class="bt ikon gkx" data-do="gratisbort" data-id="${esc(x.id)}" aria-label="Hide ${esc(x.n)}" title="No thanks">${ic('x')}</button><button class="bt ${i?'':'ba'}" data-do="gratishent" data-id="${esc(x.id)}" aria-label="Claim ${esc(x.n)} on ${x.b}">Claim</button>`}</div>`}).join('')}${A.length?'':'<p class="m">You have hidden all of them.</p>'}</div>${L.length>4?`<button class="bt flere" data-do="allegratis">${alleGratis?'Show fewer':`Show all ${L.length}`}</button>`:''}${N.length?`<button class="kni" data-do="gratisskjult" aria-expanded="${gratisApen}">${nf(N.length)} hidden${ic('chevron-down')}</button>${gratisApen?`<div class="kliste">${N.map(x=>`<div class="krad har"><i class="gbi" data-gratis="${esc(x.id)}"></i><span><b class="el">${esc(x.n)}</b><span class="m el">${gratisTil(x)}</span></span><button class="bt" data-do="gratisvis" data-id="${esc(x.id)}" aria-label="Show ${esc(x.n)} again">Show again</button></div>`).join('')}</div>`:''}`:''}</section>`;
}
const GRATISPROVE=()=>[['Ember Crown','Epic',4],['Orbit League','Steam',2],['Little Harbour','Epic',4]].map(([n,b,k],i)=>({id:'p'+i,n,b,u:'https://store.steampowered.com/',d:key(dayAt(-k))}));
function settGratis(){for(const e of document.querySelectorAll('[data-gratis]')){const id=e.dataset.gratis;olnBildeI(e,own&&bilde('gratis:'+id,()=>desk.fs.readFile('gratisbilde:'+id),1))}}
function nesteFelt(){hentGratis();hentSlipp();const g=gratisFelt();return g?`<div class="topar">${slippFelt()}${g}</div>`:slippFelt()}
setInterval(hentSlipp,6e5);setInterval(gratisSjekk,6e5);
const PDO={folg:folgSkjema,slippvelg:i=>{const{n,q,s,d}=slippTreff[i]||{};if(!n)return;$('dlg').close();leggSlipp({n,q:q||'',s:s||'',d})},slippalle:()=>{slippAlle=!slippAlle;draw()},slipphand:()=>slippHand(),slippendre:slippHand,allegratis:()=>{alleGratis=!alleGratis;draw()},
  gratishent:id=>{if(demo)return say('In the app on your PC, the store page would open now.');const x=(GRATIS||[]).find(x=>x.id===id);if(!x)return;launch({n:x.n,u:x.u});gratisKlikk.add(id);draw()},
  gratishar:id=>{const st=store,før=st.hentet;st.hentet=[...(før||[]).slice(-99),id];const u=tilFør({hentet:før});undone=()=>{if(st===store)u()};save();draw();say('Marked as yours.',true)}};
