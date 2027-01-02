// Den ekte appen med data for flere år går fra en eldre utgave til en ny, med de ekte signerte filene. Bruk: node sprang-test.js APP rett|via FRA UTGAVE [UTGAVE …], for eksempel rett 0.173.0 0.176.0
// APP er programfilen (pakket app på Windows), eller src/main.js for Electron i utvikling. Filene ligger i sprang/<utgave>.json. GitHub er sperret, så de tas fra levert.json.
// «tilbake» i stedet for «rett» prøver også en utgave som ikke starter, og veien tilbake til FRA og fram igjen. AAR=5 gir fem år med data.
// Målingen er av, så alt som endrer seg, er det oppdateringen som gjør. Bare oppdiktede data.
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),path=require('path'),os=require('os'),{spawn,execFileSync}=require('child_process');
const win32=process.platform==='win32',APP=path.resolve(process.argv[2]),FRA=process.argv[4],VEI=process.argv.slice(5),PORT=9333+(process.argv[3]==='via'?1:0),pakket=/\.exe$/i.test(APP);
if(!FRA||!VEI.length){console.log('Si hvilken utgave APP er, og hvilke den skal til');process.exit(1)}
const AAR=+process.env.AAR||3;let feil=0,ant=0;const ok=(n,c,x='')=>{ant++;if(!c)feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':(typeof x==='string'?x:JSON.stringify(x)).slice(0,1500))},vent=ms=>new Promise(r=>setTimeout(r,ms)),til=async(f,ms=3e4)=>{for(let t=Date.now();Date.now()-t<ms;){try{const v=await f();if(v)return v}catch{}await vent(300)}return false};
const H=pakket?os.homedir():fs.mkdtempSync(path.join(os.tmpdir(),'sprang æ-')),D=path.join(H,'AppData','Local','AltMulig'),DATA=path.join(D,'app','data.json'),J=f=>JSON.parse(fs.readFileSync(f,'utf8')),state=()=>J(path.join(D,'program','state.json'));
if(pakket&&fs.existsSync(D)&&!process.env.GITHUB_ACTIONS){console.log('MAYA er alt i bruk her');process.exit(1)}
fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(path.join(D,'app'),{recursive:true});fs.mkdirSync(path.join(D,'program'),{recursive:true});
// ---------- Tre år med tall, og litt av alt annet som kan velges ----------
const s=require('./ytelse-data.js')(AAR).data,to=n=>String(n).padStart(2,'0'),dag=(i,h=12)=>{const d=new Date();d.setDate(d.getDate()-i);d.setHours(h,0,0,0);return d},k=i=>{const d=dag(i);return`${d.getFullYear()}-${to(d.getMonth()+1)}-${to(d.getDate())}`};
const man=i=>{const d=dag(i*7);d.setDate(d.getDate()-(d.getDay()+6)%7);return`${d.getFullYear()}-${to(d.getMonth()+1)}-${to(d.getDate())}`};
Object.assign(s,{off:true,oktfra:1,utg:FRA,gacha:[{n:'Genshin Impact',hd:{[k(1)]:1,[k(2)]:2},hu:{[man(1)]:1},e:{v:90,t:+dag(1)},he:[[+dag(2),40],[+dag(1),90]]}],ko:['Hades II'],jakt:'Valheim',ksett:{'alle:Valheim':'Gold'},pausedag:[k(40)],
  mynt:{d:man(1),u:{}},hvile:k(200),spillelister:[{id:'l1',n:'Kveld',s:[['Track 1','Artist 1'],['Track 2','Artist 2']]}],links:[{id:'a1',n:'Nettside',u:'https://example.com/',g:'Kveld'}],topptall:['pc','spill'],torn:{naar:{energy:80,v:2}},varselAv:{musikk:1},tema:'dark',
  opptak:{paa:false,min:45}});s.apps['Genshin Impact']={c:'Spill'};
s.market=s.market.filter((x,i)=>i<40).map(([t,n,a,p],i)=>[t,n,i%4===3?-1:2,10+i%5]);
fs.writeFileSync(DATA,JSON.stringify(s));
// Samtaler i Claude Code, fra i dag og fra i fjor.
const CM=path.join(H,'.claude','projects','D--Prosjekt');fs.mkdirSync(CM,{recursive:true});const SID=n=>'00000000-0000-4000-8000-0000000000c'+n;
[[1,Date.now()-6e5,'Fix the menu'],[2,+dag(20),'Older chat']].forEach(([n,t,x])=>{const f=path.join(CM,SID(n)+'.jsonl');fs.writeFileSync(f,['user','assistant'].map((r,j)=>JSON.stringify({type:r,cwd:H,sessionId:SID(n),timestamp:new Date(t+j*1e3).toISOString(),message:{role:r,content:r==='user'?x:[{type:'text',text:'Svar nummer '+n+' er helt.'}],...(j?{stop_reason:'end_turn'}:{})}})).join('\n')+'\n');fs.utimesSync(f,t/1e3,t/1e3)});
// ---------- MAYA ----------
fs.writeFileSync(H+'/pwsh.sh','#!/bin/sh\nsleep 999\n');fs.chmodSync(H+'/pwsh.sh',0o755);
const env={...process.env,CLAUDE_CONFIG_DIR:'',CODEX_HOME:'',...(pakket?{}:{ALTMULIG_HOME:H,...(win32?{}:{ALTMULIG_PS:H+'/pwsh.sh'}),ALTMULIG_URL:'http://127.0.0.1:9/x',ALTMULIG_NETT:'http://127.0.0.1:9',ALTMULIG_STEAMAPI:'http://127.0.0.1:9'})};
let b,p;const FEILE=[];
const kobl=async()=>{const r=await til(async()=>{b=await chromium.connectOverCDP('http://127.0.0.1:'+PORT);p=b.contexts()[0].pages().find(x=>x.url().startsWith('app://alt/'));return p&&await p.evaluate(()=>!!document.querySelector('h1')&&!!window.claude)},9e4);if(!r)throw Error('fikk ikke kontakt med MAYA');p.on('pageerror',e=>{FEILE.push(e.message);console.log('sidefeil',e.message)})};
const prosess=async()=>(await(await fetch('http://127.0.0.1:'+PORT+'/json/version')).json()).webSocketDebuggerUrl;
const D_=(f,...a)=>p.evaluate(([f,a])=>claude.use('desktop').then(d=>f==='v'?d.own.version:d.own[f](...a)),[f,a]),les=f=>p.evaluate(f=>claude.use('desktop').then(d=>d.fs.readFile(f)),f);
const skjul=()=>p.evaluate(()=>claude.use('desktop').then(d=>d.fs.writeFile('gjem:','')));
const lukkBoks=()=>p.evaluate(()=>{const d=document.getElementById('dlg');if(d?.open)d.close()}).catch(()=>{});
const start=()=>{const a=pakket?[]:['--no-sandbox',APP];spawn(pakket?APP:path.join(process.env.ELECTRON||path.join(__dirname,'node_modules/electron/dist/electron')+(win32?'.exe':'')),['--remote-debugging-port='+PORT,...a],{env,stdio:'ignore',detached:true}).unref()};
const apneChat=async()=>{await lukkBoks();await p.evaluate(()=>{location.hash='oversikt'});await vent(400);await p.evaluate(()=>{location.hash='ai'});await vent(1200);const X=`[data-do=acapne][data-id=c${SID(1).slice(-12)}]`;if(!await p.locator(X).count()&&await p.locator('[data-do=ayro][aria-expanded=false]').count())await p.evaluate(()=>document.querySelector('[data-do=ayro]').click());await p.waitForSelector(X,{timeout:4e4,state:'attached'});await p.evaluate(x=>document.querySelector(x).click(),X);await p.waitForSelector('#acf')};
// Samtalen leses fra disken etter at feltet er på plass, så teksten kan komme litt senere.
const harSvar=()=>til(()=>p.evaluate(()=>/Svar nummer 1 er helt/.test(document.body.innerText)),2e4);
const lukkChat=async()=>{await p.keyboard.press('Escape');await vent(400)};
const SIDER=['oversikt','spill','pc-tid','okter','stats','samlekort','jakten','milepaeler','progkort','veien','albumet','challenges','marked','musikk','gacha','snart','penger','snarveier','ytelse','innstillinger'];
const tekster=async()=>{const T={};for(const h of SIDER){await lukkBoks();await p.evaluate(h=>{location.hash=h},h);await vent(1500);T[h]=await p.evaluate(()=>document.getElementById('main').innerText.replace(/[ \u00a0]+/g,' '))}T.chat='';return T};
const ulik=(a,b)=>{const A=a.split('\n').filter(x=>x.trim()),B=b.split('\n').filter(x=>x.trim()),C=new Map;for(const x of A)C.set(x,(C.get(x)||0)+1);const inn=[];for(const x of B)C.get(x)?C.set(x,C.get(x)-1):inn.push(x);return[[...C].flatMap(([x,n])=>Array(n).fill(x)),inn]};
const flat=x=>JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([p],[q])=>p<q?-1:1)):v);
const lagret=async()=>{const t=fs.statSync(DATA).mtimeMs;await til(()=>fs.statSync(DATA).mtimeMs>t,9e4);return J(DATA)};
(async()=>{
  start();await kobl();ok('starter som '+FRA,await D_('v')===FRA,await D_('v'));await vent(2e4);
  const F0=await tekster(),d0=await til(()=>{const d=J(DATA);return Object.keys(d).length>Object.keys(s).length&&d},9e4)||J(DATA);console.log('     felt etter første start:',Object.keys(d0).filter(x=>!(x in s)).join(' '));
  await apneChat();ok('samtalen står der før',await harSvar());await p.fill('#acf','Halvskrevet i samtalen æøå');await vent(1500);await lukkChat();
  if(process.argv[3]==='likt'){ // Bare en omstart av den samme utgaven, for å se hva som endrer seg av seg selv.
    await vent(5e3);for(const r of[1,2]){await b.close().catch(()=>{});try{execFileSync('pkill',['-f','remote-debugging-port='+PORT])}catch{}await vent(12e3);start();await kobl();await vent(2e4);const N=await tekster();for(const h of SIDER){const[u,i]=ulik(F0[h],N[h]);if(u.length||i.length)console.log('     likt '+r,h,JSON.stringify(u).slice(0,400),JSON.stringify(i).slice(0,400))}}process.exit()}
  let sist=d0;const T0=F0;let F=F0;
  for(const v of VEI){
    const før=J(DATA);fs.copyFileSync(path.join(__dirname,'sprang',v+'.json'),path.join(D,'program','levert.json'));const m0=await p.evaluate(()=>window.__merke=Math.random()),pr0=await prosess(),b0=J(path.join(__dirname,'src','bundle.json')),hent=f=>{try{return JSON.parse(J(path.join(D,'program',f)).data)}catch{return b0}},gml=hent('ny.json').v===(await D_('v'))?hent('ny.json'):b0;
    const svar=await D_('check').catch(e=>e.message);ok(v+': MAYA finner utgaven',svar===v,svar);
    await skjul();await D_('check').catch(()=>{});await vent(8e3);// Etter en omstart holder ikke teksten den neste utgaven igjen, for da er den trygt lagret og ikke rørt siden.
    if(v===VEI[0]){ok(v+': vinduet er skjult',await les('synlig:')!=='2',await les('synlig:'));ok(v+': starter ikke på nytt mens noe er halvskrevet',await D_('v').catch(()=>'')===FRA)}
    // Slik du selv gjør det: knappen Update.
    D_('apply').catch(()=>{});await vent(3e3);await b.close().catch(()=>{});
    ok(v+': er i gang',await til(async()=>{await kobl();return await D_('v')===v},12e4),state());await vent(2e4);{const ny=JSON.parse(J(path.join(__dirname,'sprang',v+'.json')).data),bare=Object.keys(ny.files).every(f=>f==='index.html'||ny.files[f]===gml.files[f]);ok(v+': '+(bare?'bare siden er ny, så MAYA starter ikke på nytt':'MAYA starter på nytt'),(await prosess()===pr0)===bare&&await p.evaluate(()=>window.__merke)===undefined);const K=await p.evaluate(()=>window.__kode);if(/window\.__kode=/.test(ny.files['index.html']))ok(v+': koden på siden er den nye',K===v,K)}ok(v+': godkjent av MAYA selv',await til(()=>state().ok===v,6e4),state());
    const d=J(DATA);const E=[...new Set([...Object.keys(før),...Object.keys(d)])].filter(x=>x!=='days'&&flat(før[x])!==flat(d[x]));console.log('     '+v+' endret feltene:',E.map(x=>x+(x in før?x in d?'':' (borte)':' (ny)')+(flat(d[x])||'').length).join(', ')||'ingen');
    const K=[...new Set([...Object.keys(før.days),...Object.keys(d.days)])].filter(x=>flat(før.days[x])!==flat(d.days[x]));ok(v+': hver dag i '+AAR+' år er lik',Object.keys(d.days).length>=365*AAR&&!K.filter(x=>x<k(0)).length,K.map(x=>[x,før.days[x]&&Object.keys(før.days[x]),d.days[x]&&Object.keys(d.days[x]).filter(f=>flat(før.days[x]?.[f])!==flat(d.days[x][f]))]).slice(0,5));
    for(const f of['sess','market','lytt','apps','gacha','ko','links','mcokt','ksett','pausedag','spillelister','topptall','torn','opptak','jakt','off'])if(flat(før[f])!==flat(d[f]))ok(v+': '+f+' er lik',false,[flat(før[f]).slice(0,500),flat(d[f]).slice(0,500)]);
    const N=await tekster();for(const h of SIDER){const[u,i]=ulik(F[h],N[h]);if(u.length||i.length)console.log(`     ${v} ${h}: borte ${JSON.stringify(u).slice(0,700)} nytt ${JSON.stringify(i).slice(0,700)}`)}F=N;
    await apneChat();ok(v+': samtalen og den halvskrevne teksten står der',await harSvar()&&await p.inputValue('#acf')==='Halvskrevet i samtalen æøå',await p.inputValue('#acf'));await lukkChat();sist=d;
  }
  if(process.argv[3]==='tilbake'){const sist=VEI.at(-1),lik=(n,a,b)=>{const K=Object.keys(a.days).filter(x=>x<k(0)&&flat(a.days[x])!==flat(b.days[x])),E=Object.keys(a).filter(x=>x!=='days'&&!(x in b)),U=['sess','market','lytt','apps','gacha','ko','links','ksett','pausedag','spillelister','torn'].filter(f=>flat(a[f])!==flat(b[f]));ok(n+': ingen dager, økter eller felt mangler eller er telt på nytt',!K.length&&!E.length&&!U.length,[K.slice(0,5),E,U])};
    const drep=async()=>{await b.close().catch(()=>{});try{win32?execFileSync('taskkill',['/F','/T','/IM',path.basename(pakket?APP:'electron.exe')],{stdio:'ignore'}):execFileSync('pkill',['-f','remote-debugging-port='+PORT])}catch{}/* MAYA lagrer før den slutter, og slipper ikke til en ny så lenge. */await til(()=>prosess().then(()=>false,()=>true),3e4);await vent(4e3)},P=f=>path.join(D,'program',f);
    // En utgave som ikke kommer i gang: MAYA skal starte som den forrige av seg selv.
    {const d0=J(DATA);fs.copyFileSync(path.join(__dirname,'sprang','feil.json'),P('levert.json'));const v=await D_('check').catch(e=>e.message);ok('en utgave som ikke starter, blir funnet',v&&v!==sist,v);await p.fill('#acf','').catch(()=>{});D_('apply').catch(()=>{});await vent(6e3);await b.close().catch(()=>{});ok('og MAYA starter som den forrige',await til(async()=>{await kobl();return await D_('v')===sist&&state().bad.includes(v)},12e4),state());await vent(1e4);lik('etter en utgave som ikke startet',d0,J(DATA))}
    // Tilbake til den utgaven som er installert, og fram igjen. Det den nye har lagret, skal stå.
    {const d0=J(DATA),G={};for(const f of['ny.json','forrige.json','levert.json'])if(fs.existsSync(P(f)))G[f]=fs.readFileSync(P(f));await drep();for(const f in G)fs.rmSync(P(f));start();await kobl();ok('tilbake til '+FRA,await D_('v')===FRA,await D_('v'));await vent(2e4);await lagret();lik('tilbake på '+FRA,d0,J(DATA));/* Settings åpner på den delen du var på sist, så der er teksten en annen. */const gulv=h=>h==='innstillinger'?40:F0[h].length*.8,N=await tekster();ok('alle sidene viser like mye som før på '+FRA,SIDER.every(h=>N[h].length>gulv(h)),SIDER.filter(h=>N[h].length<=gulv(h)).map(h=>[h,F0[h].length,N[h].length]));
     const d1=J(DATA);await drep();fs.writeFileSync(P('ny.json'),fs.readFileSync(path.join(__dirname,'sprang',sist+'.json')));start();await kobl();ok('fram igjen til '+sist,await D_('v')===sist,await D_('v'));await vent(2e4);lik('fram igjen til '+sist,d1,J(DATA));const M=await tekster();for(const h of SIDER){const[u,i]=ulik(F[h],M[h]);if(u.length||i.length)console.log('     tur og retur '+h+': borte '+JSON.stringify(u).slice(0,500)+' nytt '+JSON.stringify(i).slice(0,500))}}}
  ok('eldre samtale er der også',fs.existsSync(path.join(CM,SID(2)+'.jsonl'))&&/Older chat|Svar nummer 2/.test(await les('aichat:c'+SID(2).slice(-12)).catch(e=>e.message)));
  ok('kopi fra før oppdateringen ligger der',fs.readdirSync(path.join(D,'app')).some(f=>/^data-for-/.test(f)),fs.readdirSync(path.join(D,'app')));ok('ingen annen utgave er lagt bort',state().bad.length===(process.argv[3]==='tilbake'?1:0),state());ok('ingen feil på siden',!FEILE.length,FEILE);
  fs.writeFileSync('sprang-'+(process.argv[3]||'rett')+'.json',JSON.stringify({F,d:J(DATA)}));
  await b.close().catch(()=>{});if(win32)try{execFileSync('taskkill',['/F','/T','/IM',path.basename(pakket?APP:'electron.exe')],{stdio:'ignore'})}catch{}else try{execFileSync('pkill',['-f','remote-debugging-port='+PORT])}catch{}
  console.log(`${ant-feil} ok ${feil} feil`);process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
