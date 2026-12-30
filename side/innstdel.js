/* Settings: én del om gangen, med liste til venstre (én knapp på smal skjerm). Delene kommer fra innstDeler i innst.js. */
const IDOM='About MAYA',idTilbake=u=>u?`<button class="bt uten idt" data-do="idel" data-id="${u}">${ic('chevron-left')}${u}</button>`:'';
// Navnene fra før 0.162.0, så gamle veier hit fortsatt finner fram.
const IDGAMLE={Next:'Notifications',Pages:'Look',Connections:'Games',Recording:'Recording settings',Library:'Games',Gacha:'Gacha games',Torn:'Torn notifications','About the app':IDOM};
// Noen sider finnes bare når de har noe å vise. Ellers åpnes delen de hører til.
const IDOVER={'Recording settings':'Games','Where games come from':'Games','Hours from before MAYA':'Games',Steam:'Games','Torn notifications':'Notifications'};
// Valget huskes til MAYA lukkes, i sessionStorage. «alle» viser alt på én gang, og brukes bare av prøvene som ser på mange deler.
let idApen=false,idSok='';
const velgDel=n=>{idApen=false;idSok='';try{if(sessionStorage.getItem('altmulig-idel')!=='alle')sessionStorage.setItem('altmulig-idel',n)}catch{velgDel.n=n}},valgtDel=()=>{let v=velgDel.n||'';try{v=sessionStorage.getItem('altmulig-idel')||v}catch{}return IDGAMLE[v]||v};
// En feil i en del som ikke er framme, gir en rød prikk i listen.
const delFeil=n=>n==='Data'?!!(lagreFeil||kopiFeil||dkFeil().length):n==='Games'?kobFeil():n==='General'&&!!(tastFeil&&tasten());
// Ord man leter etter, men som ikke står på raden. Navnene fra før 0.162.0 er med. Nøkkelen er navnet på raden.
const IDORD={'Start with Windows':'startup autostart boot open by itself','Track my time':'tracking measure pause stop counting','Open the small window from anywhere':'keyboard key hotkey quick search','Update by itself':'updates automatic',
  Appearance:'theme colour color night dark in the evening light mode',"Your look":'text size font bigger smaller letters accent color theme game pictures rounded density compact','How time is written':'hours minutes format clock large numbers','Boxes on Overview':'home page customise edit hide show',
  Tabs:'browser pages','Numbers at the top and bottom':'numbers at the bottom status line bar battery cpu gpu temperature weather','Something went wrong':'error errors','When Claude Code stops':'ai done finished','AI limit is almost used':'usage codex claude','Dailies and weeklies':'daily weekly reset','Energy in gacha games':'resin stamina full','Games you follow':'release dates','Wishlist':'price sale discount','New version':'update','Cards, records and Arcade':'cards and records challenge','When you are done playing':'after a game summary session close end','Battle pass and monthly cards':'season','Disk almost full':'space storage',
  'Record my games':'recording recordings video clips microphone mic camera quality folder sound audio','Take screenshots':'picture pictures key','Gacha games':'energy dailies weekly reset pity','Hours from before MAYA':'steam hours hours by hand old playtime add hours','Steam':'steam hours playtime account','Where games come from':'stores epic hoyoplay library launcher','Parts of Library':'hide show sections','Screenshots outside games':'private pictures',
  Spotify:'player song bar','Keep the music going':'autoplay next','Lyrics':'words karaoke','Music history':'privacy listening songs genres','Count me as away after':'idle afk inactive','Own limit for each program':'idle away afk','Games and programs':'hidden games hide type category',
  'Rules':'instructions claude.md agents.md','Answer Claude Code from MAYA':'permission allow deny hook','Let Codex open new chats':'session issue automatic by itself','Call Maya':'phone voice','Cloud teams':'projects threads','Speak your messages':'speech model voice microphone mic dictation','Voice commands':'speak microphone mic talk listen',
  'Copy every day to another place':'backup back up google drive onedrive cloud','Bring back a copy':'bring in a copy restore import backup undo','Save a copy now':'backup export download','What is sent':'privacy internet online data','Data folder':'files location','Delete tracked time':'reset remove erase privacy','Is everything read right?':'recordings numbers check',
  'What’s new':'news version history','Sources and licences':'licenses credits about'};
const idOrd=r=>{const n=r.querySelector('label,b')?.textContent.trim()||'';return has(IDORD,n)?' '+likt(IDORD[n]):''};
// Søket viser radene som passer fra alle delene, og de virker med en gang. En overskrift over en rad (data-alltid) blir med når noe under den passer.
function idTreff(D){
  const O=likt(idSok).split(/\s+/).filter(Boolean);let ut='';
  for(const d of D){const t=document.createElement('template');t.innerHTML=d.html;for(const S of t.content.querySelectorAll('.set')){const B=S.querySelector('.bx');if(!B)continue;const navn=likt(d.n),R=[...B.children];let n=0;
    for(const r of R)if(!r.hasAttribute('data-alltid')){const x=likt(r.textContent)+' '+navn+idOrd(r);if(O.every(o=>x.includes(o)))n++;else r.remove()}
    if(n)ut+=S.outerHTML}}
  return ut||`<p class="idtom">No setting has “${esc(idSok.trim())}” in it.</p>`;
}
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
function byttDel(n){const smal=idApen;velgDel(n);draw();const d=document.querySelector('.idd');if(d&&getComputedStyle(d).overflowY==='auto')d.scrollTop=0;else{const R=faRuller(),e=document.querySelector('.ids');if(e&&R){const o=e.getBoundingClientRect().top-(R===document.scrollingElement?0:R.getBoundingClientRect().top);if(o<0)R.scrollBy(0,o)}}(document.querySelector('.idd .idt')||(smal?$('idb'):document.querySelector('.idl [aria-current]')))?.focus({preventScroll:true})}
const lukkIdel=()=>{idApen=false;draw()};
const IDELDO={idel:byttDel,idapne:()=>{idApen=!idApen;draw();(idApen?document.querySelector('.idm [aria-current]'):$('idb'))?.focus()}};
document.addEventListener('click',e=>{const a=e.target.closest?.('a[data-del]');if(a)velgDel(a.dataset.del);if(idApen&&e.target.isConnected&&!e.target.closest('.idw'))lukkIdel()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&idApen){e.stopImmediatePropagation();lukkIdel();return $('idb')?.focus()}
  const b=e.target.closest?.('.idl button,.idm button');if(!b||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  e.preventDefault();const L=[...b.parentElement.children],i=L.indexOf(b),n=L[e.key==='Home'?0:e.key==='End'?L.length-1:(i+(e.key==='ArrowDown'?1:L.length-1))%L.length];if(b.closest('.idm'))n.focus();else byttDel(n.dataset.id);
});
document.addEventListener('input',e=>{if(e.target.id==='idq'){const før=idSokt();idSok=e.target.value;if(før||idSokt())idVis()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.id==='idq'&&idSok){e.stopImmediatePropagation();idSok='';draw();$('idq')?.focus()}},true);
addEventListener('hashchange',()=>{idApen=false;idSok=''});
