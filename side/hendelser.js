/* ---------- Hendelser ---------- */
const openAll=g=>store.links.filter(l=>l.g===g).forEach((l,i)=>setTimeout(launch,i*500,l));
function drop(list,id,what){const i=store[list].findIndex(x=>x.id===id);if(i<0)return;const x=store[list].splice(i,1)[0];undone=()=>store[list].splice(i,0,x);save();draw();say(`Deleted ${what}.`,true)}
const DO={
  update:()=>own?.apply(),news:()=>box(`New in ${esc(own.version)}`,`<ul class="ls">${own.news.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`),
  check:async()=>{say('Checking for a new version …');try{const v=await own.check();if(v)fresher(v);say(v?`${v} is ready.`:'You have the latest version.')}catch(e){say('Couldn’t check for a new version: '+grunn(e))}},
  theme:id=>{store.theme=id;look();if(loaded)save();if(own)desk.fs.writeFile('tema:',id).catch(e=>say('Couldn’t change the appearance: '+grunn(e)));draw()},
  types:typene,
  export:async()=>{try{if(!await save())return say('Couldn’t save the copy. The file is locked or the disk is full.');await desk.fs.copyFile(FILE,'nedlastinger:');say('The copy is in Downloads.')}catch(e){say('Couldn’t save the copy: '+grunn(e))}},
  wipe:()=>{$('dlg').innerHTML='<div class="f"><h2>Delete everything tracked?</h2><p class="m">All game time, PC time, sessions and Challenges will be gone, including the backups the app has made. This can’t be undone. Files from the old versions in Claude are left alone.</p><div class="end"><button class="bt" data-do="close">Cancel</button><button class="bt red" data-do="wipeyes">Delete all</button></div></div>';$('dlg').showModal()},
  wipeyes:async()=>{$('dlg').close();const før=store;store={...store,days:{},sess:[],apps:{},market:[],league:null,serier:{},imported:true,fra:Date.now()};cur=null;last=0;if(!await save()){store=før;draw();return say('Nothing was deleted. The file is locked or the disk is full, so try again in a moment.')}try{await desk.fs.writeFile('slett-kopier:','');say('Everything tracked has been deleted.')}catch(e){say('The backups weren’t deleted: '+grunn(e))}draw()},
  logg:()=>{$('dlg').innerHTML=`<div class="f"><h2>Error log</h2><p class="m">Stored only here. Copy the text if you want to send it to whoever makes the app.</p><textarea class="in lg" readonly>${esc(LOGG.join('\n'))}</textarea><div class="end"><button class="bt" data-do="close">Close</button><button class="bt bk" data-do="logkopi">Copy</button></div></div>`;$('dlg').showModal()},
  logkopi:()=>{const t=document.querySelector('.lg');t.select();const g=document.execCommand('copy');$('dlg').close();say(g?'Error log copied.':'Couldn’t copy the error log.')},
  all:()=>{all=!all;draw()},allekort:()=>{alleKort=!alleKort;draw()},kort:id=>{valgt=id;draw();$('main').scrollTo({top:0,behavior:'smooth'})},
  // Bildet legges på utklippstavlen, så det kan limes rett inn i en samtale.
  kortkopi:async()=>{const y=valgtSerie(),K=serieKort(y).filter(x=>rang(x.m)!==TOM),x=K.find(x=>x.n===valgt)||K[0];if(!x)return;try{await navigator.clipboard.write([new ClipboardItem({'image/png':new Promise((ja,nei)=>KORT.get('S'+kv0(y)+x.n).e.toBlob(b=>b?ja(b):nei(new Error('toBlob')),'image/png'))})]);say('The card is copied. Paste it anywhere.')}catch(e){say('Couldn’t copy the card: '+grunn(e))}},
  kortbilde:async()=>{const y=valgtSerie(),K=serieKort(y).filter(x=>rang(x.m)!==TOM),x=K.find(x=>x.n===valgt)||K[0];if(!x)return;try{await desk.fs.writeFile('bilde:'+(y==='alle'?x.n:x.n+' '+y).replace(/[\\/:*?"<>|\x00-\x1f]/g,'').trim().slice(0,80),KORT.get('S'+kv0(y)+x.n).e.toDataURL('image/png'));say('The card is in Downloads.')}catch(e){say('Couldn’t save the card: '+grunn(e))}},
  more:()=>{shown+=30;draw()},
  dag:id=>{apen=apen===id?'':id;draw()},mnd:id=>{mnd=mnd===id?'':id;shown=30;draw()},mside:id=>{mside=Math.max(0,mside+ +id);draw()},
  pcmore:()=>box('Your PC now',`${info?`<p class="m s">${esc(info.cpu)}. ${esc(info.gpu)}. On for ${info.up<48?fl(info.up,'hour'):fl(Math.round(info.up/24),'day')}.</p>`:''}<h3>Using the most memory</h3>${perf.top.map(([n,m])=>line(n,m>=1024?nf(m/1024,1)+' GB':m+' MB',m/(perf.top[0][1]||1)*100)).join('')}<h3>Storage</h3>${(info?.disks||[]).map(([n,f,s])=>line(n+(f/s<.1?' is almost full':''),nf(f)+' GB free',(1-f/s)*100)).join('')||empty('Reading the disks …')}`),
  ais:()=>box('AI sessions',`<p class="m s">Read from Claude Code and Codex on this PC. It uses no AI and costs nothing.</p><ul class="ls">${ais.slice(0,30).map(a=>`<li><b class="el">${esc(a.w||'No folder')}</b><span class="m">${a.a==='c'?'Claude Code':'Codex'}</span><span>${Date.now()-a.t<12e4?'Working now':since(a.t)}</span></li>`).join('')}</ul>`),
  how:()=>box('How time is tracked',`<p class="m">Every five seconds the app sees which window you are using. If you are away for a while, counting stops, except in games and video. YouTube, Twitch, ChatGPT and a few others are recognised by the window title, but titles are never saved. Across Norway adds up how far the pointer moves, never where, and is paused in games. ${own?'If you close the window, tracking continues from the icon next to the clock.':'The app has to be open or minimised to count.'} It doesn’t read the games’ memory or change any game files. Icons come from the program files, the way File Explorer does it. Everything tracked stays on this PC. The only thing the app uses the internet for is asking GitHub if there is a new version.</p>`),
  addnight:()=>{store.links.push(...kveld().filter(n=>!harLenke(n)).map(n=>tilLenke(n,'Game night')));save();draw()},addlink:n=>{store.links.push(tilLenke(n));save();draw()},
  dellink:id=>drop('links',id,'the shortcut'),
  open:id=>launch(store.links.find(l=>l.id===id)),group:openAll,newlink:id=>linkForm(id||''),close:()=>$('dlg').close(),
  dir:async()=>{try{await desk.fs.mkdir(DIR,{recursive:true});await desk.shell.openPath(DIR)}catch(e){say('Couldn’t open the folder: '+grunn(e))}}};
Object.assign(DO,MDO,SDO,BDO);
// Er filen låst når appen starter, ville endringer blitt borte når den blir ledig. Da sier vi fra i stedet.
const FORTIDLIG=['newlink','addlink','addnight','dellink','theme','wipe','wipeyes','mkjop','mselg','bvis','bskjul','bbildevekk'],venterPåFil=()=>own&&!loaded&&(say('Waiting for the file with your numbers. Try again in a moment.'),true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b&&!(FORTIDLIG.includes(b.dataset.do)&&venterPåFil()))DO[b.dataset.do](b.dataset.id)});
document.addEventListener('change',e=>{const t=e.target;if((t.dataset.app!==undefined||t.id==='away')&&venterPåFil())return draw();if(t.id==='login')own.login(t.checked).then(v=>t.checked=auto=v).catch(x=>say('Couldn’t change startup: '+grunn(x)));if(t.dataset.app!==undefined){Object.assign(store.apps[t.dataset.app],{c:t.value,u:1});save();if(!$('dlg').open)draw();else if(document.querySelector('.tre'))typeByttet(t.dataset.app)}
  if(t.id==='per'||t.id==='grain'||t.id==='game'){if(t.id==='per'){per=+t.value;try{localStorage.setItem('altmulig-periode',per)}catch{}}else if(t.id==='grain')grain=t.value;else{game=t.value;shown=30}draw()}
  if(t.id==='bsort'||t.id==='bvalg'){bibHusk(t.id,t.value);draw()}if(t.dataset.butikk)butikkAv(t.dataset.butikk,!t.checked);
  if(t.id==='away'){store.away=+t.value;save()}if(t.id==='measure')toggle()});
$('undo').onclick=()=>{undone?.();undone=null;save();say('');draw()};
const toggle=async()=>{if(child)return halt();if(loaded){store.off=false;save()}return run()};
$('tb').onclick=async()=>{if(desk?.fs)return toggle();
  try{const r=await desk.install[inst==='installed'?'open':'request']();if(r==='installed')inst=r;if(r==='failed')say('The installation didn’t work. Try again.')}catch(e){say('That didn’t work: '+grunn(e))}status()};
const route=()=>{const h=location.hash.slice(1),p=has(GAMLE,h)?GAMLE[h]:h;page=has(V,p)?p:'oversikt';draw();scrollTo(0,0);$('main').scrollTo(0,0)};addEventListener('hashchange',route);
const tip=$('tip'),show=(t,x,y)=>{tip.replaceChildren(...t.dataset.tip.split('\n').map(r=>{const d=document.createElement('div');d.append(...r.split('\t').map(x=>{const e=document.createElement('span');e.textContent=x;return e}));return d}));tip.hidden=false;const w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,x-w/2))+'px';tip.style.top=(y-h-14<8?y+18:y-h-14)+'px'};
document.fonts.load('600 20px Geist').then(()=>{skrift=true;if(page==='samlekort')soft()});
let mx=0,my=0;const atMouse=()=>{const t=document.elementFromPoint(mx,my)?.closest('[data-tip]');t?show(t,mx,my):tip.hidden=true};
document.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;atMouse();const b=page==='samlekort'&&document.querySelector('.big .kort')?.getBoundingClientRect(),i=b&&e.target.closest?.('.big'),S=$('view').style;S.setProperty('--ry',i?((mx-b.x)/b.width-.5)*26+'deg':'-13deg');S.setProperty('--rx',i?(.5-(my-b.y)/b.height)*20+'deg':'5deg')});document.documentElement.addEventListener('pointerleave',()=>tip.hidden=true);
document.addEventListener('focusin',e=>{const t=e.target.closest('[data-tip]');if(t){const r=t.getBoundingClientRect();show(t,r.x+r.width/2,r.y)}else tip.hidden=true});
document.addEventListener('scroll',()=>tip.hidden=true,true);document.addEventListener('visibilitychange',()=>{if(document.hidden){if(dirty)save()}else soft()});
let W=innerWidth;addEventListener('resize',()=>{if(W!==innerWidth){W=innerWidth;soft()}});
route();
