/* Coming soon og Free this week, nederst på Up next. Settes inn foran start.js av build.py. */
// store.slipp=[{id, n:navn, q:Wikidata-id, s:Steam-id, d:dato, e:1 når datoen er din egen, f:datoen før den ble flyttet, fd:dagen MAYA så det}]. Datoen er '2027-03-12', '2027-03', '2027-Q1', '2027' eller ''.
const DATO=/^(\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?|-Q[1-4])?)?$/,DOGN=864e5,rekke=(a,b)=>(a||'9999')<(b||'9999')?-1:(a||'9999')>(b||'9999')?1:0; // uten dato kommer sist
function renskSlipp(s){
  if(s.slipp!==undefined)s.slipp=(Array.isArray(s.slipp)?s.slipp:[]).filter(x=>x&&typeof x==='object'&&typeof x.id==='string'&&typeof x.n==='string'&&x.n&&typeof x.d==='string'&&DATO.test(x.d)).map(x=>({...x,q:/^Q\d+$/.test(x.q)?x.q:'',s:/^\d+$/.test(x.s)?x.s:'',f:typeof x.f==='string'&&DATO.test(x.f)?x.f:'',sd:typeof x.sd==='string'&&DATO.test(x.sd)?x.sd:''}));
  if(s.gratisnei!==undefined)s.gratisnei=(Array.isArray(s.gratisnei)?s.gratisnei:[]).filter(x=>typeof x==='string').slice(-100);
  if(s.hentet!==undefined)s.hentet=(Array.isArray(s.hentet)?s.hentet:[]).filter(x=>typeof x==='string');
}
// Første og siste dag datoen kan bety.
function spenn(d){
  if(!d)return null;const y=+d.slice(0,4),q=/Q(\d)/.exec(d),m=q?(q[1]-1)*3:+d.slice(5,7)-1;if(d.length===10)return[d,d];
  return d.length===4?[d+'-01-01',d+'-12-31']:[key(new Date(y,m,1)),key(new Date(y,m+(q?3:1),0))];
}
const slippTekst=(d,lang)=>{const a=lang?'long':'short';if(!d)return'No date yet';if(/Q/.test(d))return`${d.slice(5)} ${d.slice(0,4)}`;if(d.length===4)return d;if(d.length===7)return fmt(from(d+'-01'),{month:a,year:'numeric'});return fmt(from(d),{day:'numeric',month:a,...(d.slice(0,4)===iAar()?{}:{year:'numeric'})})};
// Er spillet ute, godtas bare en ny dato som ligger fram i tid: da var den gamle feil.
// Kommer det en ny dato, er spillet bare flyttet når den ikke passer med den gamle. Fra «Q1» til 12. mars er ikke en flytting.
function nyDato(x,d){
  const a=spenn(x.d),b=spenn(d);if(d===x.d||erUte(x)&&!(b&&until(b[0])>0))return false;if(a&&!(b&&b[0]<=a[1]&&b[1]>=a[0])){x.f=x.d;x.fd=key(Date.now())}x.d=d;return true;
}
const erUte=x=>x.d.length===10&&until(x.d)<=0,slippVises=()=>(store.slipp||[]).filter(x=>!(erUte(x)&&until(x.d)<=-14)).sort((a,b)=>rekke(spenn(a.d)?.[1],spenn(b.d)?.[1])||a.n.localeCompare(b.n,'en'));
function slippUnder(x){
  if(erUte(x))return until(x.d)?`Came out on ${slippTekst(x.d,true)}`:'Came out today';if(x.f&&x.fd&&until(x.fd)>-30)return`Moved from ${slippTekst(x.f,true)}`;if(!x.d)return x.q||x.s?'MAYA checks once a day':'Add a date when you know it';
  const e=x.e?', your date':'';if(x.d.length===10){const k=until(x.d);return(k===1?'Tomorrow':`In ${nf(k)} days`)+e}return until(spenn(x.d)[1])<0?'Still no exact date':`Only the ${/Q/.test(x.d)?'quarter':x.d.length===4?'year':'month'} is known`;
}
let slippProvd=0;
async function hentSlipp(){
  const L=(store.slipp||[]).filter(x=>(x.q||x.s)&&!(erUte(x)&&until(x.d)<=-14));if(!own||!loaded||playing()||!L.length||Date.now()-(store.slippT||0)<DOGN||Date.now()-slippProvd<36e5)return;slippProvd=Date.now();
  try{const R=JSON.parse(await desk.fs.readFile('slipp:'+JSON.stringify(L.map(x=>({q:x.q,s:x.s}))),'utf8'));for(const r of R)if(DATO.test(r.d)){const x=(store.slipp||[]).find(x=>r.q&&x.q===r.q||!r.q&&r.s&&x.s===r.s);if(!x)continue;if(!x.s&&/^\d+$/.test(r.s))x.s=r.s;if(x.e){x.sd=r.d;continue}const f=x.d;if(nyDato(x,r.d)&&x.f===f&&x.d)varsle('slipp',{id:'slipp'+x.id+x.d,T:`${x.n} moved to ${slippTekst(x.d,true)}`,s:`The date was ${slippTekst(f,true)}`,k:['Show','upnext']})}store.slippT=Date.now();save();soft()}catch(e){console.warn(e)}
}
// Et spill som er ute, eller som du har hentet gratis, kan rett i køen.
const koKnapp=(x,g)=>{const y=medNavn(x.n);return iKo(y)>=0?`<b class="m">${iLater(y)?'In Later':'In your queue'}</b>`:iAlltid(y)>=0?'':`<button class="bt" data-do="${g}" data-id="${esc(x.id)}" aria-label="Add ${esc(x.n)} to Later">Add to Later</button>`};
function slippFelt(){
  const L=slippVises();return`<section>${hdr('Coming soon',L.length?'Games you follow':'',`<div class="ctl">${onskeKnapp()}<button class="bt" data-do="folg">Follow a game</button></div>`)}${L.length?`<div class="kliste">${L.map(x=>erUte(x)?`<div class="krad"><button class="kns" data-do="slippside" data-slipp="${esc(x.id)}" data-id="${esc(x.id)}"><b class="el">${esc(x.n)}</b><span class="m el">${esc(slippUnder(x))}</span></button>${koKnapp(x,'slippko')}</div>`:`<button class="krad" data-do="slippside" data-slipp="${esc(x.id)}" data-id="${esc(x.id)}"><span><b class="el">${esc(x.n)}</b><span class="m el">${esc(komSier(x)||slippUnder(x))}</span></span><b class="${x.d?'':'m'}">${esc(slippTekst(x.d))}</b></button>`).join('')}</div>`:empty('Follow a game that is not out yet.')}</section>`;
}
let slippTreff=[];
function folgSkjema(){
  $('dlg').innerHTML=`<form id="fo"><h2>Follow a game</h2><label>Game<span class="felt"><input class="in" id="fos" required maxlength="160" autocomplete="off" placeholder="Name, or a link to the game on Steam"><button class="bt bk" id="fok">Search</button></span></label><div id="fot" class="kliste" role="status"></div><p class="m">The search goes to Wikidata, or to Steam when you paste a link. MAYA then looks for a new date once a day.</p><div class="end"><button type="button" class="bt" data-do="slipphand">Write the date yourself</button><button type="button" class="bt" data-do="close">Close</button></div></form>`;
  $('fo').onsubmit=async e=>{e.preventDefault();const t=$('fos').value.trim(),ut=h=>{if($('fot'))$('fot').innerHTML=`<p class="m">${h}</p>`};if(!t)return;if(!own)return ut('Available in the app on your PC.');$('fok').disabled=true;ut('Searching …');
    try{const R=JSON.parse(await desk.fs.readFile('slippsok:'+t,'utf8'));if(!$('fot'))return;slippTreff=R.filter(r=>r&&r.n&&DATO.test(r.d));if(!slippTreff.length)ut('No games found. You can write the date yourself.');else $('fot').innerHTML=slippTreff.map((r,i)=>{const ute=r.d.length===10&&until(r.d)<=0;return`<button type="button" class="krad" data-do="slippvelg" data-id="${i}" ${ute?'disabled':''}><span><b class="el">${esc(r.n)}</b><span class="m el">${esc(r.o)}</span></span><b class="${r.d?'':'m'}">${ute?'Already out':esc(slippTekst(r.d))}</b></button>`}).join('')}
    catch{ut('Could not reach the page with dates. Try again, or write the date yourself.')}if($('fok'))$('fok').disabled=false};
  if(!$('dlg').open)$('dlg').showModal();$('fos').focus();
}
function leggSlipp(x){
  const l=likt(x.n);if((store.slipp||[]).some(y=>likt(y.n)===l||x.q&&y.q===x.q||x.s&&y.s===x.s))return say(`You already follow ${x.n}.`);
  const y={id:uid(),q:'',s:'',f:'',...x};store.slipp=[...(store.slipp||[]),y];undone=()=>{store.slipp=store.slipp.filter(z=>z.id!==y.id)};save();draw();say(`You follow ${x.n} now.`,true);
}
// Din egen dato: ny, eller en rettelse på et spill du alt følger.
function slippHand(id=''){
  const x=(store.slipp||[]).find(x=>x.id===id),navn=x?x.n:$('fos')&&!/^https?:/.test($('fos').value)?$('fos').value.trim().slice(0,80):'';
  $('dlg').innerHTML=`<form id="sh"><h2>${x?esc(x.n):'Follow a game'}</h2>${x?`<p class="m">${x.e||!(x.q||x.s)?'The date is your own.':`The date comes from ${x.q?'Wikidata':'Steam'}. If you change it, MAYA keeps yours.`}</p>`:`<label>Game<input class="in" id="shn" required maxlength="80" autocomplete="off" value="${esc(navn)}"></label>`}<label>Release date<input class="in" id="shd" type="date" min="2000-01-01" max="2099-12-31" value="${x&&x.d.length===10?x.d:''}"></label>${x&&x.d&&x.d.length<10?`<p class="m">Known so far: ${esc(slippTekst(x.d,true))}</p>`:x?'':'<p class="m">Leave it empty if there is no date yet.</p>'}<div class="end">${x?'<button type="button" class="bt red" id="shx">Stop following</button>':''}<button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;
  if(x)$('shx').onclick=()=>{$('dlg').close();slippSlutt(x.id)};
  $('sh').onsubmit=e=>{e.preventDefault();const d=$('shd').value,n=x?x.n:$('shn').value.trim();if(!n||!DATO.test(d))return;$('dlg').close();if(!x)return leggSlipp({n,d,e:1});if(d===x.d||!d&&x.d.length<10)return;Object.assign(x,{d,e:1,f:'',fd:''});save();draw();say('Saved.')};
  if(!$('dlg').open)$('dlg').showModal();
}

/* Gratis nå. Listen kommer fra GamerPower når siden åpnes, og blir bare liggende i minnet. Uten svar vises ingenting. */
let GRATIS=null,gratisT=0,alleGratis=false,gratisApen=false,gratisKlikk=new Set;
const gratisNei=x=>(store.gratisnei||[]).includes(String(x.id));
const gratisNavn=n=>n.replace(/\s*\((epic( games)?( store)?|steam|pc)\)/ig,'').replace(/\s+giveaway\s*$/i,'').trim();
function gratisRens(L){
  const idag=key(Date.now());return L.filter(x=>x&&x.t==='Game'&&/\bPC\b/.test(x.p)&&/epic|steam/i.test(x.p)&&!/\bkey\b|free weekend/i.test(x.n)&&/^https:\/\/www\.gamerpower\.com\//.test(x.u)&&!(/^\d{4}-\d\d-\d\d/.test(x.e)&&x.e.slice(0,10)<idag)).map(x=>({id:x.id,n:gratisNavn(x.n),u:x.u,b:/epic/i.test(x.p)?'Epic':'Steam',d:/^\d{4}-\d\d-\d\d/.test(x.e)?x.e.slice(0,10):''}));
}
// Kommer lista ikke, blir den forrige stående, og MAYA prøver igjen etter ti minutter.
async function hentGratis(){
  if(!own||playing()||Date.now()<gratisT)return;gratisT=Date.now()+6e5;let L=null;try{L=gratisRens(JSON.parse(await desk.fs.readFile('gratis:','utf8')))}catch{const idag=key(Date.now());if(GRATIS)GRATIS=GRATIS.filter(x=>!x.d||x.d>=idag);return}const ny=JSON.stringify(L)!==JSON.stringify(GRATIS);GRATIS=L;gratisT=Date.now()+216e5;gratisVarsel();if(ny)soft();
}
// Nye gratisspill gir én beskjed. store.gratissett er det det alt er sagt fra om. Første gang huskes lista bare, og et spill du har, nevnes ikke.
function gratisVarsel(){
  if(!GRATIS||!loaded||demo)return;const S=Array.isArray(store.gratissett)?store.gratissett:null,N=GRATIS.filter(x=>!S?.includes(String(x.id)));if(S&&!N.length)return;
  store.gratissett=[...(S||[]),...N.map(x=>String(x.id))].slice(-200);const H=new Set(store.hentet||[]),E=new Set(bibliotek().flatMap(navnene)),V=S&&!(page==='spill'&&!sideNavn&&spillFane()==='ko')?N.filter(x=>!H.has(x.id)&&!gratisNei(x)&&!E.has(likt(x.n))):[];if(!V.length)return save();
  varsle('gratis',{id:'gratis'+V[0].id,T:V.length>1?`${V.length} new free games`:`${V[0].n} is free`,s:V.length>1?ramse(V.length>3?[...V.slice(0,2).map(x=>x.n),`${V.length-2} more`]:V.map(x=>x.n)):`${gratisTil(V[0])}, yours to keep`,k:['Show','gratis']});save()
}
// Lista hentes også når Up next er lukket, så sant du vil ha beskjeden.
const gratisSjekk=()=>{const v=vValg('gratis');if((v.m||v.w)&&loaded&&!demo)hentGratis()};
const gratisTil=x=>{if(!x.d)return`On ${x.b}`;const k=until(x.d);return`On ${x.b} until ${k<=0?'today':k===1?'tomorrow':fmt(from(x.d),k<7?{weekday:'long'}:{day:'numeric',month:'long'})}`};
function gratisFelt(){
  const idag=key(Date.now()),AL=(demo?GRATISPROVE():GRATIS||[]).filter(x=>!x.d||x.d>=idag),A=AL.filter(x=>!gratisNei(x)),N=AL.filter(gratisNei);if(!AL.length)return'';const H=new Set(store.hentet||[]),E=new Set(bibliotek().flatMap(navnene)),har=x=>H.has(x.id)||E.has(likt(x.n)),L=[...A].sort((a,b)=>har(a)-har(b)||rekke(a.d,b.d)),V=alleGratis?L:L.slice(0,4);
  return`<section>${hdr('Free this week','Yours to keep once you claim them','<a class="m under" href="https://www.gamerpower.com" target="_blank" rel="noopener">Data from GamerPower</a>')}<div class="kliste">${V.map((x,i)=>{const h=har(x);return`<div class="krad ${h?'har':''}"><i class="gbi" data-gratis="${esc(x.id)}"></i><span><b class="el" title="${esc(x.n)}">${esc(x.n)}</b><span class="m el">${h?'Yours now':gratisTil(x)}</span></span>${h?koKnapp(x,'gratisko'):`${gratisKlikk.has(x.id)?`<button class="bt" data-do="gratishar" data-id="${esc(x.id)}" aria-label="I got ${esc(x.n)}">Got it</button>`:''}<button class="bt ikon gkx" data-do="gratisbort" data-id="${esc(x.id)}" aria-label="Hide ${esc(x.n)}" title="No thanks">${ic('x')}</button><button class="bt ${i?'':'ba'}" data-do="gratishent" data-id="${esc(x.id)}" aria-label="Claim ${esc(x.n)} on ${x.b}">Claim</button>`}</div>`}).join('')}${A.length?'':'<p class="m">You have hidden all of them.</p>'}</div>${L.length>4?`<button class="bt flere" data-do="allegratis">${alleGratis?'Show less':`Show all ${L.length}`}</button>`:''}${N.length?`<button class="kni" data-do="gratisskjult" aria-expanded="${gratisApen}">${nf(N.length)} hidden${ic('chevron-down')}</button>${gratisApen?`<div class="kliste">${N.map(x=>`<div class="krad har"><i class="gbi" data-gratis="${esc(x.id)}"></i><span><b class="el">${esc(x.n)}</b><span class="m el">${gratisTil(x)}</span></span><button class="bt" data-do="gratisvis" data-id="${esc(x.id)}" aria-label="Show ${esc(x.n)} again">Show again</button></div>`).join('')}</div>`:''}`:''}</section>`;
}
const GRATISPROVE=()=>[['Ember Crown','Epic',4],['Orbit League','Steam',2],['Little Harbour','Epic',4]].map(([n,b,k],i)=>({id:'p'+i,n,b,u:'https://www.gamerpower.com/',d:key(dayAt(-k))}));
function settGratis(){for(const e of document.querySelectorAll('[data-gratis]')){const id=e.dataset.gratis,i=own&&bilde('gratis:'+id,()=>desk.fs.readFile('gratisbilde:'+id),1);if(!i){e.innerHTML=ic('gamepad-2');continue}const k=new Image;k.src=i.src;k.alt='';e.replaceChildren(k)}}
function nesteFelt(){hentGratis();hentSlipp();const g=gratisFelt();return g?`<div class="topar">${slippFelt()}${g}</div>`:slippFelt()}
setInterval(hentSlipp,6e5);setInterval(gratisSjekk,6e5);
const PDO={folg:folgSkjema,slippvelg:i=>{const{n,q,s,d}=slippTreff[i]||{};if(!n)return;$('dlg').close();leggSlipp({n,q:q||'',s:s||'',d})},slipphand:()=>slippHand(),slippendre:slippHand,allegratis:()=>{alleGratis=!alleGratis;draw()},
  gratishent:id=>{if(demo)return say('In the app on your PC, the store page would open now.');const x=(GRATIS||[]).find(x=>x.id===id);if(!x)return;launch({n:x.n,u:x.u});gratisKlikk.add(id);draw()},
  gratishar:id=>{store.hentet=[...(store.hentet||[]).slice(-99),id];undone=()=>store.hentet=store.hentet.filter(x=>x!==id);save();draw();say('Marked as yours.',true)}};
