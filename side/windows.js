/* Det som skjer utenfor vinduet: pause, listen på oppgavelinjen, gjem vinduet, kopier og programmer som åpnes med spillet. Settes inn foran start.js av build.py. */
// Kallene går gjennom desk.fs.writeFile med egne navn, for preload.js er låst til installasjonen.
const skall=(n,v='')=>own?desk.fs.writeFile(n+':',String(v)).catch(e=>console.warn(e)):Promise.resolve();
/* Pause til neste spill */
// pauseSpill er et spill som alt var åpent da pausen ble satt på. Det avslutter ikke pausen før det er lukket og startet igjen.
let pauset=false,pauseSpill='',pauseExe='',pauseSlutt=null;try{pauset=localStorage.getItem('altmulig-pause')==='1';[pauseSpill,pauseExe]=JSON.parse(localStorage.getItem('altmulig-pausespill')||'["",""]')}catch{}
const pauseSkall=()=>skall('pause',store.off||!loaded?'':pauset?'1':'0');
function settPause(p,stille){
  if(p===pauset)return;const G=p&&(playing()||sistSpill&&Date.now()-sistSpill.t<GAP&&sistSpill);pauset=p;pauseMerk();pauseSpill=G?G.n:'';pauseExe=G?String(store.apps[G.n]?.p||'').split('\\').pop().replace(/\.exe$/i,'').toLowerCase():'';
  try{localStorage.setItem('altmulig-pause',p?'1':'0');localStorage.setItem('altmulig-pausespill',JSON.stringify([pauseSpill,pauseExe]))}catch{}if(p){cur=null;pauseSlutt=null}pauseSkall();if(!stille){draw();say(p?'Paused. Tracking starts again when you start a game.':'Tracking is on again.')}}
/* Listen når du høyreklikker på MAYA på oppgavelinjen */
let linjeSendt=null;
function linje(){
  if(!own||!loaded||!bibKlar)return;const L=synlige().filter(x=>x.s==='ok'&&x.sist).sort(BIBSORT.sist).slice(0,8).map(x=>({id:x.id,n:x.n,p:spillSti(x)})),t=JSON.stringify(L);if(t!==linjeSendt){linjeSendt=t;skall('spilliste',t)}
}
// Et trykk i den listen kommer hit, også når MAYA ble startet av trykket. Bare spill som står i Library, kan startes.
// Går det ikke, må vinduet fram, ellers står beskjeden der ingen ser den. Går spillet alt, blir MAYA der den er.
const fraLinje=id=>{const x=synlige().find(x=>x.id===id);if(x?.v&&x.s==='ok'){if(!startSpill(x,x.v,()=>desk.window.show())&&!kjorer(x))desk.window.show()}else{desk.window.show();say(x?.v&&bibKlar?ikkeSi(x):bibKlar?'That game isn’t in your library any more.':spillVenter())}};
let startLest=false;const hentStart=async()=>{if(!own||startLest)return;startLest=true;const id=await desk.fs.readFile('startspill:','utf8').catch(()=>'');if(id)fraLinje(id)};
globalThis.MAYAKALL=(n,v)=>{if(!own||!loaded)return;if(n==='spill')fraLinje(v);else if(n==='pause')settPause(!pauset);else if(n==='varsel')varselSvar(v);else if(n==='opptak')oqStatus(v);else if(n==='jobber'){bjStatus(v);gqLes();drnLes();pgLes()}else if(n==='sky')skyStatus(v);else if(n==='utsnitt')lsUt(v);else if(n==='tale')taMeldt(v);else if(n==='torn')location.hash='torn';else if(n==='oppvent')sayFast('MAYA updates when your AI chats are done.','Update now anyway',()=>desk.fs.writeFile('oppdater:','trass').catch(()=>say('Couldn’t update. Try again.')));else if(n==='melding')vTrykk(v)};globalThis.MAYALITE=v=>{if(own)liteKall(v)};
/* Et spill startes eller avsluttes */
let sistStartet=null,spillerSendt='',sistSpill=null,venterKopi=null;
// Pausen slutter av seg selv når et spill starter. Når spillet er lukket, kan du si at det ikke var deg.
function pauseVakt(m){
  if(pauset){const k=key(Date.now());if(!Object.values(store.days[k]?.a||{}).some(v=>v>=1)){if(!store.pausedag?.includes(k)){store.pausedag=[...(store.pausedag||[]).slice(-9999),k];dirty=true}}if(pauseSpill&&pauseExe&&m.k==='f'&&!VINDU.has(pauseExe)){pauseSpill='';try{localStorage.setItem('altmulig-pausespill','["",""]')}catch{}}}
  else if(store.pausedag?.at(-1)===key(Date.now())&&Object.values(store.days[key(Date.now())]?.a||{}).some(v=>v>=1)){store.pausedag=store.pausedag.slice(0,-1);dirty=true}
  if(pauseSlutt&&!pauset&&playing()?.n!==pauseSlutt.n)desk.fs.readFile('synlig:','utf8').then(v=>v==='2'&&pauseBeskjed()).catch(()=>{});
}
// document.hidden er alltid false i dette vinduet (backgroundThrottling er av), så skallet blir spurt om vinduet synes.
function pauseBeskjed(){
  if(pauseSlutt&&!pauset&&playing()?.n!==pauseSlutt.n){const P=pauseSlutt;pauseSlutt=null;sayFast(`Tracking came back on when ${vis(P.n)} started.`,'That wasn’t me',()=>{fjernTid(P.n,P.s,P.f);settPause(true,true)})}
}
// Tar bort alt som er målt på et spill siden et tidspunkt. før er økten som var der fra før: ble den fortsatt, er det bare det nye som tas bort.
function fjernTid(n,s,før){
  for(const x of store.sess.filter(x=>x.n===n&&x.e>s)){
    if(før&&x.s===før.s){const m=Math.max(0,x.m-før.m);trekk(n,Math.max(før.e,s-12e3),x.e,m,x.b);x.m=før.m;x.e=før.e;if(Array.isArray(x.b))x.b=x.b.filter(b=>b[0]<før.e);continue}
    if(x.s>=s-12e4){trekk(n,x.s,Math.max(x.e,x.s+1),x.m,x.b);store.sess.splice(store.sess.indexOf(x),1);continue}
    const m=x.m*aktiv(x,s,x.e)/Math.max(1,aktiv(x,x.s,x.e));trekk(n,s,x.e,m,x.b);x.m-=m;x.e=s;if(Array.isArray(x.b))x.b=x.b.filter(b=>b[0]<s).map(([a,b])=>[a,Math.min(b,s)]);
  }cur=null}
const startetHer=x=>{sistStartet={id:x.id,t:Date.now()};medStart(x.m||x.n)};
// 1 er foran, 2 er de ti minuttene etterpå. 3 holder bare motoren igjen.
function spillVakt(bak=false,første=false){
  if(!own)return;const G=playing(),s=G?'1':sistSpill&&Math.abs(Date.now()-sistSpill.t)<6e5?'2':bak?'3':'';if(G)sistSpill={n:G.n,t:Date.now()};else if(venterKopi){const v=venterKopi;venterKopi=null;gaaTilbake(v)}if(første||s!==spillerSendt){spillerSendt=s;skall('spiller',s);if(!G){linje();if(Math.abs(Date.now()-kopiT)>6e5)kopiT=0}}
  if(G&&sistStartet&&Date.now()-sistStartet.t<9e5&&finnSpill(sistStartet.id)?.m===G.n){sistStartet=null;if(store.gjem!==false)skall('gjem')}
}
// Programmene i en gruppe åpnes sammen med spillene du har valgt. store.medspill={gruppe: [navn uten tegn]}
const MED=new Map,medFor=g=>Array.isArray(store.medspill?.[g])?store.medspill[g]:[];
function medStart(n){
  const x=medNavn(n),N=navnene(x);if(demo||Date.now()-(MED.get(x.id)||0)<9e5)return;MED.set(x.id,Date.now());
  const A=store.links.filter(l=>!/^spill:/.test(l.u)&&medFor(l.g).some(m=>N.includes(m)));const ut=A.filter(l=>!erApen(l));if(ut.length)kveldStart(ut);ut.forEach((l,i)=>setTimeout(launch,i*500,l,true));
}
/* Kopi hver dag på ett eller flere andre steder. store.diskkopi='D:' er det første stedet, og store.diskkopiT er tiden den sist gikk bra der.
   store.diskmer=[{d:sted, T:tid}] er de andre. Slik finner en eldre utgave av MAYA fortsatt det første stedet. */
const kopiSted=()=>store.diskkopi?[store.diskkopi,...(store.diskmer||[]).map(x=>x.d)]:[],stedTid=d=>(d===store.diskkopi?store.diskkopiT:store.diskmer?.find(x=>x.d===d)?.T)||0;
const settKopiTid=(d,t)=>{if(d===store.diskkopi)store.diskkopiT=t;else{const x=store.diskmer?.find(x=>x.d===d);if(x)x.T=t}};
// Hvert sted har sin egen feil, ventetid og sitt eget løpenummer. Tas stedet bort, kastes raden, så et sent svar derfra ikke teller for noe annet.
// «D:» og «D:\MAYA backup» er den samme mappen, og skal aldri stå som to steder. Da ville de skrevet den samme filen samtidig.
const stedRen=d=>typeof d==='string'?d.replace(/^([a-z]:)\\(?:MAYA backup\\*)?$/i,(_,x)=>x.toUpperCase()):d;
const DK=new Map,dkS=d=>{if(!DK.has(d))DK.set(d,{feil:'',n:0,provd:0,gaar:false,nr:0});return DK.get(d)},dkFeil=()=>kopiSted().filter(d=>dkS(d).feil);
const renskDiskmer=s=>{if(s.diskmer===undefined)return;const sett=new Set([String(s.diskkopi).toLowerCase()]),L=(s.diskkopi&&Array.isArray(s.diskmer)?s.diskmer:[]).filter(x=>x&&typeof x.d==='string'&&STED.test(x.d)&&!sett.has(x.d.toLowerCase())&&sett.add(x.d.toLowerCase())).map(x=>({d:x.d,T:Number.isFinite(x.T)?x.T:0}));if(L.length)s.diskmer=L;else delete s.diskmer};
let galtNaa=null; // null: merket kan stå igjen fra før siden ble lastet på nytt, så det tas bort første gang
// Kan ikke tallene selv lagres, sier varselet om dem fra. Da er det ikke noe galt med stedet.
// Går kopien galt fire ganger på rad, altså i over førti minutter, får ikonet ved klokka et merke, og bjella én rad. Windows viser ikke noe varsel.
function diskGalt(){
  const alle=kopiSted(),L=alle.filter(d=>dkS(d).feil&&dkS(d).n>3&&!/saved first/.test(dkS(d).feil)),på=L.length>0,hva=L.map(d=>{const S=stedNavn(d).replace(/^./,c=>c.toUpperCase());return erDisk(d)&&info?.disks?.length&&!info.disks.some(x=>x[0]===d)?`${S} isn’t connected`:/full/.test(dkS(d).feil)?`${S} is full`:`${S} can’t be written to right now`}).join('. ');
  const T=L.length===alle.length?'Today’s copy wasn’t saved':L.length===1?'One of today’s copies wasn’t saved':`${L.length} of today’s copies weren’t saved`,t=på?`${T}\n${hva}`:'';
  if(t===galtNaa)return;galtNaa=t;if(!på){varselBorte(id=>id==='kopi');return skall('galt','')}varsle('feil',{id:'kopi',T,s:hva+'. MAYA tries again every hour',k:['Settings','kopi'],stille:true});
  const i=new Image;i.onload=()=>{if(galtNaa!==t)return;const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.drawImage(i,0,0,32,32);x.fillStyle='#d92d20';x.beginPath();x.arc(22,10,10,0,7);x.fill();x.fillStyle='#fff';x.fillRect(20.5,4,3,8);x.fillRect(20.5,13.5,3,3);skall('galt',t+'|'+c.toDataURL('image/png'))};i.src=icon();
}
let hjemDisk='C:';const her=()=>hjemDisk,hentDisk=()=>desk.fs.readFile('hjemdisk:','utf8').then(v=>{if(/^[A-Z]:$/.test(v))hjemDisk=v}).catch(()=>{}); // disken MAYA selv ligger på
// Kopiene på en annen disk som MAYA på denne PC-en har laget, slettes med resten hvis du vil.
// Alle disker MAYA har kopiert til, også når kopieringen er slått av eller flyttet siden.
const kopidisker=()=>[...new Set([...(store.kopidisk||[]),...(store.slettdisk||[])])].sort(),ogListe=L=>L.length>1?L.slice(0,-1).join(', ')+' and '+L.at(-1):L[0];
function slettDiskValg(){
  const D=own?kopidisker():[];if(!D.length)return;const navn=D.every(erDisk)?`${D.length>1?'disks':'disk'} ${ogListe(D)}`:ogListe(D.map(stedNavn));
  $('dlg').querySelector('.wdk').insertAdjacentHTML('beforebegin',`<label class="wdk" for="wdk"><span><span id="wdt">Also delete the copies on ${navn}</span><span class="m" id="wdm">Leave this off, and you can get your data back from there for about six days. Then newer copies replace them.</span></span><input type="checkbox" class="sw" role="switch" id="wdk"></label>`);
  // Tallet kommer når diskene har svart. Raden og valget står der fra start, så en treg disk aldri blir glemt.
  let borte=[],n=null;const tegn=()=>{if(!$('wdm'))return;const L=borte.map(b=>erDisk(b)?b:stedNavn(b)),fra=L.length?`${ogListe(L)} ${L.length>1?'aren’t':'isn’t'} connected. `:'';
    $('wdm').textContent=n===0&&!L.length?'There are no copies there now, so nothing can be brought back.':$('wdk').checked?fra?fra+`MAYA asks again when ${L.length>1?'they are':'it is'}.`:'Your data can’t be brought back from there afterwards.':fra+'Leave this off, and you can get your data back from there for about six days. Then newer copies replace them.'};
  $('wdk').onchange=tegn;tegn();
  Promise.all(D.map(d=>desk.fs.readFile('diskkopier:'+d,'utf8').then(Number).catch(()=>null))).then(N=>{if(!$('wdt'))return;borte=D.filter((d,i)=>N[i]===null);n=add(N.filter(Boolean));if(n)$('wdt').textContent=`Also delete ${n===1?'the copy':`${n} copies`} on ${navn}`;tegn()});
}
async function slettDisk(D){
  const igjen=[];for(const d of D)try{await desk.fs.writeFile('slett-diskkopier:',d)}catch{igjen.push(d)}
  store.slettdisk=[...(store.slettdisk||[]).filter(d=>!D.includes(d)),...igjen];store.kopidisk=(store.kopidisk||[]).filter(d=>!D.includes(d));for(const d of kopiSted()){settKopiTid(d,0);dkS(d).nr++;dkS(d).gaar=false}
  // Er kopien av, står stedene i diskforr. Uten dette kom første kopi ikke før dagen etter at den ble slått på igjen. Et sted som ikke ble slettet, beholder tiden sin, så dagens gamle kopi ikke skrives over.
  if(store.diskforr)store.diskforr=store.diskforr.map(x=>D.includes(x.d)&&!igjen.includes(x.d)?{...x,T:0}:x);
  save();if(!igjen.length)return true;say(`Everything on this PC has been deleted. ${ogListe(igjen.map(b=>erDisk(b)?b:stedNavn(b)))} ${igjen.length>1?'aren’t':'isn’t'} connected, so the copies there are left.`);return false;
}
let slettSett=0;async function spørSlettDisk(){let d=store.slettdisk?.find(d=>info?.disks.some(x=>x[0]===d));const M=store.slettdisk?.find(d=>!erDisk(d));if(!d&&M&&Date.now()-slettSett>36e5){slettSett=Date.now();if(await desk.fs.readFile('diskkopier:'+M,'utf8').then(n=>+n>0,()=>false))d=M}if(!store.slettdisk?.includes(d)||!d||$('dlg').open)return;store.slettdisk=store.slettdisk.filter(x=>x!==d);store.kopidisk=[...new Set([...(store.kopidisk||[]),d])];save();bekreft(`Delete the old copies ${erDisk(d)?'on '+d:'in '+stedNavn(d)}?`,'They are from before you deleted everything.','Delete copies','slettdisk',d)}
// Går kopien galt, prøves den igjen etter 2, 10 og 30 minutter, og så hver time. En lås eller en PC som nettopp våknet, skal ikke koste en hel dag.
const DISKVENT=[0,2,10,30],diskVent=S=>(DISKVENT[S.n]??60)*6e4;
// Kopien venter mens du spiller. Varte spillet dagen ut, får den siste dagen filen sin etterpå, med alt som ble målt. Høyst en uke tilbake, som kopiene.
const diskGlemt=d=>{const i=key(Date.now()),s=stedTid(d)?key(stedTid(d)):i,f=pluss(i,-7);return Object.keys(store.days).filter(k=>k>s&&k>=f&&k<i).sort().at(-1)||''};
// Alle stedene som mangler dagens kopi, får den samtidig. En disk som er borte eller låst, holder ikke igjen de andre. bare er stedene det gjelder, når det ikke er alle.
async function diskKopi(nå,kan=()=>true,bare){
  if(own&&loaded)spørSlettDisk();
  // Loggen fra AI-ene leses med noen minutters mellomrom. Like etter midnatt mangler derfor det siste fra i går, så den faste kopien venter til 00:10.
  if(!own||!loaded||!nå&&(playing()||Date.now()-from(key(Date.now()))<6e5))return;const t0=Date.now(),st=store;
  const R=(bare||kopiSted()).filter(d=>{const S=dkS(d);return nå||key(stedTid(d))!==key(t0)&&Math.abs(t0-S.provd)>=(S.gaar?36e5:diskVent(S))}).map(d=>{const S=dkS(d);S.provd=t0;S.gaar=true;return{d,S,nr:++S.nr}});if(!R.length)return;
  let galt=null;const slag=nå?undefined:'kopi';try{if(!await save(slag))throw Error('EIO: save');const nye=R.map(r=>r.d).filter(d=>kopiSted().includes(d)&&!store.kopidisk?.includes(d));if(nye.length){store.kopidisk=[...(store.kopidisk||[]),...nye];if(!await save(slag))throw Error('EIO: save')}}catch(e){galt=e}
  await Promise.all(R.map(async({d,S,nr})=>{const min=()=>DK.get(d)===S&&S.nr===nr,gjelder=()=>min()&&store===st&&kopiSted().includes(d);
    try{if(galt)throw galt;if(!kan()||!gjelder())return;const glemt=diskGlemt(d);if(glemt)await desk.fs.writeFile('diskkopi:',d+'\n'+glemt).catch(()=>{});if(!kan()||!gjelder())return;
      // Rett før midnatt sies dagen, så filen ikke får navnet til neste dag.
      await desk.fs.writeFile('diskkopi:',d+(key(t0+6e5)===key(t0)?'':'\n'+key(t0)));if(!gjelder())return;settKopiTid(d,t0);S.feil='';S.n=0;save();
    }catch(e){if(gjelder()){S.feil=grunn(e);S.n++}}finally{if(min())S.gaar=false}diskGalt();if(page==='innstillinger')soft()}));
}
// Et sted er en disk («D:») eller en mappe. Forslagene er Google Disk og OneDrive når de finnes på PC-en. MAYA skriver bare filen, og programmet til Google eller Microsoft gjør resten.
let kopiSteder=null;const kopiSky=new Map;const erDisk=d=>/^[A-Z]:$/i.test(d),stedNavn=d=>erDisk(d)?'disk '+d:kopiSteder?.find(x=>x.sti===d)?.navn||'the folder '+(d.split('\\').filter(Boolean).pop()||d);
const hentSteder=()=>{if(kopiSteder||!own)return;kopiSteder=[];desk.fs.readFile('kopisteder:','utf8').then(t=>{kopiSteder=JSON.parse(t).filter(x=>typeof x?.sti==='string'&&typeof x.navn==='string');if(page==='innstillinger')soft()}).catch(()=>{})};
const hentSky=()=>{for(const v of kopiSted()){if(erDisk(v)||kopiSky.has(v))continue;kopiSky.set(v,null);desk.fs.readFile('kopisky:'+v,'utf8').then(n=>{kopiSky.set(v,n);if(page==='innstillinger')soft()}).catch(()=>{})}};
// Google Disk kan være en egen disk med bare Google Disk på. Da er disken og forslaget det samme stedet, og disken vises ikke i tillegg.
const skyDisk=()=>(kopiSteder||[]).filter(x=>x.navn==='Google Drive'&&/^[a-z]:\\[^\\]+\\MAYA backup$/i.test(x.sti)).map(x=>x.sti.slice(0,2).toUpperCase());
const storF=t=>t.replace(/^./,c=>c.toUpperCase()),kopiNaar=d=>{const S=dkS(d),t=stedTid(d);return S.feil?storF(S.feil):t?`Copied ${lav(near(-until(key(t))))} at ${klok(t)}`:S.gaar?'Copying now':'The first copy is on its way'};
const diskRad=(row,sw)=>{
  if(!own)return'';hentSteder();hentSky();const V=kopiSted(),H=her(),F=kopiSteder||[],G=skyDisk(),K=(info?.disks||[]).filter(d=>/^[A-Z]:$/i.test(d[0])&&d[2]>0),egne=V.filter(v=>!erDisk(v)&&!F.some(x=>x.sti===v)),borte=V.filter(v=>erDisk(v)&&!K.some(d=>d[0]===v));
  // Et sted du har valgt, viser når den siste kopien ble laget der. De andre viser hvor de er.
  const kn=(id,b,m,sti='')=>{const på=V.includes(id),feil=på&&dkS(id).feil,u=på?kopiNaar(id):m;return`<button data-do="dkvelg" data-id="${esc(id)}" aria-pressed="${på}" ${feil?'data-feil':''}><b class="el">${esc(b)}</b><span class="m el" title="${esc(sti||u)}">${esc(u)}</span>${på?`<i>${ic(feil?'triangle-alert':'check')}</i>`:''}</button>`};
  const M=V.filter(v=>!erDisk(v)),L=[...new Set(M.map(v=>kopiSky.get(v)).filter(Boolean))],ukjent=M.find(v=>kopiSky.get(v)===''),trygg=L.length||V.some(erDisk);
  const obs=L.length?L.length>1||V.length>1?`${esc(ogListe(L))} ${L.length>1?'upload their copies when they are':'uploads its copy when it is'} running`:`${esc(L[0])} looks after this folder, and uploads the copy when it is running`:ukjent&&!trygg?'MAYA can’t see that this folder is uploaded. In Google Drive, open Preferences, then My Computer, and add the folder. Or choose Google Drive here':'';
  const feil=dkFeil(),rest=V.length-feil.length,tekst=feil.length?`Couldn’t copy to ${esc(ogListe(feil.map(stedNavn)))}.${rest?` The other ${rest>1?'copies are':'copy is'} fine`:' MAYA tries again by itself'}`:V.length?'Every day, by itself, to every place you choose. The last seven are kept':kopiValg?'Choose where the copies go. Nothing is copied until you do':'Google Drive, OneDrive, another disk or a folder you choose. It has your numbers, but never your keys';
  return row('Copy every day to another place',tekst,sw('diskkopi',V.length>0),'diskkopi')+(V.length||kopiValg?`<div class="row dkv"><div class="dks" role="group" aria-label="Where the copies go">${F.map(x=>kn(x.sti,x.navn,x.sti,x.sti)).join('')}${K.filter(d=>V.includes(d[0])||d[0].toUpperCase()!==H&&!G.includes(d[0].toUpperCase())).map(d=>kn(d[0],d[0],nf(d[1])+' GB free')).join('')}${borte.map(d=>kn(d,d,'')).join('')}${egne.map(v=>kn(v,v.split('\\').filter(Boolean).pop()||v,v,v)).join('')}<button data-do="dkmappe"><b>${egne.length?'Another folder':'Choose a folder'}</b><span class="m">Anywhere on this PC</span></button></div>${V.length?'':'<p class="dko"><button class="bt" data-do="dkavbryt">Cancel</button></p>'}${obs?`<p class="m dko${L.length?'':' obs'}">${ic(L.length?'check':'triangle-alert')}<span>${obs}</span></p>`:''}</div>`:'');
};
// Stedene som står fra før, beholder tiden sin. Et nytt sted får en kopi med en gang.
function settSteder(L){
  if(L.length)kopiValg=false;  const T=new Map(kopiSted().map(d=>[d,stedTid(d)])),nye=L.filter(d=>!T.has(d));for(const d of T.keys())if(!L.includes(d))DK.delete(d);for(const d of nye)DK.delete(d);
  store.diskkopi=L[0]||'';store.diskkopiT=T.get(L[0])||0;if(L.length>1)store.diskmer=L.slice(1).map(d=>({d,T:T.get(d)||0}));else delete store.diskmer;
  diskGalt();save();draw();if(nye.length)return diskKopi(true,undefined,nye);
}
const kopiTil=d=>{d=stedRen(d);if(!kopiSted().some(x=>x.toLowerCase()===d.toLowerCase()))return settSteder([...kopiSted(),d]);draw();say('MAYA already copies to that place.')};
function kopiFra(d){
  const V=kopiSted();if(V.length<2)return say('This is the only place left. Use the switch to turn the copy off.');
  settSteder(V.filter(x=>x!==d));undone=()=>{const N=kopiSted();if(!N.includes(d))settSteder(N.length?[...V.filter(x=>x===d||N.includes(x)),...N.filter(x=>!V.includes(x))]:[d])};say(`No new copies ${erDisk(d)?'on '+d:'in '+stedNavn(d)}. The ones there stay.`,true);
}
async function velgMappe(){let m;try{const t=await desk.fs.readFile('kopimappe:','utf8');if(!t)return draw();m=JSON.parse(t)}catch(e){draw();return say(/own folder/.test(e.message)?'That is MAYA’s own folder. Choose another one.':'Couldn’t use that folder: '+grunn(e))}if(venterPåFil())return draw();kopiSky.set(m.sti,m.sky);return kopiTil(m.sti)}
/* Gå tilbake til en kopi */
// Dette hører til PC-en og ikke til tallene, så det blir stående når en kopi hentes.
// Slås kopieringen på uten et sted, velger du selv. Ingenting lagres eller kopieres før det. Slås den av, står stedene i store.diskforr=[{d:sted, T:tid}], så de brukes igjen neste gang.
let kopiValg=false;const visValg=v=>{kopiValg=v;draw()};addEventListener('hashchange',()=>{kopiValg=false});addEventListener('keydown',e=>{if(e.key==='Escape'&&kopiValg&&!$('dlg').open)visValg(false)});
// Et sted på en disk som ikke er koblet til, tas ikke i bruk igjen.
const stedHer=d=>!info?.disks?.length||info.disks.some(x=>x[0].toUpperCase()===d.slice(0,2).toUpperCase());
function kopiBryter(paa){
  if(!paa){kopiValg=false;const L=kopiSted().map(d=>({d,T:stedTid(d)}));if(L.length)store.diskforr=L;return settSteder([])}
  if(kopiSted().length)return draw();const alle=store.diskforr||[],F=alle.filter(x=>stedHer(x.d)),ute=alle.filter(x=>!F.includes(x));if(!F.length)return visValg(true);
  kopiValg=false;delete store.diskforr;store.diskkopi=F[0].d;store.diskkopiT=F[0].T;if(F.length>1)store.diskmer=F.slice(1);else delete store.diskmer;save();draw();if(ute.length)say(`MAYA can’t find ${ogListe(ute.map(x=>stedNavn(x.d)))}, so no copies go there.`);return diskKopi();
}
const STAAR=['npregler','skyteam','aibort','aipro','sakrep','idepanel','ringmaya','ringav','theme','pauser','opptak','tast','tastspill','tekst','away','off','gjem','diskkopi','diskkopiT','diskmer','diskforr','kopidisk','slettdisk','steamnei','steamliste','prnei','butikkerAv','varsel','varsler','vanlige','bild','sbkol','sbuten','sbsett','morkt','morktV','morktTil','farge','ramme','hjorne','storetall','looks','tidsform','tidstor','borte','grp','mestkol','mestbort','oktrute','fold','linje','spillinje','brikke','meny','menyrekke','egettall','linjetall','topptall','faner','musikk','lyrside','bibdeler','bibmeny','nettsted','lyttav','lstetter','moslutt','aistille','aisyn','aivis','oktpc','dagfest','kmnd','kortsort','kosort','graf','oppsett','topp','rad','utf','hide','skjulte','ikkespor','avT','avSagt','spklar','strom','varselav','naaNei','torn','itide','kskjul'];
const nyereUtg=v=>{const[a,b]=[v,own.version].map(v=>String(v).split('.').map(Number));for(let i=0;i<3;i++)if(a[i]!==b[i])return a[i]>b[i];return false};
// Navnene på det du har laget selv, som er i a og ikke i b.
const bareI=(a,b)=>{const L=s=>[...(s.links||[]).map(l=>['l'+l.id,vis(l.n)]),...(s.fullfort||[]).map(f=>['f'+f.id,vis(f.n)+' as finished']),...(s.ko||[]).map(n=>['k'+n,n+' in Up next']),...(s.typer||[]).map(t=>['t'+t.n,t.n])],B=new Set(L(b).map(x=>x[0]));return L(a).filter(x=>!B.has(x[0])).map(x=>x[1])};
const navneliste=L=>L.length>3?`${L.slice(0,3).join(', ')} and ${L.length-3} more`:L.length>1?L.slice(0,-1).join(', ')+' and '+L.at(-1):L[0];
// Minutter som bare er i a, og minutter som bare er i b, dag for dag. Et spill som har skiftet navn, er den samme tiden.
const tidUlik=(a,b)=>{let x=0,y=0;const t=(s,k)=>add(Object.values(s.days[k]?.a||{}).filter(Number.isFinite));for(const k of new Set([...Object.keys(a.days),...Object.keys(b.days)])){const d=t(a,k)-t(b,k);d>0?x+=d:y-=d}return[x,y]};
const kanAngre=()=>own&&store.tilbakeT&&Date.now()-store.tilbakeT<864e5;
const FOER='/data-kopi-foer.json',spilt=d=>add(Object.values(d.days).flatMap(x=>Object.entries(x?.a||{}).filter(([n])=>d.apps?.[n]?.c==='Spill').map(([,m])=>m).filter(Number.isFinite)));
// En kopi uten målt tid har ingen dag i seg. Da er det navnet på filen, som er ukedagen, som sier når den ble laget.
const kopiDag=f=>{const u=/-(\d)\.json$/.exec(f);return key(dayAt(u?(new Date().getDay()-u[1]+7)%7:0))};
// En kopi fra en fil: en annen disk, Google Disk, eller en annen PC. Kan filen ikke leses, eller er den skadet, skjer ingenting.
async function kopiFil(){
  if(venterPåFil())return;let o;try{const t=await desk.fs.readFile('kopifil:'+(store.diskkopi||''),'utf8');if(!t)return;o=JSON.parse(t)}catch(e){return say(/KOPI: skadet/.test(e.message)?'That file is damaged, so nothing was changed. Try an older copy.':/KOPI: ukjent/.test(e.message)?'That file isn’t a copy from MAYA, so nothing was changed.':'Couldn’t read the file: '+grunn(e))}
  const d=tolk(JSON.stringify(o.d));if(!d||!helFil(d))return say('That file is damaged, so nothing was changed. Try an older copy.');
  const fra=/(\d{4}-\d\d-\d\d)/.exec(o.n)?.[1],dag=o.laget?key(o.laget):Object.keys(d.days).sort().at(-1)||fra||key(Date.now());kopiSkjema(false,{f:'fil',d,dag,filer:erObj(o.filer)?o.filer:{},navn:String(o.n)});
}
// Det som ligger i egne filer: prestasjoner, Minecraft, egne bilder og listen over klipp. Det slås sammen med det som finnes her, så ingenting nyere går tapt.
async function hentFiler(F,d){
  const les=async n=>O(await lesEgenFil(DIR+'/'+n)),skriv=async(n,o)=>{await desk.fs.writeFile(`${DIR}/${n}.tmp`,JSON.stringify(o),'utf8');await desk.fs.rename(`${DIR}/${n}.tmp`,`${DIR}/${n}`)},O=o=>erObj(o)?o:{},A=o=>Array.isArray(o)?o:[];let feil=0;
  const P=F['prestasjoner.json'],M=F['verdener.json'],K=F['liste.json'];
  if(erObj(P))try{await prFilKo;const a=await les('prestasjoner.json'),S={...O(P.spill)};for(const[id,x]of Object.entries(O(a.spill))){const y=S[id];if(!erObj(x))continue;if(!erObj(y)){S[id]=x;continue}const H=new Map([...A(y.h),...A(x.h)].filter(q=>Array.isArray(q)&&Number.isFinite(q[0])).map(q=>[q[0],q]));S[id]={...((+y.t||0)>(+x.t||0)?y:x),h:[...H.values()].sort((p,q)=>p[0]-q[0])}}
    await skriv('prestasjoner.json',{...P,...a,spill:S,sum:{...O(P.sum),...O(a.sum)}});PR=null;prLeser=false}catch(e){feil++;console.warn(e)}
  if(erObj(M))try{await mcFilKo;const a=await les('verdener.json'),V={...O(M.v)};for(const[id,x]of Object.entries(O(a.v)))if(!erObj(V[id])||(+x?.l||0)>=(+V[id].l||0))V[id]=x;await skriv('verdener.json',{...M,...a,t:Math.max(+a.t||0,+M.t||0),t0:Math.min(+a.t0||Infinity,+M.t0||Infinity)===Infinity?0:Math.min(+a.t0||Infinity,+M.t0||Infinity),mapper:{...O(M.mapper),...O(a.mapper)},borte:[...new Set([...A(M.borte),...A(a.borte)])],les:[...new Set([...A(M.les),...A(a.les)])].sort((p,q)=>p-q),v:V});MC=null;mcLaster=false}catch(e){feil++;console.warn(e)}
  for(const n of new Set([...Object.values(O(d.bilder)),...Object.values(O(d.musbild)).map(x=>x?.f)])){const t=F[n];if(!/^spillbilde-\w+\.txt$/.test(n)||typeof t!=='string'||!/^data:image\/jpeg;base64,[\w+/]+=*$/.test(t))continue;try{let nå='';try{nå=await desk.fs.readFile(DIR+'/'+n,'utf8')}catch(e){if(!gone(e))throw e}if(!nå)await litenBytt(DIR+'/'+n,t)}catch(e){feil++;console.warn(e)}}
  if(Array.isArray(K)&&K.length)try{await desk.fs.writeFile('opptakhent:',JSON.stringify(K),'utf8')}catch(e){feil++;console.warn(e)}
  // Tallene fra opptakene, og hvor prosjektene ligger.
  if(own)for(const[n,k]of[['lest.json','lesthent:'],['aimapper.json','aimapperhent:']])if(erObj(F[n]))try{await desk.fs.writeFile(k,JSON.stringify(F[n]),'utf8')}catch(e){feil++;console.warn(e)}
  return feil;
}
async function kopiSkjema(angre,EX){
  const nå=store,L=EX?[]:(await Promise.all([...KOPIER.slice(1),FOER].map(async f=>({f,d:await lesFil(DIR+f)})))).filter(x=>x.d).map(x=>({...x,dag:Object.keys(x.d.days).sort().at(-1)||kopiDag(x.f)})),D=L.filter(x=>x.f!==FOER).filter((x,i,A)=>A.findIndex(y=>y.dag===x.dag)===i).sort((a,b)=>a.dag.localeCompare(b.dag)),F=kanAngre()&&L.find(x=>x.f===FOER),G=!F&&L.find(x=>x.f===FOER);if(G)D.unshift(G);const A=EX?[EX]:[...D,...(F?[F]:[])];
  if(!A.length)return say('There are no copies yet. MAYA makes one every day.');let v=angre===true&&F||D.at(-2)||A.at(-1);
  const tegn=()=>{const t=x=>nf(Math.floor(spilt(x)/60))+' h',s=x=>nf((x.sess||[]).length),[tap,inntid]=v===F&&Number.isFinite(nå.tilbakeM)?[tyngde(nå)-nå.tilbakeM,tyngde(v.d)-nå.tilbakeM]:tidUlik(nå,v.d),inn=bareI(v.d,nå),ut=bareI(nå,v.d),ny=v.d.utg&&nyereUtg(v.d.utg);
    $('dlg').innerHTML=`<div class="f"><h2>${EX?'Bring in a copy':'Go back to a copy'}</h2>${EX?`<p class="m">${esc(EX.navn)}</p>`:''}<div class="kpd" ${EX?'hidden':''} role="group" aria-label="Copy">${A.map((x,i)=>`<button data-kopi="${i}" aria-pressed="${x===v}">${x===F?'<span class="m">Last</span><b>Undo</b>':`<span class="m">${until(x.dag)<-7?fmt(from(x.dag),{month:'short'}):fmt(from(x.dag),{weekday:'short'})}</span><b>${from(x.dag).getDate()}</b>`}</button>`).join('')}</div><table class="kpt"><thead><tr><th></th><th>Now</th><th>${v===F?'Before you went back':'Back to '+(until(v.dag)<-7?fmt(from(v.dag),{day:'numeric',month:'long'}):fmt(from(v.dag),{weekday:'long'}))}</th></tr></thead><tbody><tr><td>Played</td><td>${t(nå)}</td><td><b>${t(v.d)}</b></td></tr><tr><td>Sessions</td><td>${s(nå)}</td><td><b>${s(v.d)}</b></td></tr></tbody></table><ul class="kpul m">${tap>=1?`<li>You lose ${dur(tap)} ${v===F?'since you went back':`since ${fmt(from(v.dag),{day:'numeric',month:'long'})}`}</li>`:''}${inntid>=1?`<li>${dur(inntid)} comes back</li>`:''}${ut.length?`<li>Goes away: ${esc(navneliste(ut))}</li>`:''}${inn.length?`<li>Comes back: ${esc(navneliste(inn))}</li>`:''}${EX&&Object.keys(EX.filer).length?'<li>Achievements, Minecraft worlds, your own pictures and the list of clips are filled in where they are missing here</li>':''}<li>${EX&&kopiNyPc()?'Look and settings come along. Your keys and the Twitch sign-in you add again':'Stays as it is: Steam key, look and settings'}</li></ul><p class="m">${ny?'Made by a newer MAYA. Update first.':playing()?`MAYA waits until you close ${esc(vis(playing().n))}.`:'You can undo it for 24 hours.'}</p><div class="end"><button class="bt" data-do="close">Cancel</button><button class="bt bk" id="kpg" ${ny?'disabled':''}>${v===F?'Undo':'Go back'}</button></div></div>`;
    $('dlg').querySelectorAll('[data-kopi]').forEach(b=>b.onclick=()=>{v=A[+b.dataset.kopi];tegn();$('dlg').querySelector(`[data-kopi="${b.dataset.kopi}"]`).focus()});$('kpg').onclick=async()=>{$('dlg').close();if(playing()){venterKopi=v;return say(`MAYA goes back when you close ${vis(playing().n)}.`)}await gaaTilbake(v)}};
  tegn();$('dlg').showModal();
}
// Er det nesten ingenting her fra før, er det en ny PC. Da er utseendet og valgene i kopien de du vil ha. Det som gjelder disker og opptak, følger aldri med.
const PCEGET=['diskkopi','diskkopiT','diskmer','diskforr','kopidisk','slettdisk','opptak','off','away','varsler'],kopiNyPc=()=>tyngde(store)<60&&!(store.sess||[]).length;
async function gaaTilbake(x){
  const NY=x.filer&&kopiNyPc();
  if(!await save()){say('Nothing was changed. The file is locked or the disk is full.');return false}
  await saving;loaded=false;let ok=true;
  // tilbakeM er minuttene som var målt da du gikk tilbake. Det som er kommet til siden, er det Undo tar bort.
  // En sletteordre som ventet da kopien ble tatt, gjelder ikke tallene som hentes nå.
  const s={...x.d,tilbake:Date.now(),tilbakeNr:tilbakeNr(store)+1,tilbakeM:x.f===FOER&&store.tilbakeT?undefined:tyngde(x.d),tilbakeT:x.f===FOER&&store.tilbakeT?undefined:Date.now()};for(const k of['lestVenter',...(NY?PCEGET:STAAR)])if(store[k]===undefined)delete s[k];else s[k]=store[k];
  // Undo tar også bort sletteordren som kom med det som angres. Ellers ville tallene fra opptakene gå likevel. En ordre fra før det står.
  if(x.f===FOER&&Array.isArray(s.lestVenter)){s.lestVenter=x.d.lestVenter==='alt'?s.lestVenter:s.lestVenter.filter(n=>x.d.lestVenter?.includes(n));if(!s.lestVenter.length)delete s.lestVenter}
  try{
    const t=JSON.stringify(utenLive(s)),tmp=FILE+'.tmp',f=DIR+foerNy;
    await desk.fs.writeFile(tmp,t,'utf8');
    if(await desk.fs.readFile(tmp,'utf8')!==t)throw Error('EIO: restore');
    await desk.fs.copyFile(FILE,f);
    if(await desk.fs.readFile(f,'utf8')!==await desk.fs.readFile(FILE,'utf8'))throw Error('EIO: copy');
    await desk.fs.rename(tmp,FILE);
    // load fullfører Angre-bytte også etter et avbrudd her.
  }catch(e){ok=false;say('Couldn’t go back: '+grunn(e))}
  const mangler=ok&&x.filer?await hentFiler(x.filer,s):0;if(ok&&NY)laValgInn(s.valg);
  try{await load()}catch(e){loaded=false;say('Couldn’t read the file: '+grunn(e));setTimeout(run,2e3);return false}draw();if(ok)say(x.f===FOER?'Everything is back to how it was.':`Back to ${fmt(from(x.dag),{weekday:'long',day:'numeric',month:'long'})}. You can undo it in Settings for 24 hours.${mangler?' Some of the extra files couldn’t be brought in.':''}`);return ok;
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
const fjernRad=(x,k)=>`<div class="fjr">${spillIko(x)}<div><b class="el">${esc(visX(x))}</b><span class="m">${spillTimer(x)}</span></div><span class="m">${x.gb?gbTekst(x.gb):''}</span>${k}</div>`;
/* Radene i Settings */
let autoNy=true;const hentAuto=()=>desk.fs.readFile('auto:','utf8').then(v=>{autoNy=v!=='0';if(page==='innstillinger')soft()}).catch(()=>{});
const gjemRad=(row,sw)=>own?row('Hide MAYA when a game starts','When you start it from here',sw('gjem',store.gjem!==false),'gjem'):'';
const autoRad=(row,sw)=>row('Update by itself','When nobody is playing',sw('autony',autoNy),'autony');
document.addEventListener('change',e=>{const t=e.target;if(!['gjem','diskkopi','autony'].includes(t.id))return;if(t.id==='autony'){autoNy=t.checked;return skall('auto',autoNy?'1':'0')}if(venterPåFil())return draw();
  if(t.id==='gjem'){store.gjem=t.checked;return save()}kopiBryter(t.checked)});
const WDO={hentkopi:()=>kopiSkjema(),angrekopi:()=>kopiSkjema(true),slettdisk:async d=>{$('dlg').close();if(await slettDisk([d]))say(`The copies ${erDisk(d)?'on '+d:'in '+stedNavn(d)} are deleted.`)},dkvelg:d=>{if(venterPåFil())return;if(kopiSted().includes(d))kopiFra(d);else kopiTil(d)},dkmappe:velgMappe,dkavbryt:()=>visValg(false),kopifil:()=>kopiFil(),ibutikk:id=>{const x=finnSpill(id);if(x)iButikk(x)},rydd:()=>lager(),
  fjern:id=>{const x=finnSpill(id);if(!x)return;iButikk(x,true);const s=$('fjs');if(s)s.textContent=(SLIK[x.v.b]||'')+`. ${visX(x)} disappears from Installed when it’s gone.`}};
const STED=/^(?:[A-Z]:|(?:[A-Z]:\\|\\\\)[^"<>|?*\x00-\x1f:]{1,400})$/i;
function renskWindows(s){
  renskNp(s);renskSak(s);renskSakfiks(s);renskIde(s);renskRing(s);  if(s.diskkopi)s.diskkopi=stedRen(s.diskkopi);if(Array.isArray(s.diskmer))s.diskmer=s.diskmer.map(x=>x&&typeof x==='object'?{...x,d:stedRen(x.d)}:x);if(Array.isArray(s.kopidisk))s.kopidisk=[...new Set(s.kopidisk.map(stedRen))];if(s.diskkopi!==undefined&&!STED.test(s.diskkopi)){const x=s.diskkopi&&Array.isArray(s.diskmer)&&s.diskmer.find(x=>x&&typeof x.d==='string'&&STED.test(x.d));s.diskkopi=x?x.d:'';s.diskkopiT=x&&Number.isFinite(x.T)?x.T:0}renskDiskmer(s);if(s.diskforr!==undefined){const L=(Array.isArray(s.diskforr)?s.diskforr:[]).filter(x=>x&&typeof x.d==='string'&&STED.test(stedRen(x.d))).map(x=>({d:stedRen(x.d),T:Number.isFinite(x.T)?x.T:0}));if(L.length)s.diskforr=L;else delete s.diskforr} // Er det første stedet skadet, rykker det neste opp. Tomt er av.
 if(s.utg!==undefined&&typeof s.utg!=='string')delete s.utg;for(const k of['slettdisk','kopidisk'])if(s[k]!==undefined)s[k]=Array.isArray(s[k])?s[k].filter(d=>STED.test(d)):[];for(const k of['tilbake','tilbakeT','tilbakeM'])if(s[k]!==undefined&&!Number.isFinite(s[k]))delete s[k];if(s.pausedag!==undefined)s.pausedag=Array.isArray(s.pausedag)?s.pausedag.filter(x=>dekDato(x)):[];if(s.diskkopiT!==undefined&&!Number.isFinite(s.diskkopiT))s.diskkopiT=0;const m=s.medspill;
  if(m!==undefined)s.medspill=m&&typeof m==='object'&&!Array.isArray(m)?Object.fromEntries(Object.entries(m).filter(([,L])=>Array.isArray(L)).map(([g,L])=>[g,L.filter(n=>typeof n==='string'&&n)])):{};
}
