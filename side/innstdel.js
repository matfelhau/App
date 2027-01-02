/* Settings: én del om gangen, med liste til venstre (én knapp på smal skjerm). Delene kommer fra innstDeler i innst.js. */
const IDOM='About MAYA',idTilbake=u=>!u?'':idFra?`<button class="bt uten idt" data-do="idfra">${ic('chevron-left')}Search results</button>`:`<button class="bt uten idt" data-do="idel" data-id="${u}">${ic('chevron-left')}${u}</button>`;
// Navnene fra før 0.162.0, så gamle veier hit fortsatt finner fram.
const IDGAMLE={Next:'Notifications',Pages:'Look',Connections:'Games',Recording:'Recording settings',Library:'Games',Gacha:'Gacha games',Torn:'Torn notifications','About the app':IDOM};
// Noen sider finnes bare når de har noe å vise. Ellers åpnes delen de hører til.
const IDOVER={'Recording settings':'Games','Where games come from':'Games','Hours from before MAYA':'Games',Steam:'Games','Torn notifications':'Notifications'};
// Valget huskes til MAYA lukkes. «alle» viser alt på én gang, og brukes bare av prøvene som ser på mange deler.
// idFra er søket du kom fra, når du åpnet en underside rett fra et treff. Da går tilbakeknappen dit.
// idSted er hvor langt du hadde rullet da du åpnet en underside: [delen over, punktene].
let idApen=false,idSok='',idFra='',idSted=null;
// I appen ligger valget i navnet på vinduet, for første gang sessionStorage leses, kan Windows bruke opptil et sekund, og da står hele MAYA stille.
const IDAPP=location.protocol==='app:',idLes=()=>{if(IDAPP)return window.name.startsWith('idel:')?window.name.slice(5):'';try{return sessionStorage.getItem('altmulig-idel')||''}catch{return velgDel.n||''}},
  velgDel=n=>{idApen=false;idSok='';idFra='';if(idLes()==='alle')return;if(IDAPP)return void(window.name='idel:'+n);try{sessionStorage.setItem('altmulig-idel',n)}catch{velgDel.n=n}},valgtDel=()=>{const v=idLes();return IDGAMLE[v]||v};
// En feil i en del som ikke er framme, gir en rød prikk i listen.
const delFeil=n=>n==='Data'?!!(lagreFeil||kopiFeil||dkFeil().length):n==='Games'?kobFeil():n==='General'&&!!(tastFeil&&tasten());
// Ord man leter etter, men som ikke står på raden: navnene fra før 0.162.0, andre ord for det samme, og norske ord. Nøkkelen er navnet på raden eller delen. Brukes her og i søket øverst.
const IDORD={'Start with Windows':'startup autostart boot login open by itself oppstart start automatisk','Track my time':'tracking measure pause stop counting måling mål sporing tid','Join sessions in the same game':'merge combine split break breaks pause session same game økt økter slå sammen dele','Hide MAYA when a game starts':'minimise minimize close tray skjul','Open the small window from anywhere':'keyboard key keys hotkey hotkeys shortcut shortcuts quick search hurtigtast snarvei tastatur','Update by itself':'updates automatic automatically oppdatering oppdater oppdateringer',
  Keyboard:'keys hotkeys shortcuts taster hurtigtaster tastatur',Appearance:'theme themes night dark in the evening light mode mørk mørkt lys lyst tema utseende modus',"Your look":'colour text size font bigger smaller letters accent color theme game pictures rounded density compact zoom scale scaling farge farger tekststørrelse skrift størrelse','How time is written':'hours hour minutes format clock large numbers 24 klokke tidsformat','Boxes on Overview':'home page customise customize edit hide show widgets dashboard bokser forside',
  'Menu and bars':'menu sidebar side bar navigation layout meny sidemeny',Menu:'sidebar side bar navigation layout icons tiles columns meny sidemeny',Notifications:'notification alert alerts popup sound silent mute quiet disturb varsel varsler varslinger lyd',Look:'utseende',Tracking:'sporing måling',Data:'lagring changed lately undo deleted removed restore angre',
  Tabs:'browser pages faner','Numbers at the top and bottom':'numbers at the bottom status line bar battery cpu gpu temperature weather temperatur batteri vær','Something went wrong':'error errors feil','When Claude Code stops':'ai done finished','AI limit is almost used':'usage codex claude','Dailies and weeklies':'daily weekly reset','Energy in gacha games':'resin stamina full','Games you follow':'release dates','Wishlist':'price sale discount tilbud','New version':'update','Cards, records and Arcade':'cards and records challenge','When you are done playing':'after a game summary session close end','Battle pass and monthly cards':'season','Disk almost full':'space storage',
  'Each game':'per game one game single hvert spill',
  'Record my games':'recording recordings video clips microphone mic camera quality folder sound audio opptak lyd mikrofon kamera','Take screenshots':'screenshot picture pictures key skjermbilde skjermbilder','Gacha games':'energy dailies weekly reset pity','Hours from before MAYA':'steam hours hours by hand old playtime add hours timer','Steam':'steam hours playtime account api key log in login sign in konto','Torn':'api key log in login account konto','Twitch':'streamer live log in login sign in account konto','Claude Code':'log in login sign in account konto','Codex':'log in login sign in account konto','Where games come from':'stores epic hoyoplay library launcher','Parts of Library':'hide show sections','Screenshots outside games':'private pictures',
  Spotify:'player song bar musikk','Keep the music going':'autoplay next','Lyrics':'words karaoke sangtekst','Music history':'listening privacy songs genres','Count me as away after':'idle afk inactive inaktiv borte','Own limit for each program':'idle away afk','Games and programs':'hidden games hide type category skjul skjulte',
  'Rules':'instructions claude.md agents.md','Answer Claude Code from MAYA':'permission allow deny hook','Let Codex open new chats':'session issue automatic by itself','Call Maya':'phone voice','Cloud teams':'projects threads','Speak your messages':'speech model voice microphone mic dictation dictate mikrofon diktering','Voice commands':'add your own command sentence speak microphone mic talk listen',
  'Copy every day to another place':'backup backups back up google drive onedrive cloud sikkerhetskopi sky','Bring back a copy':'bring in a copy restore import backup undo gjenopprett','Save a copy now':'backup back up export download sikkerhetskopi eksporter','What is sent':'privacy internet online data telemetry personvern','Data folder':'files location mappe','Delete tracked time':'reset remove erase clear privacy data history everything all slett fjern nullstill','Is everything read right?':'recordings numbers check',
  'What’s new':'news version history changelog nyheter','Sources and licences':'licenses credits about'};
const idOrdL=t=>t.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[],idSyn=n=>has(IDORD,n)?idOrdL(IDORD[n]):[],idNavn=r=>(r.querySelector('label,b')?.textContent||r.getAttribute('aria-label')||'').trim();
// Et ord passer når noe på raden begynner på det. 0 og 1 er navnet, 1.5 er det første av ordene over, 2 er de andre, 3 er resten av raden eller delen, og 9 er ingenting.
function idPoeng(O,N,S,R){
  let p=0,best=9;for(const o of O){const i=[N,S,R].findIndex(L=>L.some(w=>w.startsWith(o)));if(i<0)return[9,9];const v=i===1&&S[0].startsWith(o)?1.5:i+1;p=Math.max(p,v);best=Math.min(best,v)}
  return[p===1&&N[0].startsWith(O[0])?0:p,best];
}
// Småordene i «turn off notifications» teller bare når noe passer med dem.
const IDFYLL=/^(a|an|the|my|i|to|of|for|how|do|turn|on|off|change|set|settings?|choose|slå|av|på|endre|innstilling(er)?)$/,idSpor=q=>{const O=idOrdL(q),K=O.filter(o=>!IDFYLL.test(o));return K.length&&K.length<O.length?[O,K]:[O]};
// Søket viser radene som passer fra alle delene, best treff øverst, og de virker med en gang. En overskrift over en rad (data-alltid) blir med når noe under den passer.
// Passer ingenting, prøves ordene skrevet sammen, og så med en skrivefeil.
function idTreff(D){
  const F=[];for(const d of D){const t=document.createElement('template');t.innerHTML=d.html;for(const S of t.content.querySelectorAll('.set')){const B=S.querySelector('.bx');if(B)F.push({S,B,R:[...B.children].filter(r=>!r.hasAttribute('data-alltid')).map(r=>{const n=idNavn(r);return{r,n,N:idOrdL(n),S:idSyn(n),d:d.n,T:[...idOrdL(idTekst(r)),...idOrdL(d.n),...idSyn(d.n),...idOrdL(S.dataset.ord||'')]}})})}}
  const q=idSok.trim().toLowerCase(),tett=likt(q),prov=f=>{for(const x of F)for(const y of x.R)y.p=f(y);return F.some(x=>x.R.some(y=>y.p<9))};
  if(!idSpor(q).some(O=>O.length&&prov(y=>idPoeng(O,y.N,y.S,y.T)[0]))&&!(tett&&prov(y=>likt([...y.N,...y.S,...y.T].join('')).includes(tett)?4:9)))prov(y=>nesten(q,y.n)||y.S.some(w=>nesten(q,w))?5:nesten(q,y.d)?6:9);
  const ut=F.map(x=>({...x,V:x.R.filter(y=>y.p<9).sort((a,b)=>a.p-b.p)})).filter(x=>x.V.length).sort((a,b)=>a.V[0].p-b.V[0].p);
  for(const{B,R,V}of ut){for(const y of R)y.r.remove();B.append(...V.map(y=>y.r))}
  return ut.map(x=>x.S.outerHTML).join('')||`<p class="idtom">No setting has “${esc(idSok.trim())}” in it.</p>`;
}
// Teksten på raden med mellomrom mellom delene, så «Dark» og «Evening» ikke blir ett ord.
const idTekst=r=>{const g=document.createTreeWalker(r,NodeFilter.SHOW_TEXT),T=[];while(g.nextNode())T.push(g.currentNode.data);return T.join(' ')};
// Treffene kommer fra alle delene, så knappen på smal skjerm sier ikke navnet på én av dem.
const idSokt=()=>!!idSok.trim(),IDTREFF='All parts';
// Bare listen og treffene tegnes mens du skriver, så feltet beholder plassen sin.
function idVis(){const D=innstDeler(),d=document.querySelector('.idd');if(!d)return;if(!idSokt())return draw();d.innerHTML=idTreff(D);d.scrollTop=0;document.querySelector('.idl [aria-current]')?.removeAttribute('aria-current');const b=$('idb');if(b){b.firstChild.data=IDTREFF;b.setAttribute('aria-label','Part of Settings: '+IDTREFF)}}
function innstSide(){
  if(ylV)return ylSide();
  const D=innstDeler(),v=valgtDel(),x=D.find(d=>d.n===v)||D.find(d=>d.n===IDOVER[v])||D[0],over=D.find(d=>d.n===x.u)||x,L=D.filter(d=>!d.u),prikk=n=>delFeil(n)?'<i class="idf" role="img" aria-label="Something is wrong here"></i>':'',knapp=(d,tab)=>`<button data-do="idel" data-id="${d.n}" ${d===over&&!idSokt()?'aria-current="true"':tab}>${ic(d.i)}<span>${d.n}</span>${prikk(d.n)}</button>`,annen=L.find(d=>d!==over&&delFeil(d.n));
  const bunn=own?`<div class="idn"><button data-do="idel" data-id="${IDOM}" ${x.n===IDOM?'aria-current="true"':''}>Version ${esc(own.version)}</button>${newV?'<button class="lnk" data-do="update">Update now</button>':'<button class="lnk" data-do="check">Check now</button>'}</div>`:'';
  return['Settings','','',v==='alle'?D.map(d=>d.html).join(''):`<div class="ids"><div class="idv"><h2 class="idh" aria-hidden="true">Settings</h2><label class="sfl sflb">${ic('search')}<input class="in" id="idq" maxlength="60" autocomplete="off" placeholder="Find a setting" aria-label="Find a setting" value="${esc(idSok)}"></label><nav class="idl" aria-label="Parts of Settings">${L.map(d=>knapp(d,idSokt()?'':'tabindex="-1"')).join('')}</nav>${bunn}</div><span class="kalw idw"><button class="bt" data-do="idapne" id="idb" aria-expanded="${idApen}" aria-label="Part of Settings: ${idSokt()?IDTREFF:over.n}">${idSokt()?IDTREFF:over.n}${annen?prikk(annen.n):''}${ic('chevron-down')}</button>${idApen?`<span class="kal meny idm" role="group" aria-label="Parts of Settings">${L.map(d=>knapp(d,'')).join('')}</span>`:''}</span><div class="idd">${idSokt()?idTreff(D):x.html}${idSokt()?'':`<div class="idsm">${bunn}</div>`}</div></div>`];
}
// Den nye delen begynner øverst, også når du har rullet langt ned i den forrige.
function idTopp(){const d=document.querySelector('.idd');if(d&&getComputedStyle(d).overflowY==='auto')d.scrollTop=0;else{const R=faRuller(),e=document.querySelector('.ids');if(e&&R){const o=e.getBoundingClientRect().top-(R===document.scrollingElement?0:R.getBoundingClientRect().top);if(o<0)R.scrollBy(0,o)}}}
/* Velger du en annen del, glir feltet i listen dit, og høyre side kommer fra samme retning (Mathias valgte A 2.1.2027, an-innst). Listen står stille. På smal skjerm er listen en knapp, og da byttes det med en gang. */
function idFor(){
  const n=document.querySelector('#view .idl');if(!n?.offsetWidth)return null;const p=n.querySelector(':scope>.glplate'),v=n.querySelector('[aria-current]'),e=p||v;
  return{n,v:v?.dataset.id,y:e?e.getBoundingClientRect().top-n.getBoundingClientRect().top+n.scrollTop:null,pG:p?glGaar(p):[],dG:glGaar(document.querySelector('#view .idd'))};
}
function idGli(F){
  const n=document.querySelector('#view .idl'),v=n?.querySelector('[aria-current]');if(!F||!v||n===F.n)return;const d=document.querySelector('#view .idd'),r=v.getBoundingClientRect(),o=n.getBoundingClientRect();if(!r.width)return;
  if(v.dataset.id===F.v){if(F.pG.length)sttPlate(n,v,r,o,p=>glVidere(p,F.pG));glVidere(d,F.dG);return} // Tegnes siden på nytt imens, går det videre derfra.
  const y=F.y===null?0:F.y-(r.top-o.top+n.scrollTop),T={duration:300,easing:GLSTOR};if(Math.abs(y)<1||!glFersk())return;
  sttPlate(n,v,r,o,p=>glSpill(p,[{transform:`translateY(${y}px)`},{transform:'none'}],T));glSpill(d,[{opacity:0,transform:`translateY(${y<0?18:-18}px)`},{opacity:1,transform:'none'}],T);
}
// Går du tilbake fra en underside, står delen over der du forlot den.
function byttDel(n){
  const smal=idApen,idt=()=>document.querySelector('.idd .idt[data-do=idel]')?.dataset.id,y=faRuller()?.scrollTop||0,før=idt(),sted=før===n&&idSted?.[0]===n?idSted[1]:0;velgDel(n);draw();const over=idt();if(!over)idSted=null;else if(!før)idSted=[over,y];
  if(sted)faRuller().scrollTop=sted;else idTopp();(document.querySelector('.idd .idt')||(smal?$('idb'):document.querySelector('.idl [aria-current]')))?.focus({preventScroll:true});
}
// I et bredt vindu ruller bare delen, og i et smalt ruller hele siden. Byttes det mens du leser, står du på samme sted. idLest er hvor langt ned i delen du er.
const idMq=matchMedia('(min-width:761px) and (min-height:521px)'),idRull=()=>{const d=document.querySelector('#view>.ids>.idd'),m=faRuller();return d&&m?[d,m]:null};let idLest=0,idBred=idMq.matches;
document.addEventListener('scroll',()=>{if(page!=='innstillinger'||idBred!==idMq.matches)return;const R=idRull();if(!R)return;const[d,m]=R;idLest=d===m?d.scrollTop:Math.max(0,(m===document.scrollingElement?0:m.getBoundingClientRect().top)-d.getBoundingClientRect().top)},true);
idMq.addEventListener('change',()=>{idBred=idMq.matches;const R=page==='innstillinger'&&idRull();if(!R)return;const[d,m]=R;if(d===m)d.scrollTop=idLest;else if(idLest)m.scrollTop+=d.getBoundingClientRect().top-(m===document.scrollingElement?0:m.getBoundingClientRect().top)+idLest});
const lukkIdel=()=>{idApen=false;draw()};
const IDELDO={idel:n=>{const q=idSokt()&&innstDeler().find(d=>d.n===n)?.u?idSok:'';if(!q)return byttDel(n);velgDel(n);idFra=q;draw();document.querySelector('.idd')?.scrollTo(0,0);document.querySelector('.idd .idt')?.focus({preventScroll:true})},
  idfra:()=>{const q=idFra;idFra='';idSok=q;draw();const e=$('idq');e?.focus();e?.setSelectionRange(q.length,q.length)},idapne:()=>{idApen=!idApen;draw();(idApen?document.querySelector('.idm [aria-current]'):$('idb'))?.focus()}};
document.addEventListener('click',e=>{const a=e.target.closest?.('a[data-del]');if(a)velgDel(a.dataset.del);if(idApen&&e.target.isConnected&&!e.target.closest('.idw'))lukkIdel()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&idApen){e.stopImmediatePropagation();lukkIdel();return $('idb')?.focus()}
  const b=e.target.closest?.('.idl button,.idm button');if(!b||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  e.preventDefault();const L=[...b.parentElement.querySelectorAll(':scope>button')],i=L.indexOf(b),n=L[e.key==='Home'?0:e.key==='End'?L.length-1:(i+(e.key==='ArrowDown'?1:L.length-1))%L.length];if(b.closest('.idm'))n.focus();else byttDel(n.dataset.id);
});
document.addEventListener('input',e=>{if(e.target.id==='idq'){const før=idSokt();idSok=e.target.value;if(før||idSokt())idVis()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.id==='idq'&&idSok){e.stopImmediatePropagation();idSok='';draw();$('idq')?.focus()}},true);
addEventListener('hashchange',()=>{idApen=false;idSok='';idFra=''});
