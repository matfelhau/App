// Kan MAYA fortsatt hente utgaver etter denne? Den forrige utgaven henter den nye, og den nye henter så tre liksomutgaver: bare siden, ny kode med omstart, og siden igjen. Til slutt én den finner helt selv.
// Bruk: node videre-test.js <program-mappen til den nye> <program-mappen til den forrige> [skjult|synlig]. Innholdet signeres på nytt med en nøkkel som bare finnes i prøven. Alt er oppdiktet.
const{_electron}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http'),crypto=require('crypto'),{execFileSync}=require('child_process');
const[NY,GML]=process.argv.slice(2,4).map(x=>path.resolve(x)),win32=process.platform==='win32',EXE=NY+'/node_modules/electron/dist/electron'+(win32?'.exe':''),J=f=>JSON.parse(fs.readFileSync(f,'utf8')),wait=ms=>new Promise(r=>setTimeout(r,ms));
const til=async(f,ms)=>{for(const t=Date.now();Date.now()-t<ms;await wait(400))try{const v=await f();if(v)return v}catch{}return false};let feil=0;const ok=(n,c,x='')=>{if(!c)feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':JSON.stringify(x))};
const K=crypto.generateKeyPairSync('ed25519'),INN=J(NY+'/../oppdatering.json').data,V=JSON.parse(INN).v,G=J(GML+'/src/bundle.json').v,opp=n=>V.replace(/(\d+)\.(\d+)$/,(_,a)=>+a+n+'.0');
const sign=(v,mut=()=>{})=>{const d=JSON.parse(INN);d.v=v;mut(d.files);const data=JSON.stringify(d);return JSON.stringify({sig:crypto.sign(null,Buffer.from(data),K.privateKey).toString('base64'),data})};
const side=n=>F=>{F['index.html']=F['index.html'].replace('<body','<body data-prove="'+n+'"')},kode=n=>F=>{side(n)(F);F['core.js']+='\n//ny '+n};
const DATA=()=>{const days={};for(let i=1;i<700;i++){const a={Valheim:30+i%50};for(let j=0;j<20;j++)a['Program '+j]=10+j/8;days[new Date(Date.now()-(i+1)*864e5).toISOString().slice(0,10)]={a,h:Array(24).fill(1.25),ai:[]}}return{v:1,days,sess:[{n:'Valheim',s:Date.now()-2e10,e:Date.now()-2e10+36e5,m:60}],apps:{Valheim:{c:'Spill'}},imported:true}};
async function kjor(skjult){
  console.log('--- '+(skjult?'lukket til skuffen':'åpent vindu'));
  const H=fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()),'videre-')),D=H+'/AppData/Local/AltMulig/',P=D+'program/',A=H+'/prog';fs.mkdirSync(D+'app',{recursive:true});fs.mkdirSync(P);fs.cpSync(GML+'/src',A+'/src',{recursive:true});fs.copyFileSync(GML+'/package.json',A+'/package.json');fs.writeFileSync(A+'/src/offentlig.pem',K.publicKey.export({type:'spki',format:'pem'}));
  const før=DATA();fs.writeFileSync(D+'app/data.json',JSON.stringify(før));fs.writeFileSync(H+'/tom.sh','#!/bin/sh\nexec sleep 9999\n',{mode:0o755});let svar='',spurt=0;
  const srv=http.createServer((q,r)=>{spurt++;if(!svar){r.statusCode=404;return r.end()}r.end(svar)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));
  const liste=()=>(win32?execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',"Get-CimInstance Win32_Process -Filter \"Name='electron.exe'\" | ForEach-Object { \"$($_.ProcessId) $($_.CommandLine)\" }"]):execFileSync('ps',['-eo','pid,args'])).toString().split('\n').map(l=>l.trim()).filter(l=>l.includes(path.basename(H))&&l.includes('electron')&&!/^\d+ ps /.test(l)),hoved=()=>liste().filter(l=>!l.includes('--type')&&l.includes('main.js')).map(l=>+l.split(' ')[0]);
  const st=()=>J(P+'state.json'),utg=f=>{try{return JSON.parse(J(P+f).data).v}catch{return'borte'}},naa=()=>[st(),utg('ny.json'),utg('forrige.json'),hoved(),spurt];
  const env={...process.env,CLAUDE_CONFIG_DIR:'',CODEX_HOME:'',ALTMULIG_HOME:H,ALTMULIG_PS:H+'/tom.sh',ALTMULIG_NETT:'http://127.0.0.1:9',ALTMULIG_STEAMAPI:'http://127.0.0.1:9',ALTMULIG_URL:`http://127.0.0.1:${srv.address().port}/x`};
  const start=async()=>{const a=await _electron.launch({executablePath:EXE,args:['--no-sandbox',A+'/src/main.js',...(skjult?['--skjult']:[])],env,timeout:6e4}),p=await a.firstWindow();p.on('pageerror',e=>ok('ingen feil på siden',false,e.message));return{a,p}};
  const lukk=async a=>{a.evaluate(({app})=>app.quit()).catch(()=>{});if(!await til(()=>!hoved().length,2e4))throw Error('MAYA ble ikke lukket')},sjekk=p=>p.evaluate(()=>claude.use('desktop').then(d=>d.own.check())).catch(e=>'svar: '+e.message.slice(0,80)),trykk=p=>p.evaluate(()=>claude.use('desktop').then(d=>d.own.apply())).catch(()=>{}),ver=p=>p.evaluate(()=>claude.use('desktop').then(d=>d.own.version)).catch(()=>'');
  try{
    let{a,p}=await start();ok('starter på '+G,await til(async()=>await ver(p)===G&&st().ok!==undefined||await ver(p)===G,3e4),await ver(p));await wait(6e3);let pid=hoved();ok('én MAYA går',pid.length===1,pid);
    // Den forrige henter den nye. Den har ny kode, så MAYA starter på nytt. Synlig vindu: ved å trykke på Update.
    svar=sign(V);const s=await sjekk(p);if(!skjult){ok(V+' er hentet, og venter på deg',s===V&&utg('ny.json')===V,[s,naa()]);await trykk(p)}
    ok(G+' til '+V+': i bruk etter en omstart',await til(()=>st().ok===V&&hoved().length===1&&hoved()[0]!==pid[0],4e5),naa());await wait(8e3);
    // Den er startet av seg selv og er ikke styrt av prøven. Lukk den, og start slik du ville gjort. Alt under er koden i den nye utgaven.
    for(const q of hoved())process.kill(q);await til(()=>!hoved().length,1e4);svar=sign(V);({a,p}=await start());ok(V+' starter igjen',await til(async()=>await ver(p)===V,3e4),[await ver(p),naa()]);await wait(6e3);pid=hoved();
    svar=sign(opp(1),side(1));await sjekk(p);if(!skjult)await trykk(p);
    ok(V+' til '+opp(1)+': bare siden byttes',await til(async()=>st().ok===opp(1)&&await p.evaluate(()=>document.body.dataset.prove)==='1',4e4),naa());ok('uten omstart',hoved().join()===pid.join(),[pid,hoved()]);ok('og den forrige er tatt vare på',utg('ny.json')===opp(1)&&utg('forrige.json')===V,naa());await wait(6e3);
    svar=sign(opp(2),kode(2));await sjekk(p);if(!skjult)await trykk(p);
    ok(opp(1)+' til '+opp(2)+': ny kode, i bruk etter en omstart',await til(()=>st().ok===opp(2)&&hoved().length===1&&hoved()[0]!==pid[0],4e5),naa());ok('og den forrige er tatt vare på',utg('ny.json')===opp(2)&&utg('forrige.json')===opp(1),naa());
    // Ingen sjekk herfra: MAYA som startet seg selv på nytt, må finne den neste alene. Et vindu som er framme, bytter ikke av seg selv, men henter.
    const p2=hoved(),t=Date.now();svar=sign(opp(3),side(3));ok(opp(3)+' hentes uten at noen spør',await til(()=>utg('ny.json')===opp(3),4e5),naa());console.log('     etter '+Math.round((Date.now()-t)/1e3)+' s');
    if(skjult){ok('og tas i bruk uten omstart',await til(()=>st().ok===opp(3),6e4)&&hoved().join()===p2.join(),naa());svar=sign(opp(4),kode(4));const t2=Date.now();ok(opp(4)+' med ny kode hentes og startes helt av seg selv',await til(()=>st().ok===opp(4)&&hoved().length===1&&hoved()[0]!==p2[0],4.5e5),naa());console.log('     etter '+Math.round((Date.now()-t2)/1e3)+' s')}
    await wait(6e3);const e=J(D+'app/data.json');ok('alle dagene er like',Object.keys(før.days).every(k=>JSON.stringify(e.days[k]?.a)===JSON.stringify(før.days[k].a)),Object.keys(e.days).length);ok('økten er der',e.sess.some(x=>x.n==='Valheim'&&x.m===60));ok('ingen utgave er lagt bort',!st().bad?.length,st());ok('ingen halve filer',!fs.readdirSync(P).some(n=>/\.tmp$/.test(n)),fs.readdirSync(P));
  }catch(e){ok('prøven gikk til ende',false,e.stack)}
  for(const l of liste())try{process.kill(+l.split(' ')[0],'SIGKILL')}catch{}srv.closeAllConnections();srv.close();await wait(1500);try{fs.rmSync(H,{recursive:true,force:true,maxRetries:5})}catch{}
}
(async()=>{for(const d of process.argv[4]?[process.argv[4]]:['skjult','synlig'])await kjor(d==='skjult');console.log(feil+' feil');process.exit(feil?1:0)})();
