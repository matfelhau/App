/* Ctrl + Shift + B: vis en feil (Mathias 2.1.2027, t-feil A). Settes inn rett etter feil.js av build.py, så tastene i boksen går hit før alt annet på siden.
   Bildet er bare MAYA sitt eget vindu (feilbilde: i program/src/minide.js og core.js). Det private dekkes på siden før bildet tas, og bildet brukes bare hvis dekket synes i det.
   Det du ser i boksen, er ett lerret, og det er det samme lerretet som sendes. Det går til den private listen Ideas bruker, og bare når den kan kontrolleres (feilsend:). */
// FME={B: bildet, r: rammen i deler av bildet, [x, y, b, h], side, bredde, id, sendt: det som sist ble prøvd sendt, gang: det sendes nå}
let FME=null,fmeTar=false,fmeDrar=null;const FMEGRAA=[142,142,153],FMEF='fmet',FMEMAKS=1800;
/* ---------- Det som dekkes ---------- */
// Feltene dekkes alltid når det står noe i dem, og passordfelt også når de er tomme. Samtaler, sangtekster, svarene i søket og varslene dekkes hele.
const FMEFELT='input:not([type=checkbox],[type=radio],[type=range],[type=button],[type=submit],[type=color]),textarea,[contenteditable=true]',FMEALT='.lyl,.snlt',FMETEKST='#aich,#nyo,#hits,#sokt,#vp,#itk,#tlk,a[href^="#ai/"]';
// Avtaler og vakter skal aldri ut, heller ikke at de finnes. Et dekke som bare ligger over vakten, viser når den er, så hele uka, måneden eller linjen rundt dekkes. Skyggen bak Events og Sessions er bare pynt, og skjules mens bildet tas.
const FMEAVT='.avl,.avb,.avsk,.avfri,.avgl,.avant,.avpr,.avkv,.amfr,.kh-j,.kh-a,.kh-f,.upft,.spl,[data-do=avtbort]',FMEAVALLTID='.kru,.kuxk,.kad,.sjg,.upd,[data-do=avtvelg],[data-do=avtny],#avtned,#avtvis',FMEAVB='.kru,.kuxk,.kad,.amfr,.avkv,.sjg,.evl,.dgn,.upft,.row,#sokt',FMEAVS=/^\s*(?:Work|Day off)(?![\p{L}\p{N}’'])|\bYou work\b|\bshifts?\b|\baround your (?:work|plans)\b|\bYou(?: are|’re) (?:free|busy)\b|\bFree (?:all day|until|from|\d\d:)|\bfree evenings?\b|\bNo free evenings\b/u;
const FMEBOKS='button,a,li,tr,article,section,dialog,.kort,.meny,#tip,#titt,#msg,#slin,#head,#view',FMENOKKEL=/(?=[\w-]*\d)(?=[\w-]*[a-z])[\w-]{16,}|\d{9,}/i;
const fmeRe=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function fmeRegler(){
  const egen=store.penger?.val,penger=new RegExp(`[$€£¥₩₽]|(?<![\\p{L}])(?:kr|nok|sek|dkk|isk|usd|eur|gbp|coins?${typeof egen==='string'&&egen.trim()?'|'+fmeRe(egen.trim()):''})(?![\\p{L}])`,'iu');
  const S=new Set(store.skjulte||[]);for(const n in store.apps)if(catOf(n)===HIDE||skjultSpill(n))S.add(n).add(navnEkte(n)).add(store.apps[n]?.navn||'');for(const n of store.skjulte||[])S.add(navnEkte(n));
  const N=[...S].filter(n=>typeof n==='string'&&n.trim()).sort((a,b)=>b.length-a.length),skjult=N.length?new RegExp(`(?<![\\p{L}\\p{N}])(?:${N.map(fmeRe).join('|')})(?![\\p{L}\\p{N}])`,'iu'):null;
  // Navnene på avtalene, kodene på vaktene og navnene på kalenderne.
  const T=[...new Set([...(AV.E||[]).map(x=>x.t),...(AV.K||[]).map(x=>x.n)])].filter(t=>typeof t==='string'&&t.trim().length>1).map(t=>t.replace(/\s+/g,' ').trim()).sort((a,b)=>b.length-a.length),navn=T.length?new RegExp(`(?<![\\p{L}\\p{N}])(?:${T.map(t=>fmeRe(t).replace(/ /g,'\\s+')).join('|')})(?![\\p{L}\\p{N}])`,'iu'):null,har=!!(demo||AV.K?.length||AV.E?.length);
  const ai=[...new Set((AINAA?.L||[]).flatMap(r=>[r.tit,typeof r.sp==='string'?r.sp:r.sp?.t,r.siste]).filter(t=>typeof t==='string'&&t.trim().length>5).map(t=>t.replace(/\s+/g,' ').trim().toLowerCase()))];
  return{penger,skjult,har,avtale:t=>har&&(FMEAVS.test(t)||!!navn?.test(t)),ai:t=>{t=t.replace(/\s+/g,' ').replace(/…$/,'').trim().toLowerCase();return t.length>5&&ai.some(a=>a.includes(t)||t.includes(a))}};
}
const fmePengeside=()=>['spending','torn','wishlist'].includes(page)||page==='challenges'&&fane==='market',fmeSkjultside=()=>page==='spill'&&!sideNavn&&bvalg==='skjult';
// Alle feltene som skal dekkes, i hele punkter på skjermen. Hellere for mye enn for lite.
function fmeFelt(){
  const{penger,skjult,ai,avtale,har}=fmeRegler(),UT=new Map,W=innerWidth,H=innerHeight,dlg=[...document.querySelectorAll('dialog[open]')].at(-1),bak=dlg?.matches(':modal')?dlg.getBoundingClientRect():null,RAMME=new Map,PB=new Map,AIDOS=new Set([AISDO,AYDO,ACDO,RSDO,SKSDO,APRDO,PJSDO,IDEDO,FRDO,BEDO].flatMap(Object.keys));
  // Det et element får vise: det som er igjen når alle som klipper rundt det, har klippet.
  const ramme=e=>{if(!e||e===document.documentElement||e===document.body)return[0,0,W,H];let r=RAMME.get(e);if(!r){r=ramme(e.parentElement);const s=getComputedStyle(e);if(s.overflowX!=='visible'||s.overflowY!=='visible'){const q=e.getBoundingClientRect();r=[Math.max(r[0],q.left),Math.max(r[1],q.top),Math.min(r[2],q.right),Math.min(r[3],q.bottom)]}RAMME.set(e,r)}return r};
  const biter=([a,b,c,d])=>{if(!bak||c<=bak.left||a>=bak.right||d<=bak.top||b>=bak.bottom)return[[a,b,c,d]];return[[a,b,c,bak.top],[a,bak.bottom,c,d],[a,Math.max(b,bak.top),bak.left,Math.min(d,bak.bottom)],[bak.right,Math.max(b,bak.top),c,Math.min(d,bak.bottom)]]};
  const legg=(r,e)=>{const k=e.style?.position==='fixed'?[0,0,W,H]:ramme(e),q=[Math.max(k[0],r.left-2),Math.max(k[1],r.top-1),Math.min(k[2],r.right+2),Math.min(k[3],r.bottom+1)];for(const b of bak&&!dlg.contains(e)?biter(q):[q]){const[x,y,x2,y2]=[Math.floor(b[0]),Math.floor(b[1]),Math.ceil(b[2]),Math.ceil(b[3])];if(x2-x>1&&y2-y>1)UT.set([x,y,x2-x,y2-y].join(),[x,y,x2-x,y2-y])}};
  const hele=e=>legg(e.getBoundingClientRect(),e),synes=e=>e.checkVisibility({visibilityProperty:true});
  // Er det et beløp i boksen rundt, eller et bilde av mynter, dekkes alle tallene i den.
  const iPenger=e=>{for(let b=e.closest(FMEBOKS);b;b=b.parentElement?.closest(FMEBOKS)){let p=PB.get(b);if(p===undefined)PB.set(b,p=b.id!=='view'&&(penger.test(b.textContent)||!!b.querySelector('use[href="#coins"]')));if(p)return true;if(b.matches('section,dialog,.meny'))break}return penger.test(e.parentElement?.textContent.slice(0,200)||'')};
  const rad=e=>{const r=e.closest('button,a,li,tr,[data-do],[data-msp]'),h=r?.getBoundingClientRect().height;return r&&h<260?r:e},pengeside=fmePengeside(),skjultside=fmeSkjultside();
  const prov=(t,e,f)=>{
    if(!t.trim()||e.closest('script,style,noscript,#fmed')||!synes(e))return;const inne=e.closest('#view');
    if(skjult?.test(t)||avtale(t))return hele(rad(e));
    if(e.closest(FMETEKST)||AIDOS.has(e.closest('[data-do]')?.dataset.do)||page==='ai'&&e.closest('#view,#head,#tip,#titt,#smeny,dialog')&&!e.closest('#view .ss,#head h1,#head nav')||skjultside&&inne||FMENOKKEL.test(t)||ai(t)||/\d/.test(t)&&(pengeside&&e.closest('#view,#head,#tip,#titt,#smeny,dialog')||iPenger(e)))f();
  };
  for(const e of document.querySelectorAll(FMEFELT))if(synes(e)&&(e.type==='password'||(e.value??e.textContent).trim()))hele(e);
  for(const e of document.querySelectorAll(FMEALT))if(synes(e))hele(e);
  // Har du en kalender, dekkes dagene også når de er tomme. Ellers ville en åpen dag sagt at du har fri.
  for(const e of document.querySelectorAll(har?FMEAVT+','+FMEAVALLTID:FMEAVT))if(synes(e))hele(e.closest('.upd')?.parentElement||e.closest(FMEAVB)||e);
  for(const e of document.querySelectorAll('select'))prov(e.selectedOptions[0]?.text||'',e,()=>hele(e));
  for(const e of document.querySelectorAll('[data-fra],[data-til],[data-l],[data-hint],[data-slipp]'))prov([e.dataset.fra,e.dataset.til,e.dataset.l,e.dataset.hint,e.dataset.slipp].filter(Boolean).join(' '),e,()=>hele(e));
  // Bilder i samtalene og på listen over skjulte spill, bilder som er merket med navnet på et skjult spill, og tall tegnet på et lerret der det er beløp.
  for(const e of document.querySelectorAll('img,canvas,video,[data-pic]'))if(synes(e)&&(e.closest('#aich,#nyo,#hits,#vp')||page==='ai'&&e.closest('#view')||skjultside&&e.closest('#view')||skjult?.test([e.getAttribute('alt'),e.getAttribute('aria-label'),e.title].join(' '))||e.tagName==='CANVAS'&&e.closest('#view')&&(pengeside||iPenger(e))))hele(e);
  if(skjult)for(const e of document.querySelectorAll('[aria-label],[title],[alt]'))if(synes(e)&&skjult.test([e.getAttribute('alt'),e.getAttribute('aria-label'),e.getAttribute('title')].join(' ')))hele(rad(e));
  const T=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),o=document.createRange();for(let n;n=T.nextNode();)prov(n.data,n.parentElement,()=>{o.selectNodeContents(n);for(const r of o.getClientRects())legg(r,n.parentElement)});
  return[...UT.values()];
}
/* ---------- Bildet ---------- */
const fmeRute=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
// Dekket må synes i bildet, og ingenting på siden kan ha flyttet seg mens det ble tatt. Ellers tas det på nytt, og går det ikke, blir det ikke noe bilde.
function fmeSjekk(i,F){
  const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),k=Math.min(1,FMEMAKS/i.naturalWidth);c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);g.drawImage(i,0,0,c.width,c.height);
  const s=c.width/innerWidth,D=g.getImageData(0,0,c.width,c.height).data;if(Math.abs(c.height/c.width-innerHeight/innerWidth)>.02)return null;
  for(const[x,y,b,h]of F)for(const[p,q]of[[.5,.5],[.25,.5],[.75,.5]]){const j=(Math.min(c.height-1,Math.floor((y+h*q)*s))*c.width+Math.min(c.width-1,Math.floor((x+b*p)*s)))*4;if(FMEGRAA.some((v,a)=>Math.abs(D[j+a]-v)>14))return null}
  return c;
}
async function fmeTa(){
  const A=document.getAnimations().filter(a=>a.playState==='running');for(const a of A)a.pause();const l=document.createElement('div');l.id='fmed';l.popover='manual';l.setAttribute('aria-hidden','true');document.body.append(l);document.body.classList.add('fmeav');
  try{
    for(let n=0;n<4;n++){
      const F=fmeFelt();l.innerHTML=F.map(([x,y,b,h])=>`<i style="left:${x}px;top:${y}px;width:${b}px;height:${h}px"></i>`).join('');if(l.matches(':popover-open'))l.hidePopover();l.showPopover();await fmeRute();
      const u=await desk.fs.readFile('feilbilde:');if(typeof u!=='string'||!u.startsWith('data:image/png;base64,'))return null;if(JSON.stringify(fmeFelt())!==JSON.stringify(F))continue;
      const i=new Image;i.src=u;await i.decode();const c=fmeSjekk(i,F);if(c)return c;
    }
    return null;
  }finally{l.remove();document.body.classList.remove('fmeav');for(const a of A)try{a.play()}catch{}}
}
async function fmeStart(){
  if(FME||fmeTar)return;if(!own||demo)return say('Works in the app on your PC.');if(!loaded)return;fmeTar=true;let B=null;const e=document.createElement('textarea');
  e.innerHTML=String(faNavn({h:faHer(),f:faSubNaa()})[0]);const side=e.value.replace(/<[^>]*>/g,''),bredde=innerWidth;tip.hidden=true;tittBort();
  try{B=await fmeTa()}catch(x){console.warn(x)}finally{fmeTar=false}
  if(!B)return say('Couldn’t take a picture of MAYA. Try again, and restart MAYA if it still doesn’t work.');fmeVis({B,r:null,side,bredde,id:'',sendt:'',gang:false,under:$('dlg').open});
}
/* ---------- Boksen ---------- */
function fmeVis(x){
  FME=x;const d=document.createElement('dialog');d.id='fme';d.setAttribute('aria-labelledby','fmeh');
  d.innerHTML=`<form class="f" id="fmes"><h2 id="fmeh">Something looks wrong</h2><canvas id="fmec" width="${x.B.width}" height="${x.B.height}" tabindex="0" role="img" aria-label="Picture of MAYA" aria-describedby="fmen" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Delete"></canvas><p class="m" id="fmen">Drag around what is wrong</p><div class="fmei"><input class="in" id="${FMEF}" maxlength="2000" autocomplete="off" aria-label="What is wrong?" autofocus>${taKnapp(FMEF).replace('data-do="tale"','type="button" data-do="fmemik"')}</div><p class="er" id="fmee" role="alert"></p><div class="end"><button type="button" class="bt" data-do="fmelukk">Cancel</button><button class="bt bk" id="fmeg">Send</button></div><button type="button" class="lx" data-do="fmelukk" aria-label="Close">✕</button></form>`;
  document.body.append(d);d.addEventListener('close',()=>{if(TA?.f===FMEF)taAvbryt();d.remove();FME=fmeDrar=null});d.addEventListener('cancel',e=>{e.preventDefault();fmeLukk()});d.showModal();fmeTegn();
  d.querySelector('form').addEventListener('submit',e=>{e.preventDefault();fmeSend()});const c=$('fmec'),p=e=>{const r=c.getBoundingClientRect();return[Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))]};
  c.addEventListener('pointerdown',e=>{if(e.button||FME.gang)return;try{c.setPointerCapture(e.pointerId)}catch{}fmeDrar=p(e);FME.r=null});
  c.addEventListener('pointermove',e=>{if(!fmeDrar)return;const[a,b]=fmeDrar,[x,y]=p(e);FME.r=[Math.min(a,x),Math.min(b,y),Math.abs(x-a),Math.abs(y-b)];fmeTegn()});
  // Et trykk uten å dra tar rammen bort.
  for(const t of['pointerup','pointercancel'])c.addEventListener(t,()=>{if(!fmeDrar)return;fmeDrar=null;if(!FME.r||FME.r[2]<.01||FME.r[3]<.01)FME.r=null;fmeTegn()});
}
// Lerretet er bildet og rammen. Det er dette som sendes.
function fmeTegn(){
  const c=$('fmec'),g=c.getContext('2d'),W=c.width,H=c.height;g.drawImage(FME.B,0,0);if(!FME.r)return;const[x,y,b,h]=[FME.r[0]*W,FME.r[1]*H,FME.r[2]*W,FME.r[3]*H];
  g.fillStyle='#14141a38';g.beginPath();g.rect(0,0,W,H);g.rect(x,y,b,h);g.fill('evenodd');g.strokeStyle='#f0a500';g.lineWidth=Math.max(3,W/c.clientWidth*3)||3;g.strokeRect(x,y,b,h);
}
const fmeSi=t=>{const e=$('fmee');if(e)e.textContent=t};
function fmeLukk(){if(FME?.gang)return;$('fme')?.close()}
// Piltastene flytter rammen, med Shift endrer de størrelsen, og Delete tar den bort. Den første pilen setter den midt i bildet.
function fmePil(e){
  if(FME.gang)return;if(e.key==='Delete'||e.key==='Backspace')FME.r=null;else if(!FME.r)FME.r=[.3,.35,.4,.3];
  else{const dx={ArrowLeft:-.02,ArrowRight:.02}[e.key]||0,dy={ArrowUp:-.02,ArrowDown:.02}[e.key]||0,r=FME.r,k=(v,a,b)=>Math.max(a,Math.min(b,v));if(e.shiftKey){r[2]=k(r[2]+dx,.03,1-r[0]);r[3]=k(r[3]+dy,.03,1-r[1])}else{r[0]=k(r[0]+dx,0,1-r[2]);r[1]=k(r[1]+dy,0,1-r[3])}}
  e.preventDefault();fmeTegn();
}
const FMEFEIL={uten:'Nothing was sent. Connect your private list under AI, Ideas first.',aapent:'Nothing was sent. Your list on GitHub is open to everyone. Make it private first.',ukjent:'Nothing was sent. MAYA couldn’t check that your list is private. Try again in a moment.',git:'Nothing was sent. Git wasn’t found on this PC.',nett:'Nothing was sent. Couldn’t reach GitHub. Check that you are online.',inn:'Nothing was sent. GitHub needs you to sign in again.',spill:'Nothing was sent. Close the game first.'};
async function fmeSend(){
  const x=FME;if(!x||x.gang)return;if(TA?.f===FMEF)return fmeSi('MAYA is still listening. Press the microphone to stop first.');const t=$(FMEF).value.trim(),bilde=$('fmec').toDataURL('image/png'),nå=t+'\n'+(x.r||[]).join();
  // Det samme som sist får samme id, så det aldri kommer to ganger. Er noe endret, er det en ny melding.
  if(x.sendt!==nå||!x.id){x.id='r'+Date.now().toString(36)+Math.random().toString(36).slice(2,8).padEnd(6,'0');x.sendt=nå}
  const laas=v=>{x.gang=v;for(const e of[$('fmeg'),$(FMEF),...document.querySelectorAll('#fme [data-do]')])if(e)e.disabled=v;const g=$('fmeg');if(g)g.innerHTML=v?`${aySpinn}Sending…`:'Send'};
  laas(true);fmeSi('');let s='feil';try{s=await desk.fs.writeFile('feilsend:',JSON.stringify({id:x.id,t,side:x.side,bredde:x.bredde,utgave:own.version,bilde}))}catch(e){console.warn(e)}
  if(FME!==x)return;laas(false);if(s==='ok'){$('fme').close();return say('Sent to your private list.')}fmeSi(FMEFEIL[s]||'Couldn’t send it. Your text and the picture are still here, so you can try again.');$('fmeg').focus();
}
/* ---------- Tastene ---------- */
// Bare når vinduet til MAYA har tastene. Aldri en global tast. Mens boksen er åpen, når ingen av de andre tastene på siden fram.
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();if(e.ctrlKey&&e.shiftKey&&!e.altKey&&!e.metaKey&&k==='b'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)fmeStart();return}
  if(!FME||$('dlg').open&&!FME.under)return;e.stopImmediatePropagation();const hor=TA?.f===FMEF&&TA.st==='hor';
  if(e.key==='Escape'){e.preventDefault();return hor?taAvbryt():fmeLukk()}if(e.ctrlKey&&!e.altKey&&!e.shiftKey&&k==='m'){e.preventDefault();if(!e.repeat)FMEDO.fmemik();return}
  if(e.target.id===FMEF&&e.key==='Enter'&&(hor||e.repeat)){e.preventDefault();if(hor)taFerdig();return}if(e.target.id==='fmec'&&/^(Arrow|Delete$|Backspace$)/.test(e.key))fmePil(e);
},true);
const FMEDO={fmelukk:fmeLukk,fmemik:async()=>{if(FME?.under){await taStatus();if(taSt.st!=='klar')return fmeSi('Speech isn’t downloaded yet. You can get it in Settings.')}fmeSi('');taKnappen(FMEF)}};
