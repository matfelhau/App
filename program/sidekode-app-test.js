// Koden på siden sendes som egen fil, og Chromium husker den oversatt til neste start. Kjør etter pakk.js, i program/: node sidekode-app-test.js
const{_electron}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),os=require('os'),path=require('path');let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':JSON.stringify(x))};
const H=fs.mkdtempSync(path.join(os.tmpdir(),'sidekode-')),D=H+'/AppData/Local/AltMulig/app/';fs.mkdirSync(D,{recursive:true});fs.mkdirSync(H+'/bin');fs.symlinkSync(process.execPath,H+'/bin/node');fs.writeFileSync(H+'/pwsh.sh','#!/bin/sh\nsleep 99999\n',{mode:0o755});
const mb=d=>{let n=0;try{for(const f of fs.readdirSync(d,{withFileTypes:true}))n+=f.isDirectory()?mb(d+'/'+f.name):fs.statSync(d+'/'+f.name).size/1e6}catch{}return n};
(async()=>{const T=[];let lager;for(let i=0;i<4;i++){
  const a=await _electron.launch({executablePath:require('electron'),args:['--no-sandbox','src/main.js'],env:{...process.env,PATH:H+'/bin:/usr/bin:/bin',CLAUDE_CONFIG_DIR:'',CODEX_HOME:'',ALTMULIG_HOME:H,ALTMULIG_PS:H+'/pwsh.sh',ALTMULIG_NETT:'http://127.0.0.1:9',ALTMULIG_URL:'http://127.0.0.1:9/x'}}),p=await a.firstWindow();
  await p.waitForFunction(()=>document.querySelector('#view')?.childElementCount>0,null,{timeout:60000,polling:20});
  // Fra siden er hentet til koden har kjørt.
  const m=await p.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];return{egen:[...document.scripts].some(s=>s.type==='module'&&s.src==='app://alt/side.js'),inne:[...document.scripts].filter(s=>s.type==='module'&&!s.src).length,tid:Math.round(n.domContentLoadedEventStart-n.responseEnd)}});T.push(m.tid);
  if(!i){ok('koden er en egen fil',m.egen&&!m.inne,m);
    const s=await p.evaluate(async()=>{const ut={};for(const u of['app://alt/index.html','app://alt/annet.js','https://raw.githubusercontent.com/matfelhau/App/main/x.js'])ut[u]=await new Promise(r=>{const s=document.createElement('script');let hindret=false;document.addEventListener('securitypolicyviolation',()=>hindret=true,{once:true});s.onload=()=>r('lastet');s.onerror=()=>setTimeout(()=>r(hindret?'hindret':'feil'),50);s.src=u;document.head.append(s)});return ut});
    ok('andre adresser kan fortsatt ikke kjøre kode',Object.values(s).every(x=>x==='hindret'),s)}
  lager??=await a.evaluate(({app})=>app.getPath('sessionData'));await p.waitForTimeout(2500);const pr=a.process();await Promise.race([a.close().catch(()=>{}),new Promise(r=>setTimeout(r,4e3))]);pr.kill('SIGKILL');await new Promise(r=>setTimeout(r,500))}
 console.log('oversetting og kjøring, ms:',T.join(' '));ok('den oversatte koden er husket',mb(lager+'/Code Cache/js')>1,mb(lager+'/Code Cache/js'));ok('og siden er raskere de neste gangene',Math.min(...T.slice(2))<T[0]*.75,T);
 fs.rmSync(H,{recursive:true,force:true});console.log(pass+' ok '+feil+' feil');process.exit(feil?1:0)})().catch(e=>{console.log('FAIL',e);process.exit(1)});
