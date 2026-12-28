// Opptaket når MAYA lukkes eller drepes midt i (#199), i hele appen: Electron, ekte FFmpeg og, på Windows, det ekte målescriptet, hjelperen og et liksom-spill.
// Bruk: xvfb-run -a node opptak-brudd-app-test.js <program-mappen> <lukk|drap|krasj> [antall]. Krever at pakk.js er kjørt der. Alt er oppdiktet.
const{_electron}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),os=require('os'),path=require('path'),{execFileSync,spawn}=require('child_process');
const NY=path.resolve(process.argv[2]),del=process.argv[3],antall=+process.argv[4]||6,win32=process.platform==='win32';let feil=0;
const ok=(n,c,x='')=>{if(!c)feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':typeof x==='string'?x:JSON.stringify(x))},vent=ms=>new Promise(r=>setTimeout(r,ms)),til=async(f,ms=2e4)=>{for(const t=Date.now();Date.now()-t<ms;){try{const v=await f();if(v)return v}catch{}await vent(100)}return false};
const liksom=new Function('return '+/^const LIKSOM=(`[\s\S]*?`);?\n/m.exec(fs.readFileSync(__dirname+'/opptak-test.js','utf8'))[1])();
const alle=d=>{try{return fs.readdirSync(d,{recursive:true}).map(f=>path.join(d,f)).filter(f=>fs.statSync(f).isFile())}catch{return[]}};
let VERKTOY='';// FFmpeg lastes ned én gang og kopieres til de neste rundene.
async function runde(navn,gjor){
  const H=fs.mkdtempSync(path.join(os.tmpdir(),'brudd-')),D=H+'/AppData/Local/AltMulig',K=H+'/Videos/MAYA Clips',ARB=K+'/Recording now',N=win32?'liksomspill':'Valheim';fs.mkdirSync(D+'/app',{recursive:true});if(VERKTOY)fs.cpSync(VERKTOY,D+'/opptak/verktoy',{recursive:true});
  fs.writeFileSync(H+'/foran','valheim');fs.writeFileSync(H+'/liksom.js',liksom);fs.writeFileSync(D+'/app/data.json',JSON.stringify({v:1,imported:true,days:{},sess:[],apps:{Valheim:{c:'Spill'},liksomspill:{c:'Spill',u:1}},opptak:{paa:true,okt:true}}));
  fs.writeFileSync(H+'/pwsh.sh',`#!/bin/sh\nwhile true; do node -e 'const n=require("fs").readFileSync("${H}/foran","utf8");console.log(Buffer.from(JSON.stringify({k:"t",n,p:"C:/x/"+n+".exe",d:n==="valheim"?"Valheim":"",t:"",i:0})).toString("base64"))'; sleep 1; done\n`,{mode:0o755});
  fs.writeFileSync(H+'/for.js',win32?`global.__opptak={kilde:(w,k)=>['-f','gdigrab','-framerate','30','-i','title=Liksom-spill','-vf','scale=1280:720,format=nv12,'+k]}`:`const{spawn}=require('child_process');global.__opptak={ffmpeg:'ffmpeg',kodere:['libx264'],hjelper:()=>global.__hj=spawn(${JSON.stringify(process.execPath)},[${JSON.stringify(H+'/liksom.js')}]),kilde:(w,k)=>['-re','-f','lavfi','-i','testsrc2=s=1280x720:r=30','-vf','format=yuv420p,'+k]}`);
  const start=async()=>{const a=await _electron.launch({executablePath:NY+'/node_modules/electron/dist/electron'+(win32?'.exe':''),timeout:9e4,args:['--no-sandbox','-r',H+'/for.js',NY+'/src/main.js'],env:{...process.env,CLAUDE_CONFIG_DIR:'',CODEX_HOME:'',ALTMULIG_HOME:H,...(win32?{}:{ALTMULIG_PS:H+'/pwsh.sh'}),ALTMULIG_URL:'http://127.0.0.1:9/x',ALTMULIG_NETT:'http://127.0.0.1:9',ALTMULIG_STEAMAPI:'http://127.0.0.1:9'}}),p=await a.firstWindow();await p.waitForSelector('h1');
    const les=x=>p.evaluate(x=>claude.use('desktop').then(d=>d.fs.readFile(x)),x);const pid=await a.evaluate(()=>process.pid);return{a,p,pid,les,st:async()=>JSON.parse(await les('opptak:')),L:async()=>JSON.parse(await les('opptakliste:')).l}};
  const drep=async pid=>{if(win32)try{execFileSync('taskkill',['/F','/T','/PID',String(pid)],{stdio:'ignore'})}catch{}else{for(const n of fs.readdirSync('/proc'))if(/^\d+$/.test(n)&&+n!==process.pid)try{if(fs.readlinkSync(`/proc/${n}/cwd`).startsWith(H)||fs.readFileSync(`/proc/${n}/cmdline`,'utf8').includes(H))process.kill(+n,'SIGKILL')}catch{}}await vent(1500)};
  // Bare MAYA dør, slik det er når programmet krasjer. FFmpeg og hjelperen må klare seg selv.
  const krasj=async pid=>{try{win32?execFileSync('taskkill',['/F','/PID',String(pid)],{stdio:'ignore'}):process.kill(pid,'SIGKILL')}catch{}};
  const lever=()=>win32?/ffmpeg/i.test(execFileSync('tasklist').toString()):fs.readdirSync('/proc').some(n=>{try{return/^\d+$/.test(n)&&fs.readlinkSync(`/proc/${n}/cwd`).startsWith(H)&&/ffmpeg/.test(fs.readFileSync(`/proc/${n}/cmdline`,'utf8'))}catch{return false}});
  const lukk=async({a,pid})=>{const t=Date.now(),ute=new Promise(r=>a.process().once('exit',()=>r(Date.now()-t)));a.evaluate(({app})=>app.quit()).catch(()=>{});const ms=await Promise.race([ute,vent(4e4)]);if(ms===undefined)await drep(pid);return ms};
  let spillet=win32?spawn(__dirname+'/liksomspill.exe',[],{stdio:'ignore'}):null,s=await start();
  const lukkSpill=async()=>{if(win32)spillet?.kill();else{fs.writeFileSync(H+'/foran','notepad');await s.a.evaluate(()=>global.__hj.kill()).catch(()=>{})}};
  if(!await til(async()=>(await s.st()).tar?.okt>0,24e4)){ok(navn+': opptaket kom i gang',false,[await s.st(),await s.les('opptaklogg:')]);await drep(s.pid);spillet?.kill();return}
  if(win32&&!VERKTOY){VERKTOY=path.join(os.tmpdir(),'brudd-verktoy');fs.cpSync(D+'/opptak/verktoy',VERKTOY,{recursive:true})}
  const t0=Date.now(),{sek,ms}=await gjor({s,lukkSpill,lukk:()=>lukk(s),drep:()=>drep(s.pid),krasj:()=>krasj(s.pid),lever,t0});if(win32)spillet?.kill();fs.writeFileSync(H+'/foran','notepad');
  const foer=alle(ARB).map(f=>path.basename(f)+' '+fs.statSync(f).size),mp4=()=>alle(K).filter(f=>/\.mp4$/.test(f)&&!f.includes('Recording now'));
  for(const omg of[1,2]){s=await start();const klar=await til(async()=>{const x=await s.st();return!x.lagrer&&(await s.L()).length>0},4e4);await vent(1500);const L=await s.L(),x=await s.st(),l=L.reduce((a,x)=>a+x.l,0),F=mp4();
    ok(`${navn}, start ${omg}: økten er lagret én gang (${sek.toFixed(0)} s tatt opp, ${l.toFixed(0)} s lagret, ${F.length} fil${ms===undefined?'':`, lukket på ${ms} ms`})`,klar&&L.length===1&&F.length===1&&l>=sek-9&&!alle(ARB).some(f=>/\.mkv$/.test(f)),{liste:L.map(x=>[x.type,x.l,x.id]),filer:F.map(f=>path.basename(f)),rester:x.rester,feil:x.feil,foer,naa:alle(ARB).map(f=>path.basename(f)),logg:(await s.les('opptaklogg:')).split('\n').slice(-12)});
    await lukk(s)}
  await drep(s.pid);try{fs.rmSync(H,{recursive:true,force:true,maxRetries:5})}catch{}
}
(async()=>{
  if(del==='lukk'){
    // Spillet lukkes, og MAYA lukkes så lenge etterpå. Så mens spillet fortsatt går.
    for(const ms of[0,150,400,800,1200,2000,3500].slice(0,antall))await runde(`MAYA lukket ${ms} ms etter spillet`,async o=>{await vent(16e3);const sek=(Date.now()-o.t0)/1e3;await o.lukkSpill();await vent(ms);return{sek,ms:await o.lukk()}});
    await runde('MAYA lukket mens spillet går',async o=>{await vent(16e3);const sek=(Date.now()-o.t0)/1e3;return{sek,ms:await o.lukk()}});
  }else if(del==='krasj')await runde('MAYA krasjet mens spillet går',async o=>{await vent(16e3);const sek=(Date.now()-o.t0)/1e3;await o.krasj();const hvem=()=>win32?execFileSync('powershell',['-NoProfile','-Command',"Get-CimInstance Win32_Process | ? Name -match 'ffmpeg|powershell|electron' | % { $_.ProcessId.ToString()+' av '+$_.ParentProcessId+' '+$_.Name+' '+([string]$_.CommandLine).Substring(0,[Math]::Min(90,([string]$_.CommandLine).Length)) }"]).toString():'';ok('opptaket stopper av seg selv når MAYA er borte',await til(()=>!o.lever(),2e4),'FFmpeg går fortsatt\n'+hvem());if(o.lever()){const t=Date.now();await til(()=>!o.lever(),6e4);console.log('     sluttet etter ytterligere',Math.round((Date.now()-t)/1e3),'s, går fortsatt:',o.lever())};return{sek}});
  else for(let i=0;i<antall;i++)await runde(`MAYA drept etter ${(15+i*.7).toFixed(1)} s`,async o=>{await vent(15e3+i*700);const sek=(Date.now()-o.t0)/1e3;await o.drep();return{sek}});
  console.log(feil+' feil');process.exit(feil?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
