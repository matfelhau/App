/* Det som skjer utenfor vinduet: pause, listen på oppgavelinjen, gjem vinduet, kopier og programmer som åpnes med spillet. Settes inn foran start.js av build.py. */
// Kallene går gjennom desk.fs.writeFile med egne navn, for preload.js er låst til installasjonen.
const skall=(n,v='')=>own?desk.fs.writeFile(n+':',String(v)).catch(e=>console.warn(e)):Promise.resolve();
/* Pause til neste spill */
// pauseSpill er et spill som alt var åpent da pausen ble satt på. Det avslutter ikke pausen før det er lukket og startet igjen.
let pauset=false,pauseSpill='',pauseExe='',pauseSlutt=null;try{pauset=localStorage.getItem('altmulig-pause')==='1';[pauseSpill,pauseExe]=JSON.parse(localStorage.getItem('altmulig-pausespill')||'["",""]')}catch{}
const pauseSkall=()=>skall('pause',store.off||!loaded?'':pauset?'1':'0');
function settPause(p,stille){
  if(p===pauset)return;const G=p&&(playing()||sistSpill&&Date.now()-sistSpill.t<GAP&&sistSpill);pauset=p;pauseSpill=G?G.n:'';pauseExe=G?String(store.apps[G.n]?.p||'').split('\\').pop().replace(/\.exe$/i,'').toLowerCase():'';
  try{localStorage.setItem('altmulig-pause',p?'1':'0');localStorage.setItem('altmulig-pausespill',JSON.stringify([pauseSpill,pauseExe]))}catch{}if(p){cur=null;pauseSlutt=null}pauseSkall();if(!stille){draw();say(p?'Paused. Tracking starts again when you start a game.':'Tracking is on again.')}}
/* Listen når du høyreklikker på MAYA på oppgavelinjen */
let linjeSendt=null;
function linje(){
  if(!own||!loaded||!bibKlar)return;const L=synlige().filter(x=>x.s==='ok'&&x.sist).sort(BIBSORT.sist).slice(0,8).map(x=>({id:x.id,n:x.n,p:spillSti(x)})),t=JSON.stringify(L);if(t!==linjeSendt){linjeSendt=t;skall('spilliste',t)}
}
// Et trykk i den listen kommer hit, også når MAYA ble startet av trykket. Bare spill som står i Library, kan startes.
const fraLinje=id=>{const x=synlige().find(x=>x.id===id);if(x?.v&&x.s==='ok')startSpill(x);else{desk.window.show();say(bibKlar?'That game isn’t in your library any more.':'Turn on tracking first, so MAYA can find your games.')}};
let startLest=false;const hentStart=async()=>{if(!own||startLest)return;startLest=true;const id=await desk.fs.readFile('startspill:','utf8').catch(()=>'');if(id)fraLinje(id)};
globalThis.MAYAKALL=(n,v)=>{if(!own||!loaded)return;if(n==='spill')fraLinje(v);else if(n==='pause')settPause(!pauset);else if(n==='varsel')varselSvar(v)};globalThis.MAYALITE=v=>{if(own)liteKall(v)};
/* Et spill startes eller avsluttes */
let sistStartet=null,spillerSendt='',sistSpill=null,venterKopi=null;
// Pausen slutter av seg selv når et spill starter. Når spillet er lukket, kan du si at det ikke var deg.
function pauseVakt(m){
  if(pauset){const k=key(Date.now());if(!Object.values(store.days[k]?.a||{}).some(v=>v>=1)){if(!store.pausedag?.includes(k)){store.pausedag=[...(store.pausedag||[]).slice(-400),k];dirty=true}}if(pauseSpill&&pauseExe&&m.k==='f'&&!VINDU.has(pauseExe)){pauseSpill='';try{localStorage.setItem('altmulig-pausespill','["",""]')}catch{}}}
  else if(store.pausedag?.at(-1)===key(Date.now())&&Object.values(store.days[key(Date.now())]?.a||{}).some(v=>v>=1)){store.pausedag=store.pausedag.slice(0,-1);dirty=true}
  if(pauseSlutt&&!pauset&&playing()?.n!==pauseSlutt.n)desk.fs.readFile('synlig:','utf8').then(v=>v==='2'&&pauseBeskjed()).catch(()=>{});
}
// document.hidden er alltid false i dette vinduet (backgroundThrottling er av), så skallet blir spurt om vinduet synes.
function pauseBeskjed(){
  if(pauseSlutt&&!pauset&&playing()?.n!==pauseSlutt.n){const P=pauseSlutt;pauseSlutt=null;sayFast(`Tracking came back on when ${vis(P.n)} started.`,'That wasn’t me',()=>{fjernTid(P.n,P.s);settPause(true,true)})}
}
// Tar bort alt som er målt på et spill siden et tidspunkt.
function fjernTid(n,s){
  for(const x of store.sess.filter(x=>x.n===n&&x.e>s)){
    if(x.s>=s-12e4){trekk(n,x.s,Math.max(x.e,x.s+1),x.m);store.sess.splice(store.sess.indexOf(x),1);continue}
    const m=x.m*aktiv(x,s,x.e)/Math.max(1,aktiv(x,x.s,x.e));trekk(n,s,x.e,m);x.m-=m;x.e=s;if(Array.isArray(x.b))x.b=x.b.filter(b=>b[0]<s).map(([a,b])=>[a,Math.min(b,s)]);
  }cur=null}
const startetHer=x=>{sistStartet={id:x.id,t:Date.now()};medStart(x.m||x.n)};
function spillVakt(){
  if(!own)return;const G=playing(),s=G?'1':'';if(G)sistSpill={n:G.n,t:Date.now()};else if(venterKopi){const v=venterKopi;venterKopi=null;gaaTilbake(v)}if(s!==spillerSendt){spillerSendt=s;skall('spiller',s);if(!s)linje()}
  if(G&&sistStartet&&Date.now()-sistStartet.t<9e5&&finnSpill(sistStartet.id)?.m===G.n){sistStartet=null;if(store.gjem!==false)skall('gjem')}
}
// Programmene i en gruppe åpnes sammen med spillene du har valgt. store.medspill={gruppe: [navn uten tegn]}
const MED=new Map,medFor=g=>Array.isArray(store.medspill?.[g])?store.medspill[g]:[];
function medStart(n){
  const x=medNavn(n),N=navnene(x);if(demo||Date.now()-(MED.get(x.id)||0)<9e5)return;MED.set(x.id,Date.now());
  const A=store.links.filter(l=>!/^spill:/.test(l.u)&&medFor(l.g).some(m=>N.includes(m)));if(A.length)kveldStart(A);A.filter(l=>!erApen(l)).forEach((l,i)=>setTimeout(launch,i*500,l));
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
// Kopiene på en annen disk som MAYA på denne PC-en har laget, slettes med resten hvis du vil.
// Alle disker MAYA har kopiert til, også når kopieringen er slått av eller flyttet siden.
const kopidisker=()=>[...new Set([...(store.kopidisk||[]),...(store.slettdisk||[])])].sort(),ogListe=L=>L.length>1?L.slice(0,-1).join(', ')+' and '+L.at(-1):L[0];
function slettDiskValg(){
  const D=own?kopidisker():[];if(!D.length)return;const navn=`${D.length>1?'disks':'disk'} ${ogListe(D)}`;
  $('dlg').querySelector('.end').insertAdjacentHTML('beforebegin',`<label class="wdk" for="wdk"><span><span id="wdt">Also delete the copies on ${navn}</span><span class="m" id="wdm"></span></span><input type="checkbox" class="sw" role="switch" id="wdk" checked></label>`);
  // Tallet kommer når diskene har svart. Raden og valget står der fra start, så en treg disk aldri blir glemt.
  Promise.all(D.map(d=>desk.fs.readFile('diskkopier:'+d,'utf8').then(Number).catch(()=>null))).then(N=>{if(!$('wdt'))return;const borte=D.filter((d,i)=>N[i]===null),n=add(N.filter(Boolean));if(n)$('wdt').textContent=`Also delete ${n===1?'the copy':`${n} copies`} on ${navn}`;if(borte.length)$('wdm').textContent=`${ogListe(borte)} isn’t connected. MAYA asks again when it is.`});
}
async function slettDisk(D){
  const igjen=[];for(const d of D)try{await desk.fs.writeFile('slett-diskkopier:',d)}catch{igjen.push(d)}
  store.slettdisk=[...(store.slettdisk||[]).filter(d=>!D.includes(d)),...igjen];store.kopidisk=(store.kopidisk||[]).filter(d=>!D.includes(d));store.diskkopiT=0;save();if(!igjen.length)return true;say(`Everything on this PC has been deleted. ${ogListe(igjen)} isn’t connected, so the copies there are left.`);return false;
}
function spørSlettDisk(){const d=store.slettdisk?.find(d=>info?.disks.some(x=>x[0]===d));if(!d||$('dlg').open)return;store.slettdisk=store.slettdisk.filter(x=>x!==d);store.kopidisk=[...new Set([...(store.kopidisk||[]),d])];save();bekreft(`Delete the old copies on ${d}?`,'They are from before you deleted everything.','Delete copies','slettdisk',d)}
async function diskKopi(nå){
  if(own&&loaded)spørSlettDisk();
  if(!own||!loaded||!store.diskkopi||!nå&&(playing()||key(store.diskkopiT||0)===key(Date.now())||Date.now()-diskProvd<36e5))return;diskProvd=Date.now();
  try{if(!await save())throw Error('EIO');if(!store.kopidisk?.includes(store.diskkopi)){store.kopidisk=[...(store.kopidisk||[]),store.diskkopi];if(!await save())throw Error('EIO')}await desk.fs.writeFile('diskkopi:',store.diskkopi);store.diskkopiT=Date.now();diskFeil='';save()}catch(e){diskFeil=grunn(e)}if(page==='innstillinger')soft();
}
const diskRad=(row,sw)=>{
  if(!own)return'';const K=(info?.disks||[]).filter(d=>/^[A-Z]:$/i.test(d[0])&&d[2]>0),H=her(),A=K.filter(d=>d[0].toUpperCase()!==H),v=store.diskkopi;
  return row('Copy every day to another disk',diskFeil&&v?`Couldn’t copy to ${esc(v)} ${esc(diskFeil)}`:v?store.diskkopiT?`Last copied ${lav(nearT(store.diskkopiT))} at ${klok(store.diskkopiT)}`:'The first copy is on its way':A.length?'Keeps the last seven days, in a folder called MAYA backup':'Needs a second disk',A.length||v?sw('diskkopi',!!v):'','diskkopi')+(v&&K.length?`<div class="row dkv"><div class="dks" role="group" aria-label="Disk">${K.map(d=>{const h=d[0].toUpperCase()===H;return`<button data-do="dkvelg" data-id="${esc(d[0])}" aria-pressed="${d[0]===v}" ${h?'disabled':''}><b>${esc(d[0])}</b><span class="m">${h?'This is where MAYA is':nf(d[1])+' GB free'}</span></button>`}).join('')}</div></div>`:'');
};
/* Gå tilbake til en kopi */
// Dette hører til PC-en og ikke til tallene, så det blir stående når en kopi hentes.
const STAAR=['theme','tast','tastspill','tekst','away','off','gjem','diskkopi','diskkopiT','kopidisk','slettdisk','steamnei','butikkerAv','varsel','varsler','vanlige'];
const nyereUtg=v=>{const[a,b]=[v,own.version].map(v=>String(v).split('.').map(Number));for(let i=0;i<3;i++)if(a[i]!==b[i])return a[i]>b[i];return false};
// Navnene på det du har laget selv, som er i a og ikke i b.
const bareI=(a,b)=>{const L=s=>[...(s.links||[]).map(l=>['l'+l.id,vis(l.n)]),...(s.fullfort||[]).map(f=>['f'+f.id,vis(f.n)+' as finished']),...(s.ko||[]).map(n=>['k'+n,n+' in Up next']),...(s.typer||[]).map(t=>['t'+t.n,t.n])],B=new Set(L(b).map(x=>x[0]));return L(a).filter(x=>!B.has(x[0])).map(x=>x[1])};
const navneliste=L=>L.length>3?`${L.slice(0,3).join(', ')} and ${L.length-3} more`:L.length>1?L.slice(0,-1).join(', ')+' and '+L.at(-1):L[0];
// Minutter som bare er i a, og minutter som bare er i b, dag for dag. Et spill som har skiftet navn, er den samme tiden.
const tidUlik=(a,b)=>{let x=0,y=0;const t=(s,k)=>add(Object.values(s.days[k]?.a||{}).filter(Number.isFinite));for(const k of new Set([...Object.keys(a.days),...Object.keys(b.days)])){const d=t(a,k)-t(b,k);d>0?x+=d:y-=d}return[x,y]};
const kanAngre=()=>own&&store.tilbakeT&&Date.now()-store.tilbakeT<864e5;
const FOER='/data-kopi-foer.json',spilt=d=>add(Object.values(d.days).flatMap(x=>Object.entries(x?.a||{}).filter(([n])=>d.apps?.[n]?.c==='Spill').map(([,m])=>m).filter(Number.isFinite)));
async function kopiSkjema(angre){
  const nå=store,L=(await Promise.all([...KOPIER.slice(1),FOER].map(async f=>({f,d:await lesFil(DIR+f)})))).filter(x=>x.d).map(x=>({...x,dag:Object.keys(x.d.days).sort().at(-1)||''})).filter(x=>x.dag),D=L.filter(x=>x.f!==FOER).sort((a,b)=>a.dag.localeCompare(b.dag)),F=kanAngre()&&L.find(x=>x.f===FOER),G=!F&&L.find(x=>x.f===FOER);if(G)D.unshift(G);const A=[...D,...(F?[F]:[])];
  if(!A.length)return say('There are no copies yet. MAYA makes one every day.');let v=angre===true&&F||D.at(-2)||A.at(-1);
  const tegn=()=>{const t=x=>nf(Math.floor(spilt(x)/60))+' h',s=x=>nf((x.sess||[]).length),[tap,inntid]=v===F&&Number.isFinite(nå.tilbakeM)?[tyngde(nå)-nå.tilbakeM,tyngde(v.d)-nå.tilbakeM]:tidUlik(nå,v.d),inn=bareI(v.d,nå),ut=bareI(nå,v.d),ny=v.d.utg&&nyereUtg(v.d.utg);
    $('dlg').innerHTML=`<div class="f"><h2>Go back to a copy</h2><div class="kpd" role="group" aria-label="Copy">${A.map((x,i)=>`<button data-kopi="${i}" aria-pressed="${x===v}">${x===F?'<span class="m">Last</span><b>Undo</b>':`<span class="m">${fmt(from(x.dag),{weekday:'short'})}</span><b>${from(x.dag).getDate()}</b>`}</button>`).join('')}</div><table class="kpt"><thead><tr><th></th><th>Now</th><th>${v===F?'Before you went back':'Back to '+fmt(from(v.dag),{weekday:'long'})}</th></tr></thead><tbody><tr><td>Played</td><td>${t(nå)}</td><td><b>${t(v.d)}</b></td></tr><tr><td>Sessions</td><td>${s(nå)}</td><td><b>${s(v.d)}</b></td></tr></tbody></table><ul class="kpul m">${tap>=1?`<li>You lose ${dur(tap)} ${v===F?'since you went back':`since ${fmt(from(v.dag),{day:'numeric',month:'long'})}`}</li>`:''}${inntid>=1?`<li>${dur(inntid)} comes back</li>`:''}${ut.length?`<li>Goes away: ${esc(navneliste(ut))}</li>`:''}${inn.length?`<li>Comes back: ${esc(navneliste(inn))}</li>`:''}<li>Stays as it is: Steam key, look and settings</li></ul><p class="m">${ny?'Made by a newer MAYA. Update first.':playing()?`MAYA waits until you close ${esc(vis(playing().n))}.`:'You can undo it for 24 hours.'}</p><div class="end"><button class="bt" data-do="close">Cancel</button><button class="bt bk" id="kpg" ${ny?'disabled':''}>${v===F?'Undo':'Go back'}</button></div></div>`;
    $('dlg').querySelectorAll('[data-kopi]').forEach(b=>b.onclick=()=>{v=A[+b.dataset.kopi];tegn();$('dlg').querySelector(`[data-kopi="${b.dataset.kopi}"]`).focus()});$('kpg').onclick=async()=>{$('dlg').close();if(playing()){venterKopi=v;return say(`MAYA goes back when you close ${vis(playing().n)}.`)}await gaaTilbake(v)}};
  tegn();$('dlg').showModal();
}
async function gaaTilbake(x){
  if(!await save()){say('Nothing was changed. The file is locked or the disk is full.');return false}
  await saving;loaded=false;let ok=true;
  // tilbakeM er minuttene som var målt da du gikk tilbake. Det som er kommet til siden, er det Undo tar bort.
  const s={...x.d,tilbake:Date.now(),tilbakeM:x.f===FOER&&store.tilbakeT?undefined:tyngde(x.d),tilbakeT:x.f===FOER&&store.tilbakeT?undefined:Date.now()};for(const k of STAAR)if(store[k]===undefined)delete s[k];else s[k]=store[k];
  try{if(x.f!==FOER)await desk.fs.copyFile(FILE,DIR+FOER);else{await desk.fs.copyFile(FILE,DIR+'/data-kopi-bytt.json')}
    await desk.fs.writeFile(FILE+'.tmp',JSON.stringify(s),'utf8');await desk.fs.rename(FILE+'.tmp',FILE);if(x.f===FOER)await desk.fs.rename(DIR+'/data-kopi-bytt.json',DIR+FOER)}catch(e){ok=false;say('Couldn’t go back: '+grunn(e))}
  try{await load()}catch(e){loaded=false;say('Couldn’t read the file: '+grunn(e));setTimeout(run,2e3);return false}draw();if(ok)say(x.f===FOER?'Everything is back to how it was.':`Back to ${fmt(from(x.dag),{weekday:'long',day:'numeric',month:'long'})}. You can undo it in Settings for 24 hours.`);return ok;
}
/* Åpne et spill i butikken, og avinstaller der. MAYA sletter aldri spillfiler selv. */
const butikkApp=b=>start.find(a=>b==='HoYoPlay'?/^hoyoplay$/i.test(a.n):has(HJEM,b)&&HJEM[b].test(a.n));
function iButikk(x,ut){
  const e=x.k.find(e=>e===x.v)||x.k[0];if(!e?.b)return;if(demo)return say(`In the app on your PC, ${e.b} would open now.`);const url=u=>desk.childProcess.spawn('rundll32.exe',['url.dll,FileProtocolHandler',u]).on('error',f=>say(`Couldn’t open ${e.b}: ${grunn(f)}`));
  if(e.b==='Steam')return url('steam://nav/games/details/'+e.id);if(e.b==='Xbox'&&ut&&/^[\w.-]+!/.test(e.id))return url('ms-settings:appsfeatures-app?'+e.id.split('!')[0]);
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
const WDO={hentkopi:()=>kopiSkjema(),angrekopi:()=>kopiSkjema(true),slettdisk:async d=>{$('dlg').close();if(await slettDisk([d]))say(`The copies on ${d} are deleted.`)},dkvelg:d=>{if(d===store.diskkopi)return;store.diskkopi=d;store.diskkopiT=0;diskFeil='';save();draw();diskKopi(true)},ibutikk:id=>{const x=finnSpill(id);if(x)iButikk(x)},fjernliste:fjernListe,rydd:ryddSkjema,medny:medSkjema,
  medbort:v=>{const[g,id]=v.split('\n'),x=finnSpill(id),gml=store.medspill;if(!x)return;store.medspill={...gml,[g]:medFor(g).filter(m=>!navnene(x).includes(m))};undone=()=>store.medspill=gml;save();draw();say(`${vis(g)} no longer opens with ${x.n}.`,true)},
  fjern:id=>{const x=finnSpill(id);if(!x)return;iButikk(x,true);const s=$('fjs');if(s)s.textContent=(SLIK[x.v.b]||'')+`. ${x.n} disappears from Installed when it’s gone.`}};
function renskWindows(s){
  if(s.diskkopi!==undefined&&!/^[A-Z]:$/i.test(s.diskkopi))s.diskkopi='';if(s.utg!==undefined&&typeof s.utg!=='string')delete s.utg;for(const k of['slettdisk','kopidisk'])if(s[k]!==undefined)s[k]=Array.isArray(s[k])?s[k].filter(d=>/^[A-Z]:$/i.test(d)):[];for(const k of['tilbake','tilbakeT','tilbakeM'])if(s[k]!==undefined&&!Number.isFinite(s[k]))delete s[k];if(s.pausedag!==undefined)s.pausedag=Array.isArray(s.pausedag)?s.pausedag.filter(x=>/^\d{4}-\d\d-\d\d$/.test(x)):[];if(s.diskkopiT!==undefined&&!Number.isFinite(s.diskkopiT))s.diskkopiT=0;const m=s.medspill;
  if(m!==undefined)s.medspill=m&&typeof m==='object'&&!Array.isArray(m)?Object.fromEntries(Object.entries(m).filter(([,L])=>Array.isArray(L)).map(([g,L])=>[g,L.filter(n=>typeof n==='string'&&n)])):{};
}
