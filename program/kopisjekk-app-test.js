// Kontrollen av sikkerhetskopiene (#138) i hele appen: skadede og låste kopier, om vinduet merker noe, og MAYA drept midt i et bytte.
// Bruk: node kopisjekk-app-test.js <program-mappen, eller exe-filen til en pakket MAYA> <runde|drept|laast>. På Linux: xvfb-run -a, uten laas. Alt er oppdiktet. Runden går i ekte tid og tar rundt ti minutter.
const{_electron}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),{execFileSync,spawn}=require('child_process');
const NY=path.resolve(process.argv[2]),del=process.argv[3],exe=/\.exe$/i.test(NY),win32=process.platform==='win32';let feil=0;
const ok=(n,c,x='')=>{if(!c)feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':typeof x==='string'?x:JSON.stringify(x))},vent=ms=>new Promise(r=>setTimeout(r,ms)),til=async(f,ms=2e4)=>{for(const t=Date.now();Date.now()-t<ms;){try{const v=await f();if(v)return v}catch{}await vent(200)}return false};
const les=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return null}},sum=f=>{try{return crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')}catch{return''}},p2=n=>String(n).padStart(2,'0'),dagen=(d=new Date)=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
// Ti år med dager, så lesingen av en kopi er tung nok til at den ville merkes i vinduet.
const DATA=()=>{const days={};for(let i=0;i<3650;i++){const a={},t={};for(let j=0;j<60;j++){a['Program '+j]=10+j/4;if(j<12)t['Program '+j]=Array(24).fill(.4)}days[dagen(new Date(Date.now()-(i+2)*864e5))]={a,t,h:Array(24).fill(1.25),ai:[]}}return{v:1,days,sess:[{n:'Minecraft',s:Date.now()-2e10,e:Date.now()-2e10+36e5,m:60}],apps:{Minecraft:{c:'Spill'}},imported:true}};
// Ligger foran MAYA i hovedprosessen, og kan stoppe for alltid rett før en ferdig kopi får navnet sitt.
const FOR=`const fs=require('fs'),path=require('path'),P=fs.promises,K=process.env.PROVE_LOGG,flytt=P.rename.bind(P);P.rename=async(a,c)=>{let s='';try{s=fs.readFileSync(K+'.stopp','utf8')}catch{}if(s&&path.basename(String(c))===s){fs.writeFileSync(K+'.naadd',s);await new Promise(()=>{})}return flytt(a,c)};`;
// En pakket MAYA bruker alltid den ekte brukermappen, så den prøves bare på en maskin i GitHub som kastes etterpå.
if(exe&&!process.env.GITHUB_ACTIONS)throw Error('En pakket MAYA prøves bare i GitHub');
const H=exe?os.homedir():fs.mkdtempSync(path.join(os.tmpdir(),'kopi-')),D=path.join(H,'AppData','Local','AltMulig'),A=path.join(D,'app'),M=path.join(H,win32?'utenfor':'disk-K'),STED=win32?M:'K:',K=path.join(H,'logg');
fs.mkdirSync(A,{recursive:true});fs.mkdirSync(path.join(D,'program'),{recursive:true});fs.mkdirSync(M);fs.writeFileSync(path.join(D,'program','state.json'),JSON.stringify({inst:'123456',kopimapper:[M]}));
const første=DATA();fs.writeFileSync(A+'/data.json',JSON.stringify({...første,diskkopi:STED}));fs.writeFileSync(H+'/for.js',FOR);fs.writeFileSync(H+'/pwsh.sh','#!/bin/sh\nwhile true; do node -e \'console.log(Buffer.from(JSON.stringify({k:"t",n:"notepad",p:"C:/x/notepad.exe",d:"Notepad",t:"",i:0})).toString("base64"))\'; sleep 1; done\n',{mode:0o755});
const gammel=(f,d,dager)=>{fs.writeFileSync(f,d);const t=new Date(Date.now()-dager*864e5);fs.utimesSync(f,t,t)},halv=JSON.stringify(første).slice(0,1e6);
// En kopi fra i sommer som er skadet, og som skal bli liggende akkurat som den er. Og en gammel, hel kopi.
const SKADET=A+'/data-for-0.90.0.json',HEL=A+'/data-for-0.91.0.json';gammel(SKADET,halv,30);gammel(HEL,JSON.stringify(første),20);
const start=async()=>{const a=await _electron.launch({executablePath:exe?NY:NY+'/node_modules/electron/dist/electron'+(win32?'.exe':''),args:exe?[]:['--no-sandbox','-r',H+'/for.js',NY+'/src/main.js'],timeout:9e4,env:{...process.env,CLAUDE_CONFIG_DIR:'',CODEX_HOME:'',ALTMULIG_HOME:H,PROVE_LOGG:K,...(win32?{}:{ALTMULIG_PS:H+'/pwsh.sh'}),ALTMULIG_URL:'http://127.0.0.1:9/x',ALTMULIG_NETT:'http://127.0.0.1:9',ALTMULIG_STEAMAPI:'http://127.0.0.1:9'}}),p=await a.firstWindow();p.on('pageerror',e=>ok('sidefeil',false,e.message));await p.waitForSelector('h1',{timeout:9e4});return{a,p,pid:a.process().pid}};
const drep=async pid=>{try{win32?execFileSync('taskkill',['/F','/T','/PID',String(pid)],{stdio:'ignore'}):process.kill(pid,'SIGKILL')}catch{}await vent(1500)};
const frist=(q,n)=>Promise.race([q,vent(3e4).then(()=>{throw Error(n+' svarte ikke')})]);
const dom=(p,n)=>frist(p.evaluate(async n=>{const d=await claude.use('desktop');return JSON.parse(await d.fs.readFile('kopidom:'+n,'utf8'))},n),'siden');
const DAG='data-kopi-'+new Date().getDay()+'.json',UTE=()=>path.join(M,`MAYA ${dagen()} 123456.json`),hel=f=>{const d=les(f);return d&&Object.keys(d.days||{}).length>=3650};
const klar=async()=>{const s=await start();ok('kopiene tas ved start, også utenfor MAYA',await til(()=>hel(A+'/'+DAG)&&hel(UTE()),9e4),[fs.readdirSync(A),fs.readdirSync(M),await frist(s.a.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().map(w=>[w.getTitle(),w.isVisible()])),'hovedprosessen').catch(e=>e.message),await frist(s.p.evaluate(()=>document.body.innerText.slice(0,300)),'siden').catch(e=>e.message)]);await vent(3000);return s};
// Hvor lenge hovedprosessen og siden på det meste står stille mens noe skjer.
const HENG=()=>{globalThis.__h={m:0,t:Date.now(),i:setInterval(()=>{const h=globalThis.__h,n=Date.now();h.m=Math.max(h.m,n-h.t-10);h.t=n},10)}},SLUTT=()=>{clearInterval(globalThis.__h.i);return globalThis.__h.m};
const heng=async(s,f)=>{await s.a.evaluate(HENG);await s.p.evaluate(HENG);const t=Date.now(),v=await f();return{v,ms:Date.now()-t,hoved:await s.a.evaluate(SLUTT),side:await s.p.evaluate(SLUTT)}};
// Mellom de hele lagringene ligger det nyeste svaret i den lille filen.
const svar=()=>{let t='';try{t=fs.readFileSync(A+'/data-kopi-naa.json','utf8')}catch{}return/\\?"kopisjekk\\?":\{\\?"dag\\?":\\?"[\d-]+\\?",\\?"svar\\?":\\?"(\w+)/.exec(t)?.[1]||les(A+'/data.json')?.kopisjekk?.svar};
const DEL={
  async runde(){const s=await klar();console.log('     data.json er',(fs.statSync(A+'/data.json').size/1e6).toFixed(1),'MB');
    await heng(s,()=>vent(500));const r=await heng(s,()=>dom(s.p,'data-kopi.json'));console.log('     kontrollen tok',r.ms,'ms, hovedprosessen sto',r.hoved,'ms, siden',r.side,'ms');
    ok('arbeidstråden starter, og sier at en hel kopi er hel',['ok','ulik','endret'].includes(r.v.svar),r.v);ok('hovedprosessen og siden merker ikke lesingen',r.hoved<250&&r.side<250,r);
    ok('en halv kopi kjennes igjen',(await dom(s.p,path.basename(SKADET))).svar==='skadet');ok('kopien utenfor MAYA kan leses',['ok','ulik','endret'].includes((await dom(s.p,'ute:'+STED)).svar));
    ok('en fil MAYA ikke kjenner, blir ikke åpnet',(await dom(s.p,'../program/state.json')).svar==='ukjent');
    const a=sum(SKADET),b=sum(HEL);fs.writeFileSync(A+'/'+DAG,halv);fs.writeFileSync(UTE(),halv);const igår=path.join(M,`MAYA ${dagen(new Date(Date.now()-864e5))} 123456.json`);fs.writeFileSync(igår,JSON.stringify(første));const c=sum(igår);
    // To minutter uten bruk, og så én fil i minuttet.
    ok('runden retter den skadede kopien utenfor',await til(()=>hel(UTE()),6*6e4),fs.readdirSync(M));ok('runden retter den skadede kopien fra i dag',await til(()=>hel(A+'/'+DAG),12*6e4),fs.readdirSync(A));
    ok('at kopien ble laget på nytt, står i tallene',await til(()=>svar()==='laget',7e4),svar()||'');ok('de gamle kopiene er ikke rørt',a===sum(SKADET)&&b===sum(HEL)&&c===sum(igår));
    ok('ingen halve filer ligger igjen',!fs.readdirSync(A).concat(fs.readdirSync(M)).some(x=>/kopi.*\.tmp$|^MAYA .*\.tmp$/.test(x)),fs.readdirSync(A));ok('dagene er like',JSON.stringify(Object.entries(les(A+'/data.json').days).filter(([k])=>første.days[k]).sort())===JSON.stringify(Object.entries(første.days).sort()));await drep(s.pid)},
  async drept(){for(const[navn,f]of[['utenfor MAYA',UTE()],['fra i dag',A+'/'+DAG]]){
      const s=await klar();fs.writeFileSync(f,halv);const a=sum(f);fs.rmSync(K+'.naadd',{force:true});fs.writeFileSync(K+'.stopp',path.basename(f));
      ok(`${navn}: runden kom til byttet`,await til(()=>fs.existsSync(K+'.naadd'),13*6e4));ok(`${navn}: den nye ligger ved siden av, og den gamle er ikke rørt`,fs.existsSync(f+'.tmp')&&sum(f)===a);await drep(s.pid);fs.rmSync(K+'.stopp');
      // Kopien utenfor tas én gang om dagen, så den er hel igjen dagen etter. Resten lages på nytt ved start.
      if(f===UTE()){const d=les(A+'/data.json');d.diskkopiT-=864e5;fs.writeFileSync(A+'/data.json',JSON.stringify(d));fs.rmSync(A+'/data-kopi-naa.json',{force:true})}
      const n=await start();ok(`${navn}: kopien er hel etter ny start`,await til(()=>hel(f),9e4));ok(`${navn}: den halvferdige filen er borte`,await til(()=>!fs.existsSync(f+'.tmp'),3e4));ok(`${navn}: ingen melding om skade`,!fs.readdirSync(A).some(x=>/skadet/.test(x)));ok(`${navn}: alle dagene er der`,hel(A+'/data.json'));await drep(n.pid);
      // Samme dag prøves runden bare én gang, så neste omgang får en ny dag å begynne på.
      const d=les(A+'/data.json');delete d.kopisjekk;fs.writeFileSync(A+'/data.json',JSON.stringify(d));fs.rmSync(A+'/data-kopi-naa.json',{force:true})}},
  async laast(){const laas=async(f,del)=>{const p=spawn('powershell',['-NoProfile','-Command',`$ErrorActionPreference='Stop';while(!$f){try{$f=[IO.File]::Open('${f}','Open','${del==='None'?'ReadWrite':'Read'}','${del}')}catch{Start-Sleep -Milliseconds 200}};'laast';Start-Sleep 9999`]);await new Promise(r=>p.stdout.once('data',r));return()=>{p.kill();return vent(1000)}};
    const s=await klar();let opp=await laas(A+'/data-kopi.json','None');let holdt=false;try{fs.readFileSync(A+'/data-kopi.json')}catch{holdt=true}const l=await dom(s.p,'data-kopi.json');ok('en låst kopi regnes ikke som skadet',holdt&&l.svar==='ukjent',[holdt,l]);await opp();ok('og kan leses når den er ledig',['ok','ulik','endret'].includes((await dom(s.p,'data-kopi.json')).svar));
    // Kan leses, men ikke byttes ut, slik antivirus ofte holder en fil.
    fs.writeFileSync(A+'/'+DAG,halv);fs.writeFileSync(UTE(),halv);const a=sum(A+'/'+DAG),b=sum(UTE()),x=await laas(A+'/'+DAG,'Read'),y=await laas(UTE(),'Read');
    ok('en skadet kopi som er låst, meldes som feil',await til(()=>svar()==='feil',12*6e4),svar()||'');ok('de låste filene er ikke rørt',a===sum(A+'/'+DAG)&&b===sum(UTE()));
    const t=fs.statSync(A+'/data.json').mtimeMs;await s.p.evaluate(()=>{const b=document.createElement('button');b.dataset.do='prnei';document.getElementById('main').append(b);b.click();b.remove()});ok('tallene lagres som før',await til(()=>fs.statSync(A+'/data.json').mtimeMs>t,2e4));
    await x();await y();await drep(s.pid);{const d=les(A+'/data.json');d.diskkopiT-=864e5;fs.writeFileSync(A+'/data.json',JSON.stringify(d));fs.rmSync(A+'/data-kopi-naa.json',{force:true})}const n=await start();ok('kopiene blir hele når filene er ledige',await til(()=>hel(A+'/'+DAG)&&hel(UTE()),9e4));await drep(n.pid)}
};
(async()=>{console.log('---',del,exe?'pakket':'');try{await DEL[del]()}catch(e){ok(del+' kjørte',false,e.stack)}console.log(feil+' feil');if(!exe)try{fs.rmSync(H,{recursive:true,force:true,maxRetries:5})}catch{}process.exit(feil?1:0)})();
