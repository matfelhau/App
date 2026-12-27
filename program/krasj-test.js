// Prøver en ny side som krasjer etter bytte uten omstart. Den skal legges bort, og appen skal gå tilbake til forrige gode utgave.
// Kjør fra program/: ALTMULIG_NOKKEL=<mappe> xvfb-run -a node krasj-test.js (tar rundt 45 sekunder)
const{_electron}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),http=require('http'),crypto=require('crypto'),{execSync}=require('child_process');
const GOD='8.0.0',DARLIG='8.0.5',PORT=8124;let feil=0;const ok=(n,c,x='')=>{if(!c)feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':String(x).slice(0,600))},wait=ms=>new Promise(r=>setTimeout(r,ms)),until=async(fn,ms=15000)=>{for(let t=0;t<ms;t+=200){try{if(await fn())return true}catch{}await wait(200)}return false};
const H=fs.mkdtempSync('/tmp/krasj-'),D=H+'/AppData/Local/AltMulig/',J=p=>JSON.parse(fs.readFileSync(p,'utf8')),state=()=>J(D+'program/state.json');fs.mkdirSync(D,{recursive:true});
fs.writeFileSync(D+'data.json',JSON.stringify({v:1,days:{'2026-12-25':{a:{Valheim:90},h:Array(24).fill(0),ai:[]}},sess:[],apps:{Valheim:{c:'Spill'}},imported:true}));
fs.writeFileSync(H+'/pwsh.sh','#!/bin/sh\nwhile true; do node -e \'console.log(Buffer.from(JSON.stringify({k:"t",n:"cs2",p:"",d:"",t:"",i:0})).toString("base64"))\'; sleep 1; done\n',{mode:0o755});
const sign=(v,mut=x=>x)=>{const d=J('src/bundle.json');d.v=v;mut(d);const data=JSON.stringify(d);return JSON.stringify({sig:crypto.sign(null,Buffer.from(data),fs.readFileSync(process.env.ALTMULIG_NOKKEL+'/privat.pem')).toString('base64'),data})};
let serve='';http.createServer((q,r)=>{r.statusCode=serve?200:404;r.end(serve)}).listen(PORT);
// Bare hovedprosesser som er startet etter prøven. Miljøet kan ikke leses, for Chromium skriver over det.
const alle=()=>execSync('ps -eo pid,args').toString().split('\n').filter(l=>l.includes('electron/dist/electron')&&!l.includes('--type')&&!l.includes('ps -eo')).map(l=>l.trim().split(' ')[0]),fremmede=alle(),pids=()=>alle().filter(p=>!fremmede.includes(p));
(async()=>{
 const a=await _electron.launch({executablePath:'node_modules/electron/dist/electron',args:['--no-sandbox','src/main.js'],env:{...process.env,ALTMULIG_HOME:H,ALTMULIG_PS:H+'/pwsh.sh',ALTMULIG_URL:`http://127.0.0.1:${PORT}/x`}}),p=await a.firstWindow();
 ok('måler',await until(async()=>(await p.textContent('#stat'))==='Counter-Strike 2'));
 const bytt=async s=>{serve=s;await wait(1500);await p.evaluate(()=>claude.use('desktop').then(d=>d.fs.writeFile('spiller:',''))).catch(()=>{}); // spillet er over, ellers venter oppdateringen
  await p.evaluate(()=>claude.use('desktop').then(d=>d.own.check())).catch(()=>{});await a.evaluate(({BrowserWindow})=>{const w=BrowserWindow.getAllWindows()[0];w.isFocused=()=>false;w.show();w.emit('blur')})};
 await bytt(sign(GOD));ok('god side byttes inn',await until(()=>state().ok===GOD));await wait(3000);
 const gammel=String(a.process().pid);await bytt(sign(DARLIG,d=>d.files['index.html']='<!DOCTYPE html><h1>x</h1><script>throw Error("ødelagt")</script>'));
 ok('ødelagt side legges bort',await until(()=>state().bad.includes(DARLIG),45000));ok('starter på nytt',await until(()=>{const q=pids();return q.length&&!q.includes(gammel)}),pids());await wait(4000);
 const f=D+'app/data.json',sum=()=>Object.values(J(f).days).reduce((s,x)=>s+(x.a['Counter-Strike 2']||0),0),før=sum();
 ok('tilbake på forrige gode utgave',state().ok===GOD&&state().data===GOD,JSON.stringify(state()));ok('gamle data er med',J(f).days['2026-12-25'].a.Valheim===90);
 for(const q of pids())process.kill(+q);await until(()=>!pids().length);ok('måler videre etterpå',sum()>før,`${før} ${sum()}`);
 fs.rmSync(H,{recursive:true,force:true});console.log(feil,'feil');process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
