// Oppdateringen når noe går galt: full disk, låst fil, nett som ryker, et nett som svarer med sin egen side, to sjekker samtidig, dvale, en side som aldri kommer i gang, og et spill som åpnes midt i.
// Kjør fra program/ etter pakk.js med samme nøkkel, på Linux: ALTMULIG_NOKKEL=<mappe> xvfb-run -a node oppdateringfeil-test.js [navnet på én del]. Delene går side om side, og alt tar rundt ett minutt.
// På Windows går alt unntatt dvale, spill, alltid og tale, for der kan ikke prøven stoppe prosessene eller bytte ut målingen.
const{_electron}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http'),crypto=require('crypto'),{execFileSync,spawn}=require('child_process'),win32=process.platform==='win32',EXE=path.resolve('node_modules/electron/dist/electron'+(win32?'.exe':'')),lib=require('./src/lib.js');
const V0=JSON.parse(fs.readFileSync('src/bundle.json','utf8')).v,opp=n=>V0.replace(/\d+$/,x=>+x+n),J=f=>JSON.parse(fs.readFileSync(f,'utf8')),wait=ms=>new Promise(r=>setTimeout(r,ms)),til=async(f,ms=15e3)=>{for(const t=Date.now();Date.now()-t<ms;await wait(150))try{const v=await f();if(v)return v}catch{}return false};
let feil=0,ant=0;const ok=(n,c,x='')=>{ant++;if(!c)feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':(typeof x==='string'?x:JSON.stringify(x)).slice(0,500))};
const NK=fs.readFileSync(process.env.ALTMULIG_NOKKEL+'/privat.pem'),sign=(v,mut=()=>{})=>{const d=J('src/bundle.json');d.v=v;mut(d.files);const data=JSON.stringify(d);return JSON.stringify({sig:crypto.sign(null,Buffer.from(data),NK).toString('base64'),data})},utg=f=>{try{return lib.open(fs.readFileSync(f,'utf8'))?.v||'ødelagt'}catch{return'borte'}};
const nyKode=F=>{F['core.js']+='\n//ny'};
// Feilene legges i fs i den ekte prosessen. full: filer over 1 MB får ikke plass, og det som rakk å bli skrevet, ligger igjen. laast: bytte av navn på ny.json nektes, som når et antivirus leser filen.
const KROK=`const fs=require('fs');global.__f={full:process.env.PROVE_FULL==='1',laast:0,state:0};if(process.env.PROVE_FRIST){const t=AbortSignal.timeout;AbortSignal.timeout=()=>t.call(AbortSignal,+process.env.PROVE_FRIST)}process.on('unhandledRejection',e=>{(global.__uh=global.__uh||[]).push(String(e))});
const E=(k,m)=>Object.assign(Error(k+': '+m),{code:k}),full=()=>E('ENOSPC','no space left on device'),w=fs.writeFileSync,c=fs.copyFileSync,r=fs.renameSync,o=fs.promises.open;
fs.writeFileSync=(f,d,...a)=>{if(global.__f.full&&d.length>1e6){w(f,String(d).slice(0,1e5));throw full()}return w(f,d,...a)};
fs.copyFileSync=(a,b,...x)=>{if(global.__f.full&&fs.statSync(a).size>1e6){w(b,fs.readFileSync(a).subarray(0,1e5));throw full()}return c(a,b,...x)};
fs.renameSync=(a,b)=>{if(global.__f.laast&&/ny\\.json$/.test(b)){global.__f.laast--;throw E('EPERM','operation not permitted')}if(global.__f.state&&/state\\.json$/.test(b)){global.__f.state--;throw E('EPERM','operation not permitted')}return r(a,b)};
fs.promises.open=async(f,m,...a)=>{const h=await o(f,m,...a),s=h.writeFile.bind(h);if(m==='w')h.writeFile=async d=>{if(global.__f.full&&d.length>1e6){await s(String(d).slice(0,1e5));throw full()}return s(d)};return h};`;
const DELER={
 async disk(M){
  M.legg('ny.json',sign(opp(1)));M.legg('forrige.json',sign(V0.replace(/\d+$/,x=>+x+0)));M.tilstand({ok:opp(1),data:opp(1),auto:false});const{a,p}=await M.start();await til(()=>M.ver(p));M.svar=sign(opp(2));
  await a.evaluate(()=>{global.__f.full=true});const s=await M.sjekk(p);ok('full disk: du får vite det når du spør',/ENOSPC/.test(s),s);
  ok('full disk: utgaven som kjører, og den forrige, er hele',utg(M.P+'ny.json')===opp(1)&&utg(M.P+'forrige.json')===V0,[utg(M.P+'ny.json'),utg(M.P+'forrige.json')]);ok('full disk: ingen halv fil ligger igjen',!fs.readdirSync(M.P).some(n=>/\.tmp$/.test(n)),fs.readdirSync(M.P));
  await a.evaluate(()=>{global.__f.full=false});const t=await M.sjekk(p);ok('når det er plass igjen, hentes den samme utgaven uten omstart',t===opp(2)&&utg(M.P+'ny.json')===opp(2)&&utg(M.P+'forrige.json')===opp(1),[t,utg(M.P+'ny.json'),utg(M.P+'forrige.json')]);
  ok('full disk: ingen feil uten svar',!(await a.evaluate(()=>global.__uh)),await a.evaluate(()=>global.__uh));
 },
 async laast(M){
  M.legg('ny.json',sign(opp(1)));M.tilstand({ok:opp(1),data:opp(1),auto:false});const{a,p}=await M.start();await til(()=>M.ver(p));M.svar=sign(opp(2));await a.evaluate(()=>{global.__f.laast=2});await M.sjekk(p);
  ok('låst fil: MAYA har fortsatt en hel utgave å starte fra',[utg(M.P+'ny.json'),utg(M.P+'forrige.json')].includes(opp(1)),[utg(M.P+'ny.json'),utg(M.P+'forrige.json')]);await a.evaluate(()=>{global.__f.laast=0});const t=await M.sjekk(p);ok('låst fil: neste sjekk tar den i bruk',t===opp(2)&&utg(M.P+'ny.json')===opp(2)&&utg(M.P+'forrige.json')===opp(1),[t,utg(M.P+'ny.json'),utg(M.P+'forrige.json')]);
 },
 async nett(M){
  M.tilstand({ok:V0,data:V0,auto:false});const{p}=await M.start();await til(()=>M.ver(p));M.svar=sign(opp(1));M.kutt=true;let s=await M.sjekk(p);ok('nettet ryker midt i: ingenting er lagret',/^FEIL/.test(s)&&!fs.existsSync(M.P+'ny.json'),s);M.kutt=false;
  const ekte=M.svar;M.svar='<!DOCTYPE html><title>Hotel wifi</title>Please log in';s=await M.sjekk(p);ok('et nett som svarer med sin egen side, er ikke «du har den nyeste»',/^FEIL/.test(s),s);s=await M.sjekk(p);ok('heller ikke når du spør en gang til',/^FEIL/.test(s),s);
  M.svar=ekte;s=await M.sjekk(p);ok('og når nettet er tilbake, hentes utgaven',s===opp(1)&&utg(M.P+'ny.json')===opp(1),s);
 },
 async samtidig(M){
  M.tilstand({ok:V0,data:V0,auto:false});const{p}=await M.start();await til(()=>M.ver(p));M.svar=[sign(opp(1)),sign(opp(2))];M.sinke=600;const n=M.spurt,S=await Promise.all([M.sjekk(p),M.sjekk(p)]);
  ok('to sjekker samtidig: begge får det samme svaret',S[0]===S[1]&&S[0]===opp(1),S);ok('og bare én fil hentes',M.spurt-n===1,M.spurt-n);ok('filen på disken er den som er klar',utg(M.P+'ny.json')===S[0],[utg(M.P+'ny.json'),S]);
  ok('legges en ny ut rett etter, hentes den også',await M.sjekk(p)===opp(2)&&utg(M.P+'ny.json')===opp(2),utg(M.P+'ny.json'));
 },
 async likt(M){
  M.tilstand({ok:V0,data:V0,auto:false});const{p}=await M.start();await til(()=>M.ver(p));M.svar=sign(opp(1));M.sinke=600;const S=await Promise.all([M.sjekk(p),M.sjekk(p)]);ok('spør du mens den samme hentes, sier MAYA ikke at du har den nyeste',S.every(x=>x===opp(1)),S);
 },
 async to(M){
  // To MAYA på de samme tallene. Den andre skal bare vise den første. Og er utgaven den samme som sist, sendes ikke hele filen en gang til.
  M.tilstand({ok:V0,data:V0,auto:false});M.svar=sign(opp(1));const{p}=await M.start();await til(()=>M.ver(p));const h=M.hoved();spawn(EXE,['--no-sandbox','-r',M.H+'/krok.js','src/main.js'],{stdio:'ignore',env:{...process.env,ALTMULIG_HOME:M.H,ALTMULIG_PS:M.H+'/tom.sh'}});await wait(4e3);
  ok('to MAYA samtidig: bare den første blir igjen',M.hoved().join()===h.join()&&h.length===1,[h,M.hoved()]);await M.sjekk(p);const n=M.sendt;await M.sjekk(p);ok('den samme filen sendes ikke på nytt',n>0&&M.sendt===n,[n,M.sendt]);
 },
 async dvale(M){
  // Siden bruker tre sekunder på å starte, og PC-en sover fra like etter byttet.
  const{p}=await M.start(['--skjult']);await til(()=>M.ver(p));await M.fri(p);M.svar=sign(opp(1),F=>{F['index.html']=F['index.html'].replace('<script type="module">',x=>'<script>{const t=Date.now();while(Date.now()-t<3e3);}</script>'+x)});
  M.sjekk(p);ok('dvale: byttet er i gang',await til(()=>M.state().data===opp(1)),M.state());const P=M.pids();for(const q of P)process.kill(q,'SIGSTOP');await wait(33e3);for(const q of P)process.kill(q,'SIGCONT');
  await wait(7e3);ok('dvale midt i byttet: utgaven er i bruk, og ikke lagt bort',M.state().ok===opp(1)&&!M.state().bad.includes(opp(1)),M.state());
 },
 async dod(M){
  // Ny kode krever omstart, og siden i den kommer aldri i gang.
  M.env.ALTMULIG_VAKT='5';M.legg('ny.json',sign(opp(1),F=>{nyKode(F);F['index.html']='<!DOCTYPE html><h1>x</h1><script>throw Error("ødelagt")</script>'}));M.tilstand({ok:V0,data:V0});await M.start();
  ok('en side som aldri kommer i gang etter omstart: utgaven legges bort',await til(()=>M.state().bad.includes(opp(1)),4e4),M.state());ok('og MAYA går igjen på den forrige',await til(()=>M.state().data===V0&&M.hoved().length===1,1e4),[M.state(),M.hoved()]);
 },
 async spill(M){
  // Spillet er åpent før MAYA starter, og målingen kommer først etter noen sekunder.
  M.env.ALTMULIG_PS=M.H+'/spill.sh';M.svar=sign(opp(1));const{p}=await M.start(['--skjult']);await wait(9e3);ok('spillet er sett',/counter-strike/i.test(await p.textContent('#stat')),await p.textContent('#stat'));ok('spill åpent når MAYA starter: ingenting hentes',M.spurt===0,M.spurt);
 },
 async mens(M){
  // Lagringen før byttet tar litt over et sekund, og spillet åpnes imens. Målingen er av, ellers sier den ekte på Windows at ingen spill er åpne.
  {const f=M.D+'app/data.json',d=J(f);d.off=true;fs.writeFileSync(f,JSON.stringify(d))}
  const{a,p}=await M.start(['--skjult']);await til(()=>M.ver(p));await M.fri(p);await a.evaluate(({ipcMain})=>{const e=ipcMain.emit;ipcMain.emit=function(n,...x){if(n!=='avsluttet')return e.call(this,n,...x);setTimeout(()=>e.call(this,n,...x),1200);return true}});M.svar=sign(opp(1));await M.sjekk(p);
  await wait(300);await p.evaluate(()=>claude.use('desktop').then(d=>d.fs.writeFile('spiller:','1')));await wait(4e3);ok('spillet åpnes mens MAYA lagrer: byttet venter',await M.ver(p)===V0,await M.ver(p));await M.fri(p);ok('og skjer når spillet er lukket',await til(async()=>await M.ver(p)===opp(1),12e3),await M.ver(p));
 },
 async tale(M){
  // Snakker du inn en melding, bytter ikke MAYA utgave av seg selv, for da ble det du sa borte. Lukkes vinduet, slås mikrofonen av. Modellen og programmet er liksom.
  const T=M.D+'tale/',sha=b=>crypto.createHash('sha256').update(b).digest('hex'),F={'stille.bin':'stille','norsk.bin':'norsk','whisper-cli.exe':'motor'},deler=Object.entries(F).slice(0,2).map(([f,b])=>({f,b:b.length,sha:sha(b),url:'http://127.0.0.1:9/'+f}));fs.mkdirSync(T,{recursive:true});for(const n in F)fs.writeFileSync(T+n,F[n]);fs.writeFileSync(T+'klar.json',JSON.stringify({u:deler.map(x=>x.sha.slice(0,12)).join('-')}));
  fs.writeFileSync(M.H+'/tale.sh','#!/bin/sh\ncat >/dev/null\necho Hei fra proven\n',{mode:0o755});fs.appendFileSync(M.H+'/krok.js',`\nglobal.__tale=${JSON.stringify({deler,exe:M.H+'/tale.sh'})};for(const x of['use-fake-device-for-media-stream','use-fake-ui-for-media-stream'])require('electron').app.commandLine.appendSwitch(x);`);
  {const f=M.D+'app/data.json',d=J(f);d.off=true;fs.writeFileSync(f,JSON.stringify(d))}
  const{a,p}=await M.start(),skriv=(f,t='')=>p.evaluate(([f,t])=>claude.use('desktop').then(d=>d.fs.writeFile(f,t)),[f,t]),paa=()=>p.evaluate(()=>document.querySelector('#nyo .tak')?.getAttribute('aria-pressed')==='true');await til(()=>M.ver(p));await M.fri(p);
  await p.evaluate(()=>location.hash='ai');await til(()=>p.evaluate(()=>{document.querySelector('#aiveny,[data-do=aiveny]').click();return!!document.getElementById('nyf')}));if(await p.evaluate(()=>document.getElementById('dlg').open))await p.click('#dlg [data-do=close]');await p.evaluate(()=>{const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);window.__s=[];navigator.mediaDevices.getUserMedia=async o=>{const s=await g(o);__s.push(s);return s}});
  await p.click('#nyo .tak');ok('mikrofonen er på',await til(paa),await p.textContent('#msg'));await wait(2500);await a.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].close());ok('vinduet lukkes: mikrofonen slås av',await til(()=>p.evaluate(()=>__s.every(s=>s.getTracks().every(t=>t.readyState==='ended'))),5e3));ok('og det du sa, står i feltet',await til(()=>p.evaluate(()=>/Hei fra proven/.test(document.getElementById('nyf').value)),8e3),await p.evaluate(()=>document.getElementById('nyf').value));
  // Et utkast holder også utgaven tilbake, så feltet tømmes først.
  await p.evaluate(()=>{const f=document.getElementById('nyf');f.value='';f.dispatchEvent(new Event('input',{bubbles:true}))});await wait(1500);
  ok('klar til å snakke igjen',await skriv('talestart:')==='ok');M.svar=sign(opp(1));await M.sjekk(p);await M.fri(p);await wait(3e3);ok('ny utgave mens du snakker: den venter',await M.ver(p)===V0,await M.ver(p));await p.reload();await til(()=>M.ver(p));await M.fri(p);ok('og kommer når ingen snakker lenger',await til(async()=>await M.ver(p)===opp(1),15e3),await M.ver(p));
 },
 async kopi(M){
  // Ny utgave, og kopien av tallene får ikke plass.
  M.legg('ny.json',sign(opp(1),nyKode));M.tilstand({ok:V0,data:V0});const d=J(M.D+'app/data.json');d.fyll='x'.repeat(2e6);fs.writeFileSync(M.D+'app/data.json',JSON.stringify(d));M.env.PROVE_FULL='1';let{a}=await M.start();const f=M.D+'app/data-for-'+opp(1)+'.json',halve=()=>fs.readdirSync(M.D+'app').filter(n=>/^data-for-/.test(n)&&(()=>{try{J(M.D+'app/'+n);return false}catch{return true}})());
  await til(()=>M.state().ok===opp(1));ok('full disk ved start: ingen halv kopi av tallene',!halve().length,halve());await M.lukk(a);M.env.PROVE_FULL='';fs.writeFileSync(f+'.tmp','halv');fs.writeFileSync(M.P+'ny.json.tmp','halv');({a}=await M.start());ok('neste gang er det plass, og kopien er hel',await til(()=>J(f).days['2026-12-25'].a.Valheim===90),fs.readdirSync(M.D+'app'));ok('halve filer fra et strømbrudd er ryddet',!fs.existsSync(f+'.tmp')&&!fs.existsSync(M.P+'ny.json.tmp'));
 },
 async stille(M){
  // Tjeneren sender halve filen og blir så stille uten å legge på.
  M.env.PROVE_FRIST='3000';M.tilstand({ok:V0,data:V0,auto:false});const{p}=await M.start();await til(()=>M.ver(p));M.svar=sign(opp(1));M.stopp=true;const s=await Promise.race([M.sjekk(p),wait(2e4).then(()=>'henger')]);ok('nettet blir stille midt i filen: sjekken gir seg',/^FEIL/.test(s),s);
  M.stopp=false;const t=await Promise.race([M.sjekk(p),wait(2e4).then(()=>'henger')]);ok('og den neste sjekken henter utgaven',t===opp(1),t);
 },
 async alltid(M){
  // Et spill som alltid er åpent, også når MAYA starter. Siste vellykkede sjekk er to døgn gammel.
  M.env.ALTMULIG_PS=M.H+'/spill.sh';M.svar=sign(opp(1),nyKode);M.tilstand({ok:V0,data:V0,spurt:Date.now()-1728e5});const{a,p}=await M.start(['--skjult']);await wait(8e3);ok('spillet er foran: ingenting hentes, uansett hvor lenge siden det er',M.spurt===0&&/counter-strike/i.test(await p.textContent('#stat')),[M.spurt,await p.textContent('#stat')]);
  await p.evaluate(()=>claude.use('desktop').then(d=>d.fs.writeFile('spiller:','2')));await a.evaluate(({BrowserWindow})=>{BrowserWindow.getAllWindows()[0].emit('focus')});
  ok('spill som alltid er åpent, men bak et annet vindu: utgaven hentes når det er lenge siden sist',await til(()=>utg(M.P+'ny.json')===opp(1),2e4),[utg(M.P+'ny.json'),M.spurt]);await wait(3e3);ok('men MAYA starter ikke på nytt midt i spillet',await M.ver(p)===V0,await M.ver(p));
 },
 async kjerne(M){
  // Hovedprogrammet i den nye utgaven stopper før vinduet er laget. Da finnes det verken vindu eller ikon å trykke på.
  M.env.ALTMULIG_VAKT='4';M.legg('ny.json',sign(opp(1),F=>{F['core.js']=F['core.js'].replace('win=new BrowserWindow(','throw Error("ødelagt");win=new BrowserWindow(')}));M.tilstand({ok:V0,data:V0});M.start().catch(()=>{});
  ok('et hovedprogram som stopper før vinduet er laget: utgaven legges bort',await til(()=>M.state().bad.includes(opp(1)),4e4),[M.state(),M.hoved()]);ok('og MAYA går igjen på den forrige',await til(()=>M.state().data===V0&&M.hoved().length===1,1e4),[M.state(),M.hoved()]);
 },
 async vakt(M){
  // Siden i den nye utgaven kommer aldri i gang, og state.json er låst akkurat når vakten går ut.
  M.env.ALTMULIG_VAKT='5';const{a,p}=await M.start(['--skjult']);await til(()=>M.ver(p));await til(()=>M.state().ok===V0);await M.fri(p);M.svar=sign(opp(1),F=>{F['index.html']='<!DOCTYPE html><h1>x</h1><script>throw Error("ødelagt")</script>'});const h=M.hoved()[0];M.sjekk(p);await til(()=>M.state().data===opp(1));await a.evaluate(()=>{global.__f.state=1});
  ok('låst state.json når vakten går ut: MAYA kommer seg videre',await til(()=>M.hoved().length===1&&M.hoved()[0]!==h,2e4),[M.state(),M.hoved(),h]);ok('og ender på den som virker',await til(()=>M.state().bad.includes(opp(1))&&M.state().data===V0,4e4),M.state());
 },
 async treg(M){
  // En god utgave, men PC-en er så opptatt at siden bruker lengre tid enn vakten den første gangen.
  const{p}=await M.start(['--skjult']);await til(()=>M.ver(p));await M.fri(p);M.svar=sign(opp(1),F=>{F['index.html']=F['index.html'].replace('<script type="module">',x=>'<script>while(Date.now()<'+(Date.now()+34e3)+');</script>'+x)});M.sjekk(p);
  ok('treg side én gang: den gode utgaven er i bruk',await til(()=>M.state().ok===opp(1),7e4),M.state());ok('og er ikke lagt bort',!M.state().bad.includes(opp(1)),M.state());
 },
 async uten(M){
  // En utgave som har virket før, får ikke lenger laget vinduet. Den kan ikke gå tilbake, men skal finne en ny utgave selv.
  M.legg('ny.json',sign(opp(1),F=>{F['core.js']=F['core.js'].replace('win=new BrowserWindow(','throw Error("ødelagt");win=new BrowserWindow(')}));M.tilstand({ok:opp(1),data:opp(1)});M.svar=sign(opp(2),nyKode);M.start().catch(()=>{});
  ok('uten vindu: den nye utgaven hentes og startes',await til(()=>M.state().ok===opp(2),4e4),M.state());
 },
 async siden(M){
  // En utgave som har virket før, får en død side. Vinduet er skjult, og en ny utgave ligger ute.
  M.legg('ny.json',sign(opp(1),F=>{F['index.html']='<!DOCTYPE html><h1>x</h1><script>throw Error("ødelagt")</script>'}));M.tilstand({ok:opp(1),data:opp(1)});M.svar=sign(opp(2),nyKode);const{a}=await M.start(['--skjult']);await til(()=>utg(M.P+'ny.json')===opp(2));await a.evaluate(()=>{process.uptime=()=>999});
  for(let i=0;i<4&&M.state().ok!==opp(2);i++){await a.evaluate(({BrowserWindow})=>{BrowserWindow.getAllWindows()[0].emit('blur')}).catch(()=>{});await wait(4e3)}ok('død side: den nye utgaven tas i bruk etter tre forsøk',await til(()=>M.state().ok===opp(2),2e4),M.state());
 },
 async redning(M){
  // Alt har gått galt. Så legges en installasjonsfil med samme eller nyere utgave inn oppå. Den bytter bare den innebygde, ny.json og state.json blir liggende.
  M.legg('ny.json',sign(V0,F=>{F['core.js']='throw Error("ødelagt")'}));M.legg('forrige.json',sign(V0,F=>{F['core.js']='throw Error("ødelagt")'}));M.tilstand({ok:V0,data:V0,bad:[V0],trying:V0,tries:2});const{p}=await M.start();ok('installasjonsfilen med samme nummer: MAYA starter fra den',await til(()=>M.ver(p))===V0,M.state());
  M.svar=sign(opp(1));ok('og kan hente nye utgaver igjen',await M.sjekk(p)===opp(1),M.state());
 },
 async mellom(M){
  // MAYA ble stoppet mellom de to flyttingene: ny.json er borte, og utgaven som kjørte, ligger i forrige.json.
  M.legg('forrige.json',sign(opp(1)));M.legg('ny.json.tmp',sign(opp(2)));M.tilstand({ok:opp(1),data:opp(1),auto:false});M.svar=sign(opp(2));const{p}=await M.start();ok('stoppet mellom flyttingene: MAYA starter fra den samme utgaven',await til(()=>M.ver(p))===opp(1));ok('og den nye hentes igjen',await M.sjekk(p)===opp(2)&&utg(M.P+'ny.json')===opp(2)&&utg(M.P+'forrige.json')===opp(1),[utg(M.P+'ny.json'),utg(M.P+'forrige.json')]);
 },
 async chat(M){
  // En AI-chat jobber når du trykker på Update (Mathias 1.1.2027: oppdateringen til 0.211.0 stoppet tre). Programmet som kjører, sier at en chat jobber så lenge global.__chat er satt.
  const jobber=F=>{F['aichat.js']=F['aichat.js'].replace('opptatt:()=>nyVenter','opptatt:()=>!!global.__chat||nyVenter')};
  M.legg('ny.json',sign(opp(1),jobber));M.tilstand({ok:opp(1),data:opp(1)});M.svar=sign(opp(2),nyKode);const{a,p}=await M.start();await til(()=>M.ver(p));await M.fri(p);/* Siden tar ikke imot beskjeder før tallene er lest. */await wait(5e3);await a.evaluate(()=>{global.__chat=true});await M.sjekk(p);const h=M.hoved().join(),trykk=()=>p.evaluate(()=>{claude.use('desktop').then(d=>d.own.apply())}).catch(()=>{});
  await trykk();await wait(7e3);ok('en chat jobber: Update starter ikke MAYA på nytt',M.hoved().join()===h&&await M.ver(p)===opp(1),[h,M.hoved(),await M.ver(p)]);ok('og MAYA sier hvorfor, med et valg',await p.evaluate(()=>/AI chats are done/.test(document.getElementById('msg').textContent)&&document.getElementById('undo').textContent==='Update now anyway'),await p.textContent('#msg').catch(()=>''));
  await a.evaluate(()=>{global.__chat=false}).catch(()=>{});ok('når chatten er ferdig, kommer utgaven av seg selv',await til(()=>M.state().ok===opp(2)&&M.hoved().length===1&&M.hoved().join()!==h,25e3),[M.state(),M.hoved(),h]);
 },
 async trass(M){
  const jobber=F=>{F['aichat.js']=F['aichat.js'].replace('opptatt:()=>nyVenter','opptatt:()=>!!global.__chat||nyVenter')};
  M.legg('ny.json',sign(opp(1),jobber));M.tilstand({ok:opp(1),data:opp(1)});M.svar=sign(opp(2),nyKode);const{a,p}=await M.start();await til(()=>M.ver(p));await M.fri(p);/* Siden tar ikke imot beskjeder før tallene er lest. */await wait(5e3);await a.evaluate(()=>{global.__chat=true});await M.sjekk(p);const h=M.hoved().join();
  await p.evaluate(()=>{claude.use('desktop').then(d=>d.own.apply())});await til(()=>p.evaluate(()=>document.getElementById('undo').textContent==='Update now anyway'));ok('trykket venter først',M.hoved().join()===h,M.hoved());await p.click('#undo').catch(()=>{});
  ok('«Update now anyway»: MAYA oppdateres selv om en chat jobber',await til(()=>M.state().ok===opp(2)&&M.hoved().length===1&&M.hoved().join()!==h,25e3),[M.state(),M.hoved(),h]);
 },
 async avslutt(M){
  const jobber=F=>{F['aichat.js']=F['aichat.js'].replace('opptatt:()=>nyVenter','opptatt:()=>!!global.__chat||nyVenter')};
  M.legg('ny.json',sign(opp(1),jobber));M.tilstand({ok:opp(1),data:opp(1),auto:false});fs.appendFileSync(M.H+'/krok.js',`\n{const e=require('electron'),b=e.Menu.buildFromTemplate;e.Menu.buildFromTemplate=t=>{if(t.some(x=>x.label==='Quit'))global.__meny=t;return b.call(e.Menu,t)};e.dialog.showMessageBox=async(...x)=>{global.__spurt=(global.__spurt||0)+1;return{response:global.__svar||0}}}`);
  const{a,p}=await M.start();await til(()=>M.ver(p));await a.evaluate(()=>{global.__chat=true});const quit=()=>a.evaluate(()=>{global.__meny.find(x=>x.label==='Quit').click()}).catch(()=>{});
  await quit();await wait(4e3);ok('Quit mens en chat jobber: MAYA spør, og blir stående når du ombestemmer deg',M.hoved().length===1&&await a.evaluate(()=>global.__spurt)===1,M.hoved());await a.evaluate(()=>{global.__svar=1});await quit();ok('og avslutter når du sier det',await til(()=>!M.hoved().length,12e3),M.hoved());
 },
 async tomt(M){
  // Rester fra en krasj: tom state.json, tom ny.json og en halv forrige.json.
  M.legg('state.json','');M.legg('ny.json','');M.legg('forrige.json',sign(opp(1)).slice(0,5e5));const{p}=await M.start();ok('tomme og halve filer: MAYA starter fra den innebygde',await til(()=>M.ver(p))===V0);M.svar=sign(opp(2));ok('og henter den nyeste',await M.sjekk(p)===opp(2)&&utg(M.P+'ny.json')===opp(2),utg(M.P+'ny.json'));
 }};
async function kjor(navn){
  const H=fs.mkdtempSync(path.join(os.tmpdir(),'oppfeil-'+navn+'-')),D=H+'/AppData/Local/AltMulig/',M={H,D,P:D+'program/',svar:'',kutt:false,sinke:0,spurt:0,sendt:0,env:{}};fs.mkdirSync(D+'app',{recursive:true});fs.mkdirSync(M.P);
  fs.writeFileSync(D+'app/data.json',JSON.stringify({v:1,days:{'2026-12-25':{a:{Valheim:90},h:Array(24).fill(0),ai:[]}},sess:[],apps:{Valheim:{c:'Spill'}},imported:true}));fs.writeFileSync(H+'/krok.js',KROK);fs.writeFileSync(H+'/tom.sh','#!/bin/sh\nexec sleep 999\n',{mode:0o755});
  fs.writeFileSync(H+'/spill.sh','#!/bin/sh\nsleep 1\nwhile true; do node -e \'console.log(Buffer.from(JSON.stringify({k:"t",n:"cs2",p:"",d:"",t:"",i:0})).toString("base64"))\'; sleep 1; done\n',{mode:0o755});
  const srv=http.createServer(async(q,r)=>{M.spurt++;let s=M.svar;if(Array.isArray(s)){s=M.svar[0];if(M.svar.length>1)M.svar=M.svar.slice(1)}if(M.sinke)await wait(M.sinke);if(!s){r.statusCode=404;return r.end()}const b=Buffer.from(s),e='"'+crypto.createHash('md5').update(b).digest('hex')+'"';r.setHeader('etag',e);if(q.headers['if-none-match']===e){r.statusCode=304;return r.end()}M.sendt++;r.setHeader('content-length',b.length);if(M.stopp)return r.write(b.subarray(0,b.length>>1));if(M.kutt){r.write(b.subarray(0,b.length>>1));await wait(200);return r.destroy()}r.end(b)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));
  M.legg=(n,s)=>fs.writeFileSync(M.P+n,s);M.tilstand=o=>M.legg('state.json',JSON.stringify({bad:[],...o}));M.state=()=>J(M.P+'state.json');
  // Alle prosessene til denne delen, og bare hovedprosessen.
  const liste=()=>(win32?execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',"Get-CimInstance Win32_Process -Filter \"Name='electron.exe'\" | ForEach-Object { \"$($_.ProcessId) $($_.CommandLine)\" }"]):execFileSync('ps',['-eo','pid,args'])).toString().split('\n').map(l=>l.trim()).filter(l=>l.includes(path.basename(H))&&l.includes('electron')&&!/^\d+ ps /.test(l)),id=l=>+l.split(' ')[0];
  M.pids=()=>liste().map(id);M.hoved=()=>liste().filter(l=>l.includes('krok.js')&&!l.includes('--type')).map(id);
  M.start=async(A=[])=>{const a=await _electron.launch({executablePath:EXE,args:['--no-sandbox','-r',H+'/krok.js','src/main.js',...A],env:{...process.env,ALTMULIG_HOME:H,ALTMULIG_PS:H+'/tom.sh',ALTMULIG_NETT:'http://127.0.0.1:9',ALTMULIG_STEAMAPI:'http://127.0.0.1:9',ALTMULIG_URL:`http://127.0.0.1:${srv.address().port}/x`,...M.env}});return{a,p:await a.firstWindow()}};
  M.ver=p=>p.evaluate(()=>claude.use('desktop').then(d=>d.own.version)).catch(()=>'');M.sjekk=p=>p.evaluate(()=>claude.use('desktop').then(d=>d.own.check()).then(v=>v||'nyeste',e=>'FEIL '+e.message)).catch(()=>'siden ble byttet');M.fri=p=>p.evaluate(()=>claude.use('desktop').then(d=>d.fs.writeFile('spiller:','')));M.lukk=async a=>{a.evaluate(({app})=>app.quit()).catch(()=>{});if(!await til(()=>!M.hoved().length,12e3))throw Error('MAYA ble ikke lukket')};
  try{await DELER[navn](M)}catch(e){ok(navn+' krasjet',false,e.stack)}for(const q of M.pids())try{process.kill(q,'SIGKILL')}catch{}srv.closeAllConnections();srv.close();await wait(500);try{fs.rmSync(H,{recursive:true,force:true,maxRetries:5})}catch{}
}
(async()=>{const N=process.argv[2]?[process.argv[2]]:Object.keys(DELER).filter(n=>!win32||!['dvale','spill','alltid','tale'].includes(n)),K=[...N];await Promise.all([1,2,3,4].map(async()=>{while(K.length)await kjor(K.shift())}));console.log(ant-feil,'ok',feil,'feil');process.exit(feil?1:0)})();
