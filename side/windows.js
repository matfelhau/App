/* Det som skjer utenfor vinduet: pause, listen på oppgavelinjen, gjem vinduet, kopier og programmer som åpnes med spillet. Settes inn foran start.js av build.py. */
// Kallene går gjennom desk.fs.writeFile med egne navn, for preload.js er låst til installasjonen.
const skall=(n,v='')=>own?desk.fs.writeFile(n+':',String(v)).catch(e=>console.warn(e)):Promise.resolve();
/* Pause til neste spill */
let pauset=false;try{pauset=localStorage.getItem('altmulig-pause')==='1'}catch{}
const pauseSkall=()=>skall('pause',store.off||!loaded?'':pauset?'1':'0');
function settPause(p,stille){if(p===pauset)return;pauset=p;try{localStorage.setItem('altmulig-pause',p?'1':'0')}catch{}if(p)cur=null;pauseSkall();if(!stille){draw();say(p?'Paused. Tracking starts again when you start a game.':'Tracking is on again.')}}
/* Listen når du høyreklikker på MAYA på oppgavelinjen */
let linjeSendt=null;
function linje(){
  if(!own||!loaded||!bibKlar)return;const L=synlige().filter(x=>x.s==='ok'&&x.sist).sort(BIBSORT.sist).slice(0,8).map(x=>({id:x.id,n:x.n,p:spillSti(x)})),t=JSON.stringify(L);if(t!==linjeSendt){linjeSendt=t;skall('spilliste',t)}
}
// Et trykk i den listen kommer hit, også når MAYA ble startet av trykket. Bare spill som står i Library, kan startes.
const fraLinje=id=>{const x=synlige().find(x=>x.id===id);if(x?.v&&x.s==='ok')startSpill(x);else{desk.window.show();say(bibKlar?'That game isn’t in your library any more.':'Turn on tracking first, so MAYA can find your games.')}};
let startLest=false;const hentStart=async()=>{if(!own||startLest)return;startLest=true;const id=await desk.fs.readFile('startspill:','utf8').catch(()=>'');if(id)fraLinje(id)};
globalThis.MAYAKALL=(n,v)=>{if(!own||!loaded)return;if(n==='spill')fraLinje(v);else if(n==='pause')settPause(!pauset,document.hidden)};
/* Et spill startes eller avsluttes */
let sistStartet=null,spillerSendt='';
const startetHer=x=>{sistStartet={id:x.id,t:Date.now()};medStart(x.m||x.n)};
function spillVakt(){
  if(!own)return;const G=playing(),s=G?'1':'';if(s!==spillerSendt){spillerSendt=s;skall('spiller',s);if(!s)linje()}
  if(G&&sistStartet&&Date.now()-sistStartet.t<9e5&&finnSpill(sistStartet.id)?.m===G.n){sistStartet=null;if(store.gjem!==false)skall('gjem')}
}
// Programmene i en gruppe åpnes sammen med spillene du har valgt. store.medspill={gruppe: [navn uten tegn]}
const MED=new Map,medFor=g=>Array.isArray(store.medspill?.[g])?store.medspill[g]:[];
function medStart(n){
  const x=medNavn(n),N=navnene(x);if(demo||Date.now()-(MED.get(x.id)||0)<9e5)return;MED.set(x.id,Date.now());
  store.links.filter(l=>!/^spill:/.test(l.u)&&medFor(l.g).some(m=>N.includes(m))&&!erApen(l)).forEach((l,i)=>setTimeout(launch,i*500,l));
}
const medRad=g=>{const M=medFor(g).map(m=>medNavn(m)).filter(x=>x.m||x.k.length);return`<div class="mdr2">${ic('gamepad-2')}<span>Open when I start</span><div>${M.map(x=>`<button class="bt" data-do="medbort" data-id="${esc(g+'\n'+x.id)}" data-tip="Remove" aria-label="Don’t open with ${esc(x.n)}">${spillIko(x)}${esc(x.n)}</button>`).join('')}<button class="bt" data-do="medny" data-id="${esc(g)}" aria-label="Choose a game">${ic('plus')}${M.length?'':'Choose a game'}</button></div></div>`};
function medSkjema(g){
  const L=synlige().filter(x=>x.s==='ok'&&!medFor(g).some(m=>navnene(x).includes(m))).sort(BIBSORT.sist);
  $('dlg').innerHTML=`<form id="mef"><h2>Open ${esc(vis(g))} when I start</h2>${L.length?`<div class="mgl" tabindex="0">${L.map(x=>`<label><input type="checkbox" value="${esc(x.id)}">${spillIko(x)}<span><b class="el">${esc(x.n)}</b><span class="m">${spillTimer(x)}</span></span></label>`).join('')}</div>`:empty('Every game is chosen already.')}<div class="end"><button type="button" class="bt" data-do="close">Cancel</button>${L.length?'<button class="bt bk">Save</button>':''}</div></form>`;
  $('mef').onsubmit=e=>{e.preventDefault();const N=[...$('mef').querySelectorAll(':checked')].map(e=>finnSpill(e.value)).filter(Boolean).map(fastNavn);$('dlg').close();if(!N.length)return;store.medspill={...store.medspill,[g]:[...new Set([...medFor(g),...N])]};save();draw()};$('dlg').showModal();
}
/* Kopi hver dag på en annen disk. store.diskkopi='D:', store.diskkopiT=tiden den sist gikk bra */
let diskFeil='',diskProvd=0;
let hjemDisk='C:';const her=()=>hjemDisk,hentDisk=()=>desk.fs.readFile('hjemdisk:','utf8').then(v=>{if(/^[A-Z]:$/.test(v))hjemDisk=v}).catch(()=>{}); // disken MAYA selv ligger på
async function diskKopi(nå){
  if(!own||!loaded||!store.diskkopi||!nå&&(playing()||key(store.diskkopiT||0)===key(Date.now())||Date.now()-diskProvd<36e5))return;diskProvd=Date.now();
  try{if(!await save())throw Error('EIO');await desk.fs.writeFile('diskkopi:',store.diskkopi);store.diskkopiT=Date.now();diskFeil='';save()}catch(e){diskFeil=grunn(e)}if(page==='innstillinger')soft();
}
const diskRad=(row,sw)=>{
  if(!own)return'';const K=(info?.disks||[]).filter(d=>/^[A-Z]:$/i.test(d[0])&&d[2]>0),H=her(),A=K.filter(d=>d[0].toUpperCase()!==H),v=store.diskkopi;
  return row('Copy every day to another disk',diskFeil&&v?`Couldn’t copy to ${esc(v)} ${esc(diskFeil)}`:v?store.diskkopiT?`Last copied ${lav(nearT(store.diskkopiT))} at ${klok(store.diskkopiT)}`:'The first copy is on its way':A.length?'Keeps the last seven days, in a folder called MAYA backup':'Needs a second disk',A.length||v?sw('diskkopi',!!v):'','diskkopi')+(v&&K.length?`<div class="row dkv"><div class="dks" role="group" aria-label="Disk">${K.map(d=>{const h=d[0].toUpperCase()===H;return`<button data-do="dkvelg" data-id="${esc(d[0])}" aria-pressed="${d[0]===v}" ${h?'disabled':''}><b>${esc(d[0])}</b><span class="m">${h?'This is where MAYA is':nf(d[1])+' GB free'}</span></button>`}).join('')}</div></div>`:'');
};
/* Gå tilbake til en kopi */
const FOER='/data-kopi-foer.json',spilt=d=>add(Object.values(d.days).flatMap(x=>Object.entries(x?.a||{}).filter(([n])=>d.apps?.[n]?.c==='Spill').map(([,m])=>m).filter(Number.isFinite)));
async function kopiSkjema(){
  const nå=store,L=(await Promise.all([...KOPIER.slice(1),FOER].map(async f=>({f,d:await lesFil(DIR+f)})))).filter(x=>x.d).map(x=>({...x,dag:Object.keys(x.d.days).sort().at(-1)||''})).filter(x=>x.dag),D=L.filter(x=>x.f!==FOER).sort((a,b)=>a.dag.localeCompare(b.dag)),F=L.find(x=>x.f===FOER),A=[...D,...(F?[F]:[])];
  if(!A.length)return say('There are no copies yet. MAYA makes one every day.');let v=D.at(-2)||A.at(-1);
  const navn=x=>x===F?'before you went back':fmt(from(x.dag),{weekday:'long',day:'numeric',month:'long'}),tegn=()=>{const t=x=>nf(Math.floor(spilt(x)/60))+' h',s=x=>nf((x.sess||[]).length);
    $('dlg').innerHTML=`<div class="f"><h2>Go back to a copy</h2><div class="kpd" role="group" aria-label="Copy">${A.map((x,i)=>`<button data-kopi="${i}" aria-pressed="${x===v}">${x===F?'<span class="m">Last</span><b>Undo</b>':`<span class="m">${fmt(from(x.dag),{weekday:'short'})}</span><b>${from(x.dag).getDate()}</b>`}</button>`).join('')}</div><table class="kpt"><thead><tr><th></th><th>Now</th><th>${v===F?'Before you went back':'Back to '+fmt(from(v.dag),{weekday:'long'})}</th></tr></thead><tbody><tr><td>Played</td><td>${t(nå)}</td><td><b>${t(v.d)}</b></td></tr><tr><td>Sessions</td><td>${s(nå)}</td><td><b>${s(v.d)}</b></td></tr></tbody></table><p class="m">Everything goes back to how it was, also cards and Challenges. MAYA keeps a copy of how it is now, so you can change your mind.</p><div class="end"><button class="bt" data-do="close">Cancel</button><button class="bt bk" id="kpg">Go back</button></div></div>`;
    $('dlg').querySelectorAll('[data-kopi]').forEach(b=>b.onclick=()=>{v=A[+b.dataset.kopi];tegn();$('dlg').querySelector(`[data-kopi="${b.dataset.kopi}"]`).focus()});$('kpg').onclick=async()=>{$('dlg').close();if(await gaaTilbake(v))say(`Back to ${navn(v)}.`)}};
  tegn();$('dlg').showModal();
}
async function gaaTilbake(x){
  if(!await save()){say('Nothing was changed. The file is locked or the disk is full.');return false}
  await saving;loaded=false;let ok=true;
  try{if(x.f!==FOER)await desk.fs.copyFile(FILE,DIR+FOER);else{await desk.fs.copyFile(FILE,DIR+'/data-kopi-bytt.json')}
    await desk.fs.writeFile(FILE+'.tmp',JSON.stringify({...x.d,tilbake:Date.now()}),'utf8');await desk.fs.rename(FILE+'.tmp',FILE);if(x.f===FOER)await desk.fs.rename(DIR+'/data-kopi-bytt.json',DIR+FOER)}catch(e){ok=false;say('Couldn’t go back: '+grunn(e))}
  try{await load()}catch(e){loaded=false;say('Couldn’t read the file: '+grunn(e));setTimeout(run,2e3);return false}draw();return ok;
}
/* Åpne et spill i butikken, og avinstaller der. MAYA sletter aldri spillfiler selv. */
const butikkApp=b=>start.find(a=>b==='HoYoPlay'?/^hoyoplay$/i.test(a.n):has(HJEM,b)&&HJEM[b].test(a.n));
function iButikk(x,fjern){
  const e=x.k.find(e=>e===x.v)||x.k[0];if(!e?.b)return;if(demo)return say(`In the app on your PC, ${e.b} would open now.`);const url=u=>desk.childProcess.spawn('rundll32.exe',['url.dll,FileProtocolHandler',u]).on('error',f=>say(`Couldn’t open ${e.b}: ${grunn(f)}`));
  if(e.b==='Steam')return url('steam://nav/games/details/'+e.id);if(e.b==='Xbox'&&fjern&&/^[\w.-]+!/.test(e.id))return url('ms-settings:appsfeatures-app?'+e.id.split('!')[0]);
  const a=butikkApp(e.b);a?launch({n:e.b,u:'app:'+a.id}):say(`Couldn’t find ${e.b} in the Start menu.`);
}
const SLIK={Steam:'In Steam, choose Manage, then Uninstall',Epic:'In Epic, choose Uninstall next to the game',HoYoPlay:'In HoYoPlay, open the game’s settings and choose Uninstall',Xbox:'Windows shows the game with an Uninstall button'};
const kanFjernes=()=>synlige().filter(x=>x.s==='ok'&&x.v?.b);
const fjernRad=(x,k)=>`<div class="fjr">${spillIko(x)}<div><b class="el">${esc(x.n)}</b><span class="m">${spillTimer(x)}</span></div><span class="m">${x.gb?gbTekst(x.gb):''}</span>${k}</div>`;
function fjernListe(){
  const L=kanFjernes().sort((a,b)=>b.gb-a.gb||a.n.localeCompare(b.n,'en')),g=add(L.map(x=>x.gb));
  box('Installed games',`<p class="m">${g>=1?`${nf(g)} GB on your PC. Biggest first. `:''}The button opens the store, and you uninstall the game there. Your hours stay in MAYA.</p>${L.map(x=>fjernRad(x,`<button class="bt" data-do="fjern" data-id="${esc(x.id)}" aria-label="Uninstall ${esc(x.n)} in ${x.v.b}">Uninstall</button>`)).join('')||empty('No installed games found.')}<p class="m" id="fjs" role="status"></p>`);
}
function ryddSkjema(){
  const L=kanFjernes().filter(x=>x.gb>0).sort((a,b)=>a.sist-b.sist||a.min-b.min||b.gb-a.gb);
  $('dlg').innerHTML=`<form id="ryf"><h2>Free up space</h2><p class="m">Least played first. Your hours stay in MAYA.</p>${L.length?`<div class="mgl" tabindex="0">${L.map(x=>`<label><input type="checkbox" value="${esc(x.id)}">${spillIko(x)}<span><b class="el">${esc(x.n)}</b><span class="m">${sistTekst(x)}, ${x.v.b}</span></span><span class="gb">${gbTekst(x.gb)}</span></label>`).join('')}</div>`:empty('No games with a known size.')}<div class="end"><b id="rys" class="rys">Nothing selected</b><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk" id="ryk" disabled>Uninstall</button></div></form>`;
  const V=()=>[...$('ryf').querySelectorAll(':checked')].map(e=>L.find(x=>x.id===e.value));$('ryf').onchange=()=>{const v=V();$('ryk').disabled=!v.length;$('ryk').textContent=v.length?`Uninstall ${fl(v.length,'game')}`:'Uninstall';$('rys').textContent=v.length?`${gbTekst(add(v.map(x=>x.gb)))} selected`:'Nothing selected'};
  $('ryf').onsubmit=e=>{e.preventDefault();const v=V();if(!v.length)return;box(`Uninstall ${fl(v.length,'game')}`,`<p class="m">Take them one at a time. The button opens the store, and you uninstall the game there. Check that your saves are in the cloud first.</p>${v.map(x=>fjernRad(x,`<button class="bt" data-do="fjern" data-id="${esc(x.id)}">Open ${x.v.b==='Xbox'?'Windows settings':x.v.b}</button>`)).join('')}<p class="m" id="fjs" role="status"></p>`)};
  if(!$('dlg').open)$('dlg').showModal();
}
/* Radene i Settings */
let autoNy=true;const hentAuto=()=>desk.fs.readFile('auto:','utf8').then(v=>{autoNy=v!=='0';if(page==='innstillinger')soft()}).catch(()=>{});
const gjemRad=(row,sw)=>own?row('Hide MAYA when a game starts','When you start it from here. You find MAYA again next to the clock',sw('gjem',store.gjem!==false),'gjem'):'';
const autoRad=(row,sw)=>row('Update by itself','Only when no game is running and you aren’t using MAYA',sw('autony',autoNy),'autony');
document.addEventListener('change',e=>{const t=e.target;if(!['gjem','diskkopi','autony'].includes(t.id))return;if(t.id==='autony'){autoNy=t.checked;return skall('auto',autoNy?'1':'0')}if(venterPåFil())return draw();
  if(t.id==='gjem'){store.gjem=t.checked;return save()}const d=(info?.disks||[]).filter(d=>d[0].toUpperCase()!==her()&&d[2]>0).sort((a,b)=>b[1]-a[1])[0];store.diskkopi=t.checked&&d?d[0]:'';store.diskkopiT=0;diskFeil='';save();draw();if(store.diskkopi)diskKopi(true)});
const WDO={hentkopi:kopiSkjema,dkvelg:d=>{if(d===store.diskkopi)return;store.diskkopi=d;store.diskkopiT=0;diskFeil='';save();draw();diskKopi(true)},ibutikk:id=>{const x=finnSpill(id);if(x)iButikk(x)},fjernliste:fjernListe,rydd:ryddSkjema,medny:medSkjema,
  medbort:v=>{const[g,id]=v.split('\n'),x=finnSpill(id),gml=store.medspill;if(!x)return;store.medspill={...gml,[g]:medFor(g).filter(m=>!navnene(x).includes(m))};undone=()=>store.medspill=gml;save();draw();say(`${vis(g)} no longer opens with ${x.n}.`,true)},
  fjern:id=>{const x=finnSpill(id);if(!x)return;iButikk(x,true);const s=$('fjs');if(s)s.textContent=(SLIK[x.v.b]||'')+`. ${x.n} disappears from Installed when it’s gone.`}};
function renskWindows(s){
  if(s.diskkopi!==undefined&&!/^[A-Z]:$/i.test(s.diskkopi))s.diskkopi='';if(s.diskkopiT!==undefined&&!Number.isFinite(s.diskkopiT))s.diskkopiT=0;const m=s.medspill;
  if(m!==undefined)s.medspill=m&&typeof m==='object'&&!Array.isArray(m)?Object.fromEntries(Object.entries(m).filter(([,L])=>Array.isArray(L)).map(([g,L])=>[g,L.filter(n=>typeof n==='string'&&n)])):{};
}
