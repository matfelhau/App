// De små filene til MAYA er låst av et annet program når MAYA starter. Alt er oppdiktet. Låsene prøves bare på Windows; på Linux kjøres det uten lås.
// Bruk: node smaafil-laas-test.js
let pw;try{pw=require('playwright-core')}catch{pw=require('playwright')}
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process'),win32=process.platform==='win32',vent=ms=>new Promise(r=>setTimeout(r,ms));
let feil=0,ant=0;const ok=(n,c,x='')=>{ant++;if(!c)feil++;console.log((c?'ok   ':'FEIL ')+n+(c?'':' '+(typeof x==='string'?x:JSON.stringify(x)).slice(0,700)))};
process.on('unhandledRejection',e=>{console.log('FEIL utenfor: '+(e?.stack||e));process.exit(1)});
const laas=async f=>{if(!win32)return async()=>{};const p=spawn('powershell',['-NoProfile','-Command',`$f=[IO.File]::Open('${f.replace(/'/g,"''")}','Open','Read','None');'klar';[Console]::ReadLine()|Out-Null;$f.Close()`],{stdio:['pipe','pipe','inherit']});await new Promise((r,x)=>{p.stdout.once('data',r);p.once('exit',()=>x(Error('låsen kom ikke på')))});return async()=>{const f=new Promise(r=>p.once('exit',r));p.stdin.write('\n');await f}};
const les=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){return e.code||'ugyldig'}};
(async()=>{
  const el='node_modules/electron/dist/electron'+(win32?'.exe':'');if(!fs.existsSync(path.join(__dirname,el)))require('child_process').execFileSync(process.execPath,[path.join(__dirname,'node_modules/electron/install.js')],{stdio:'inherit'});
  const H=fs.mkdtempSync(path.join(os.tmpdir(),'laas æ-')),D=path.join(H,'AppData','Local','AltMulig','app');fs.mkdirSync(D,{recursive:true});if(!win32)fs.writeFileSync(H+'/ps.sh','#!/bin/sh\nsleep 999\n',{mode:0o755});
  const k=new Date,key=`${k.getFullYear()}-${String(k.getMonth()+1).padStart(2,'0')}-${String(k.getDate()).padStart(2,'0')}`;fs.writeFileSync(D+'/data.json',JSON.stringify({v:1,imported:true,days:{[key]:{a:{Valheim:5},t:{},h:Array(24).fill(0),ai:[]}},sess:[],apps:{Valheim:{c:'Spill'}}}));
  const fra=path.join(H,'gammel'),til=path.join(H,'ny');fs.mkdirSync(til);
  const G={'utkast.json':{ac:{c0123456789ab:'gammelt utkast'}},'aiflytt.json':[[fra,til,1]],'jobber.json':{pause:true,feil:{},spill:['testspill']},'aimapper.json':{c0123456789ab:[til,1]},'begge.json':{P:[{c:'c0123456789ab',x:'x0123456789ab',t:Date.now()-5e3}],L:['x0123456789ab']},'minecraft.json':{valgt:['123456789abc'],egne:[til],paa:false}};
  const L=[];for(const n in G){fs.writeFileSync(path.join(D,n),JSON.stringify(G[n]));L.push(await laas(path.join(D,n)))}
  if(win32)ok('filene er virkelig låst',les(path.join(D,'utkast.json'))==='EBUSY',les(path.join(D,'utkast.json')));
  const a=await pw._electron.launch({executablePath:path.join(__dirname,el),args:['--no-sandbox',path.join(__dirname,'src/main.js')],env:{...process.env,ALTMULIG_HOME:H,...(win32?{}:{ALTMULIG_PS:H+'/ps.sh'}),ALTMULIG_URL:'http://127.0.0.1:9/x',ALTMULIG_NETT:'http://127.0.0.1:9',ALTMULIG_STEAMAPI:'http://127.0.0.1:9'}});
  const p=await a.firstWindow(),E=[];p.on('pageerror',e=>E.push(e.message));const t0=Date.now();while(Date.now()-t0<9e4&&(await p.evaluate(()=>document.body.innerText).catch(()=>'')).length<100)await vent(250);const tid=Date.now()-t0;ok('MAYA starter mens filene er låst ('+tid+' ms)',tid<3e4,tid);
  const rundt=async()=>{for(const h of['ai','clips','innstillinger','spill','oversikt']){await p.evaluate(h=>location.hash=h,h);await vent(1500)}};await rundt();
  const skriv=(f,t)=>p.evaluate(([f,t])=>claude.use('desktop').then(d=>d.fs.writeFile(f,t,'utf8')).then(x=>'ok '+x,e=>'avvist '+e.message),[f,t]);
  console.log('  mens det er låst: utkast '+await skriv('utkast:','{"mi":"ny tekst"}')+', pause '+await skriv('jobberpause:','1'));
  for(const n in G)if(win32)ok(n+': ikke skrevet over mens den er låst',!fs.existsSync(path.join(D,n+'.skadet')));
  for(const f of L)await f();await vent(8e3);await rundt();console.log('  etterpå: utkast '+await skriv('utkast:','{"mi":"ny tekst"}'));await vent(1500);ok('ingen feil på siden',!E.length,E);
  const pr=a.process(),ferdig=new Promise(r=>pr.once('exit',r));a.evaluate(({app})=>app.quit()).catch(()=>{});await Promise.race([ferdig,vent(15e3).then(()=>{ok('MAYA lukkes av seg selv',false);pr.kill()})]);await vent(500);
  const N=n=>les(path.join(D,n));
  ok('utkast: det gamle er der',/gammelt utkast/.test(JSON.stringify(N('utkast.json'))),N('utkast.json'));console.log('  utkast nå: '+JSON.stringify(N('utkast.json')));
  ok('flyttede mapper er der',N('aiflytt.json')[0]?.[0]===fra,N('aiflytt.json'));ok('jobber: pause og spill er der',N('jobber.json').pause===true&&N('jobber.json').spill?.includes('testspill'),N('jobber.json'));
  ok('mappene til øktene er der',N('aimapper.json').c0123456789ab?.[0]===til,N('aimapper.json'));ok('Both: paret er der',N('begge.json').P?.[0]?.c==='c0123456789ab',N('begge.json'));ok('Minecraft: valget er der',N('minecraft.json').valgt?.[0]==='123456789abc',N('minecraft.json'));
  ok('ingenting er merket som skadet',!fs.readdirSync(D).some(n=>/\.skadet$/.test(n)),fs.readdirSync(D));
  try{fs.rmSync(H,{recursive:true,force:true,maxRetries:5,retryDelay:500})}catch{}console.log(ant-feil+' ok '+feil+' feil');process.exit(feil?1:0)})();
