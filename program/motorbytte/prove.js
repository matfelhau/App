// Hele byttet av motor med ekte MAYA og ekte Electron på Windows i GitHub: node prove.js <mappe fra bygg.js> <del>
// Bytter ut filer, vertsnavn og registeret på maskinen den kjører på. Kjøres derfor bare i GitHub.
if(!process.env.GITHUB_ACTIONS||process.platform!=='win32')throw Error('Kjøres bare i GitHub, på Windows');
const fs=require('fs'),path=require('path'),{spawn,execFileSync}=require('child_process'),F=path.resolve(process.argv[2]),DEL=process.argv[3],{FRA,TIL,V}=JSON.parse(fs.readFileSync(F+'/om.json'));
const LA=process.env.LOCALAPPDATA,APP=LA+'\\Programs\\alt-mulig',EXE=APP+'\\Alt mulig.exe',DIR=LA+'\\AltMulig',PROG=DIR+'\\program',DATA=DIR+'\\app\\data.json',RUN='HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce';
const vent=ms=>new Promise(r=>setTimeout(r,ms)),les=f=>{try{return fs.readFileSync(f,'utf8')}catch{return''}},json=f=>{try{return JSON.parse(les(f))}catch{return{}}},finnes=f=>fs.existsSync(f);
const til=async(f,s=60,hver=250)=>{for(const t=Date.now();Date.now()-t<s*1e3;){try{const v=await f();if(v)return v}catch{}await vent(hver)}return false};
let feil=0;const ok=(n,c,x='')=>{if(!c)feil++;console.log((c?'::notice::ok ':'::error::FEIL ')+n+(c&&!x?'':' '+(typeof x==='string'?x:JSON.stringify(x))))},si=t=>console.log('     '+t);
const ps=k=>execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',k+'; exit 0'],{encoding:'utf8',maxBuffer:1e8}).trim();
const pros=()=>JSON.parse('['+ps(`(Get-CimInstance Win32_Process -Filter "Name='Alt mulig.exe'" | % { [pscustomobject]@{id=$_.ProcessId;c=$_.CommandLine;p=$_.ExecutablePath} | ConvertTo-Json -Compress }) -join ','`)+']').filter(x=>(x.p||'').toLowerCase()===EXE.toLowerCase()),hoved=()=>pros().find(x=>!/--type=/.test(x.c||'')),gaar=()=>/Alt mulig\.exe/.test(execFileSync('tasklist.exe',['/FI','IMAGENAME eq Alt mulig.exe','/FO','CSV','/NH'],{encoding:'utf8'}));
// Programfilen har nummeret til MAYA, ikke til Electron. Her betyr 0.216.0 alltid den gamle motoren og 0.900.0 den nye. At det stemmer, sjekkes i selve filen.
const motor=()=>{const v=ps(`(Get-Item '${EXE}' -ErrorAction SilentlyContinue).VersionInfo.ProductVersion`);return v?v.startsWith(V+'.')||v===V?TIL:v.startsWith('0.216.0')?FRA:v:''},inni=v=>fs.readFileSync(EXE).includes('Electron/'+v),runonce=()=>ps(`(Get-ItemProperty '${RUN}' -ErrorAction SilentlyContinue).'!MAYA-rett'`),state=()=>json(PROG+'\\state.json'),mapper=()=>(finnes(LA+'\\Programs')?fs.readdirSync(LA+'\\Programs'):[]).filter(n=>/^alt-mulig/i.test(n)).sort();
// Dreper bare MAYA og installasjonsfilen MAYA har hentet. PowerShell-barna til MAYA stopper selv.
const drep=()=>{ps(`Get-Process | ? { $_.Path -and ($_.Path -eq '${EXE}' -or $_.Path -eq '${PROG}\\motor.exe' -or $_.Path -like '${APP}.*') } | Stop-Process -Force -ErrorAction SilentlyContinue`)};
const S={},OPPE=`!!document.querySelector('h1')&&document.body.innerText.length>200`;
// Snakker med siden i en MAYA som er startet med en åpen port. Installasjonsfilen starter den nye uten, og det er slik det skal være.
async function side(){const u=await til(async()=>(await(await fetch('http://127.0.0.1:9333/json')).json()).find(x=>x.url.startsWith('app://alt/index'))?.webSocketDebuggerUrl,60);if(!u)throw Error('fant ikke siden');const w=new WebSocket(u);await new Promise((r,j)=>{w.onopen=r;w.onerror=j});let nr=0;const V=new Map;w.onmessage=e=>{const m=JSON.parse(e.data);V.get(m.id)?.(m);V.delete(m.id)};
  const kjor=x=>Promise.race([new Promise(r=>{const id=++nr;V.set(id,m=>r(m.result?.result?.value??JSON.stringify(m)));w.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression:x,awaitPromise:true,returnByValue:true}}))}),vent(4e4).then(()=>'svarte ikke')]),d=x=>kjor(`claude.use('desktop').then(d=>${x}).then(x=>x===undefined?'ok':x,e=>'feil: '+e.message)`);
  return{kjor,lukk:()=>w.close(),les:n=>d(`d.fs.readFile(${JSON.stringify(n)})`),skriv:(n,v)=>d(`d.fs.writeFile(${JSON.stringify(n)},${JSON.stringify(v)})`),sjekk:()=>d('d.own.check()'),bruk:()=>d('d.own.apply()'),login:v=>d(`d.own.login(${v})`)}}
const start=(...a)=>{const c=spawn(EXE,['--remote-debugging-port=9333',...a],{detached:true,stdio:'ignore',cwd:LA});c.on('error',()=>{});c.unref()};
const avslutt=async()=>{const c=spawn(EXE,['--avslutt-for-installasjon','--skjult'],{detached:true,stdio:'ignore',cwd:LA});c.unref();if(!await til(()=>!gaar(),15))drep()};
const SAA={v:1,imported:true,days:{'2026-12-25':{a:{Valheim:90,'Genshin Impact':330},h:Array(24).fill(0).map((_,i)=>i>17?70:0),ai:[]},'2026-12-26':{a:{Minecraft:45},h:Array(24).fill(0).map((_,i)=>i===9?45:0),ai:[]}},sess:[{n:'Valheim',s:1798225200000,e:1798230600000,m:90}],apps:{Valheim:{c:'Spill'},'Genshin Impact':{c:'Spill'},Minecraft:{c:'Spill'}},links:[{id:'prove1',n:'Prove',u:'https://example.invalid/',g:''}],hide:['Prat']};
const SN='0123456789abcdef0123456789abcdef',TN='proveProve123456',ID='76561198000000001';
// Alt det gamle skal være likt etterpå. Dagen i dag måles mens prøven går, og sammenlignes derfor ikke.
const data=()=>{const d=json(DATA);return JSON.stringify([d.days?.['2026-12-25']?.a,d.days?.['2026-12-25']?.h,d.days?.['2026-12-26']?.a,(d.sess||[]).filter(x=>x.n==='Valheim'),(d.links||[]).map(l=>[l.n,l.u]),d.hide])};
const DESK=ps(`[Environment]::GetFolderPath('Desktop')`),STARTM=process.env.APPDATA+'\\Microsoft\\Windows\\Start Menu\\Programs',login=()=>ps(`$p=Get-ItemProperty 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run'; ($p.PSObject.Properties | ? { $_.Value -like '*alt-mulig*' } | % { $_.Name+'='+$_.Value }) -join '|'`);
// Tilbake til en vanlig PC med gammel MAYA. melding er den signerte oppdateringen, og ligger klar som om den alt er hentet.
async function gammel(melding,fil){drep();await vent(1500);ps(`Remove-ItemProperty '${RUN}' -Name '!MAYA-rett' -ErrorAction SilentlyContinue`);for(let i=0;mapper().some(n=>/^alt-mulig/i.test(n));i++)try{drep();for(const n of mapper())fs.rmSync(LA+'\\Programs\\'+n,{recursive:true,force:true,maxRetries:4,retryDelay:500})}catch(e){if(i>20)throw e;await vent(2e3)}ps(`Remove-ItemProperty '${RUN}' -Name '!MAYA-rett' -ErrorAction SilentlyContinue`);fs.rmSync(DIR,{recursive:true,force:true,maxRetries:10,retryDelay:500});
  execFileSync(F+'/gammel.exe',['/S']);if(motor()!==FRA)throw Error('gammel motor er '+motor());fs.mkdirSync(DIR+'\\app',{recursive:true});fs.mkdirSync(PROG,{recursive:true});fs.writeFileSync(DATA,JSON.stringify(SAA));
  if(melding)fs.copyFileSync(F+'/'+melding,PROG+'\\ny.json');T.fil=F+'/'+(fil||'ny.exe');Object.assign(T,{hastighet:0,kutt:0,hentet:0,ferdig:0,steam:[],torn:[]});await vent(500)}
const er=v=>motor()===v,nyMotor=()=>finnes(APP)&&er(TIL),oppe=async(s=60)=>til(async()=>hoved()&&json(PROG+'\\state.json').ok,s,1e3);
const klarNy=()=>finnes(APP+'.ny\\klar.txt');
// Slutten på hvert tilfelle: MAYA går, tallene er like, og ingenting ligger igjen.
async function helt(n,v,o={}){const g=await til(()=>hoved(),o.s||60,1e3);ok(`${n}: MAYA går igjen av seg selv`,g,mapper());if(!g){start('--skjult');await til(()=>hoved(),30)}ok(`${n}: motoren er ${v}`,er(v),motor());ok(`${n}: tallene er de samme`,await til(()=>data()===S.data,20),data());
  if(!o.rot){ok(`${n}: ingenting ligger igjen`,await til(()=>!runonce()&&mapper().every(x=>x==='alt-mulig'||x==='alt-mulig.ny'&&v===FRA),60,1e3),[mapper(),runonce()])}}
// MAYA henter ikke en motor før den har sett etter spill, og på en treg maskin tar det opptil et minutt. Spør derfor igjen til den er i gang, som når MAYA går videre av seg selv.
const spør=s=>{const h=T.hentet;(async()=>{for(let i=0;i<5;i++){await vent(1e4);if(T.hentet>h||nyMotor())return;await s.sjekk()}})().catch(()=>{});return s.sjekk()};
const frem=async(del=1)=>{start('--skjult');const s=await side();await til(()=>data(),20);S.data=data();spør(s);return s};
// Et forsøk som ikke gikk, prøves igjen dagen etter.
const nesteDag=async()=>{await avslutt();const st=state();if(st.skallBytte)st.skallBytte.t-=864e5+6e4;if(st.skallForsøk)st.skallForsøk-=864e5+6e4;fs.writeFileSync(PROG+'\\state.json',JSON.stringify(st));start('--skjult');const s=await side();await til(()=>data(),20);spør(s);setTimeout(()=>s.lukk(),7e4)};
const D={
async vanlig(){
  await gammel();ok('den gamle har den gamle motoren',inni(FRA)&&!inni(TIL));start('--skjult');let s=await side();await vent(5e3);
  ok('oppstart med Windows slås på',await s.login(true)===true);ok('nøklene lagres i den gamle',await s.skriv('steamnokkel:',SN)!=='' &&await s.skriv('tornnokkel:',TN)!==''&&finnes(DIR+'\\steam.bin')&&finnes(DIR+'\\torn.bin'),fs.readdirSync(DIR));
  T.steam=[];const g=await s.les('steamtimer:'+ID);ok('Steam svarer den gamle med nøkkelen',T.steam.includes(SN),g);S.data=data();s.lukk();
  ps(`$w=New-Object -ComObject WScript.Shell;$l=$w.CreateShortcut('${DESK}\\Prove spill.lnk');$l.TargetPath='${EXE}';$l.Arguments='--spill=steam%3A1';$l.Save()`);if(finnes(DESK+'\\MAYA.lnk'))fs.rmSync(DESK+'\\MAYA.lnk');const L0=login(),startm=ps(`(New-Object -ComObject WScript.Shell).CreateShortcut('${STARTM}\\MAYA.lnk').TargetPath`),K0=[DIR+'\\steam.bin',DIR+'\\torn.bin'].map(f=>fs.readFileSync(f).toString('hex')).join();
  await avslutt();ok('den gamle avsluttes',!gaar());
  // Den signerte oppdateringen kommer slik den ekte gjør: MAYA leser den selv, tar den i bruk, og finner feltet om motoren.
  fs.copyFileSync(F+'/ny.json',PROG+'\\levert.json');const t0=Date.now();start('--skjult');let borte=0,tilbake=0;
  const byttet=await til(()=>{const g=gaar();if(!g&&klarNyFoer)borte||=Date.now();if(g&&borte&&!tilbake)tilbake=Date.now();klarNyFoer=klarNyFoer||klarNy();return tilbake&&nyMotor()},400,150);
  ok('MAYA henter, kontrollerer og bytter motoren selv',byttet,[mapper(),motor(),T,state()]);si(`fra start til ny motor: ${((Date.now()-t0)/1e3).toFixed(0)} s, MAYA var borte i ${((tilbake-borte)/1e3).toFixed(1)} s`);
  ok('hentet én gang, fra riktig adresse',T.hentet===1&&T.url===`/matfelhau/App/releases/download/skall-${TIL}/Alt-mulig-installer.exe`,[T.hentet,T.url]);
  await helt('vanlig bytte',TIL,{s:30});ok('vinduet er fortsatt lukket',/--skjult/.test(hoved()?.c||''),hoved()?.c);
  ok('en slettet snarvei kommer ikke tilbake',!finnes(DESK+'\\MAYA.lnk'));ok('snarveien i Start virker',startm===EXE&&finnes(STARTM+'\\MAYA.lnk'),startm);ok('snarveien til et spill er der, og peker på MAYA',ps(`$l=(New-Object -ComObject WScript.Shell).CreateShortcut('${DESK}\\Prove spill.lnk');$l.TargetPath+' '+$l.Arguments`)===EXE+' --spill=steam%3A1');
  ok('oppstart med Windows er som før',L0!==''&&login()===L0,[L0,login()]);await vent(4e4);ok('den hentede filen er slettet',!finnes(PROG+'\\motor.exe'));ok('det er tatt en kopi av tallene før byttet',finnes(DIR+`\\app\\data-for-skall-${TIL}.json`),fs.readdirSync(DIR+'\\app'));ok('den bytter ikke én gang til',T.hentet===1&&nyMotor()&&!klarNy());
  await avslutt();start('--skjult');s=await side();T.steam=[];const e=await s.les('steamtimer:'+ID);ok('Steam-nøkkelen kan leses etter byttet',T.steam.length===1&&T.steam[0]===SN,[T.steam,e]);T.torn=[];const to=await s.les('torn:');ok('Torn-nøkkelen kan leses etter byttet',T.torn.length>0&&T.torn.every(x=>x==='ApiKey '+TN),[T.torn,to]);
  ok('filene med nøklene er ikke skrevet om',K0===[DIR+'\\steam.bin',DIR+'\\torn.bin'].map(f=>fs.readFileSync(f).toString('hex')).join());ok('siden sier at oppstart med Windows er på',await s.login('undefined')===true);ok('den nye MAYA kjører på den nye motoren',inni(TIL)&&les(DIR+'\\skall-ok.txt').trim()===TIL,les(DIR+'\\skall-ok.txt'));s.lukk();
  // Samme fil, dobbeltklikket. Den skal be MAYA lagre og lukke, og legge seg over.
  let k=0;try{execFileSync(F+'/ny.exe',['/S'],{timeout:18e4})}catch(e){k=e.status||1}ok('samme fil virker som en vanlig installasjon mens MAYA er åpen',k===0&&nyMotor(),[k,mapper()]);ok('tallene er de samme etterpå',data()===S.data);
},
async synlig(){
  await gammel('ny.json');start();const s=await side();await til(()=>data(),20);S.data=data();await vent(3e3);await spør(s);ok('filen er hentet og pakket ut mens vinduet er åpent',await til(klarNy,240),[T,mapper(),state()]);await vent(7e4);ok('MAYA bytter ikke mens vinduet er åpent',er(FRA)&&!!hoved());
  s.bruk();ok('trykk på Update bytter',await til(nyMotor,120),[mapper(),state()]);await helt('synlig bytte',TIL);ok('vinduet kommer tilbake åpent',!/--skjult/.test(hoved()?.c||'--skjult')&&await til(()=>ps(`@(Get-Process -Name 'Alt mulig' | ? { $_.MainWindowHandle -ne 0 }).Count`)!=='0',30,1e3),hoved()?.c);
},
async nett(){
  await gammel('feilsignatur.json');let s=await frem();await vent(6e4);ok('feil signatur: ingenting hentes, og utgaven brukes ikke',T.hentet===0&&state().ok!==V&&er(FRA),[T.hentet,state()]);s.lukk();
  await gammel('feilsum.json');s=await frem();await til(()=>T.ferdig,120);await vent(25e3);ok('feil sjekksum: filen kjøres aldri og slettes',T.ferdig===1&&!finnes(PROG+'\\motor.exe')&&!finnes(PROG+'\\motor.exe.tmp')&&!finnes(APP+'.ny')&&er(FRA)&&!!hoved(),[T,fs.readdirSync(PROG)]);s.lukk();
  await gammel('ny.json');T.kutt=3e7;s=await frem();await til(()=>T.hentet,60);await vent(25e3);ok('brutt nedlasting: ingen halv fil ligger igjen',T.hentet===1&&!finnes(PROG+'\\motor.exe')&&!finnes(PROG+'\\motor.exe.tmp')&&er(FRA)&&!!hoved(),[T,fs.readdirSync(PROG)]);
  T.kutt=0;await s.sjekk();await vent(2e4);ok('den prøver ikke igjen samme dag',T.hentet===1,T);s.lukk();await avslutt();const st=state();st.skallForsøk-=864e5+6e4;fs.writeFileSync(PROG+'\\state.json',JSON.stringify(st));await vent(1e3);s=await frem();ok('dagen etter går det',await til(nyMotor,240),[T,mapper()]);await helt('etter brutt nedlasting',TIL);s.lukk();
  // Filen byttes ut etter at den er kontrollert, men før den kjøres.
  await gammel('ny.json');start();s=await side();await til(()=>data(),20);S.data=data();await vent(3e3);spør(s);await til(klarNy,240);await vent(5e3);fs.appendFileSync(PROG+'\\motor.exe','x');s.bruk();await vent(15e3);ok('en fil som er endret etter kontrollen, kjøres ikke',er(FRA)&&!!hoved()&&!finnes(PROG+'\\motor.exe')&&!runonce(),[mapper(),runonce()]);s.lukk();
},
async spill(){
  // MAYA regner spillet som åpent i ti minutter etter at det sist ble sett, i tilfelle det bare krasjet eller startes på nytt.
  const cs=path.join(process.env.RUNNER_TEMP,'cs2.exe'),spill=()=>{const c=spawn(cs,[],{detached:true,stdio:'ignore'});c.unref();return c.pid},stopp=p=>{try{process.kill(p)}catch{}};
  const sett=s=>til(async()=>await s.kjor(`/Counter-Strike 2/.test(document.body.textContent)`)===true||!!json(DATA)?.apps?.['Counter-Strike 2'],150,1e3);
  T.melding=F+'/ny.json';const nå=async s=>JSON.stringify([/cs2/.test(execFileSync('tasklist.exe',{encoding:'utf8'})),await s.kjor(`document.body.innerText.match(/.{0,40}Counter-Strike 2.{0,60}/s)?.[0]||''`),await s.les('synlig:')]);
  await gammel('ny.json');let p=spill();let s=await frem();ok('siden ser spillet',await sett(s));await s.sjekk();await vent(6e4);ok('spill åpent: ingenting hentes',T.hentet===0,T);stopp(p);await vent(3e4);si('30 s etter spillet: '+await nå(s));ok('når spillet er lukket, hentes den av seg selv',await til(()=>T.hentet,1080,1e3),T);ok('og byttet kommer',await til(nyMotor,240),mapper());await helt('etter et spill',TIL);s.lukk();
  await gammel('ny.json');T.hastighet=4e6;s=await frem();await til(()=>T.hentet,60);p=spill();ok('et spill starter under henting: filen legges bort',await til(()=>T.hentet&&!T.ferdig&&fs.existsSync(PROG)&&!finnes(PROG+'\\motor.exe.tmp'),60)&&!finnes(PROG+'\\motor.exe'),[T,fs.readdirSync(PROG)]);await vent(5e3);ok('MAYA går videre',!!hoved()&&er(FRA));ok('spillet bruker ikke opp dagens forsøk',await til(()=>!state().skallForsøk,10),state());stopp(p);s.lukk();
  await gammel('ny.json');start();s=await side();await til(()=>data(),20);S.data=data();await vent(3e3);spør(s);ok('klar til bytte',await til(klarNy,240));await vent(5e3);p=spill();await sett(s);await s.skriv('gjem:','');s.bruk();await vent(75e3);ok('et spill starter før byttet: MAYA venter',er(FRA)&&!!hoved()&&!runonce(),[mapper(),runonce()]);stopp(p);await vent(3e4);si('30 s etter spillet: '+(er(FRA)?await nå(s):'byttet'));ok('og bytter når spillet er lukket',await til(nyMotor,900,1e3),[mapper(),state()]);await helt('etter å ha ventet',TIL);s.lukk();
},
// Spillet er åpent før MAYA starter, men bak et annet vindu. MAYA kan ikke vite om det av det som er foran.
async bak(){
  const T0=process.env.RUNNER_TEMP,start1=n=>{const c=spawn(path.join(T0,n),[],{detached:true,stdio:'ignore'});c.unref();return c.pid},stopp=p=>{try{process.kill(p)}catch{}};T.melding=F+'/ny.json';
  const foran=()=>ps(`Add-Type -Namespace A -Name B -MemberDefinition '[DllImport("user32.dll")] public static extern System.IntPtr GetForegroundWindow(); [DllImport("user32.dll")] public static extern int GetWindowThreadProcessId(System.IntPtr h, out int p);'; $i=0; [void][A.B]::GetWindowThreadProcessId([A.B]::GetForegroundWindow(),[ref]$i); (Get-Process -Id $i).ProcessName`);
  // MAYA kjenner bare spill du har spilt eller har i Library, så først er spillet foran i litt over et minutt.
  await gammel('ny.json');const p=start1('cs2.exe');let s=await frem();ok('siden ser spillet mens det er foran',await til(async()=>await s.kjor(`/Counter-Strike 2/.test(document.body.textContent)`)===true||!!json(DATA)?.apps?.['Counter-Strike 2'],150,1e3));await vent(9e4);s.lukk();await avslutt();ok('MAYA er lukket, og husker spillet',!gaar()&&!!json(DATA).apps?.['Counter-Strike 2'],json(DATA).apps);ok('ingenting er hentet så langt',T.hentet===0,T);
  const q=start1('foran.exe');await vent(3e3);ok('et annet vindu er foran spillet',foran()==='foran',foran());
  s=await frem();for(let i=0;i<3;i++){await vent(5e4);await s.sjekk()}ok('spill åpent bak et annet vindu: ingenting hentes',T.hentet===0&&er(FRA)&&!!hoved(),T);
  stopp(p);const t=Date.now();ok('når spillet er lukket, hentes den av seg selv',await til(()=>T.hentet,1080,1e3),T);si(`hentet ${((Date.now()-t)/6e4).toFixed(1)} min etter at spillet ble lukket`);ok('og byttet kommer',await til(nyMotor,240),mapper());await helt('spill bak et vindu',TIL);stopp(q);s.lukk();
},
// Er målingen slått av, kan ikke MAYA se spill i det hele tatt. Da skal motoren likevel komme.
async av(){
  T.melding=F+'/ny.json';await gammel('ny.json');fs.writeFileSync(DATA,JSON.stringify({...SAA,off:true}));const s=await frem();ok('målingen er av',await til(async()=>json(DATA).off===true,20));
  ok('målingen av: motoren hentes og byttes',await til(nyMotor,400,1e3),[T,mapper(),state()]);await helt('målingen av',TIL);ok('målingen er fortsatt av etterpå',await til(()=>json(DATA).off===true,30));s.lukk();
},
async disk(){
  const FYLL='C:\\fyll.bin',ledig=()=>fs.statfsSync('C:\\').bavail*fs.statfsSync('C:\\').bsize,fyll=n=>{tom();for(let i=0;i<5;i++){const b=ledig()-n-(i?i*2e8:0);if(b<=0)break;try{execFileSync('fsutil.exe',['file','createnew',FYLL+i,String(Math.floor(b))],{stdio:'pipe'});break}catch(e){si('fsutil: '+String(e.stdout||e.message).trim())}}for(let i=5;i<60&&ledig()>n+2e7;i++)try{execFileSync('fsutil.exe',['file','createnew',FYLL+i,String(Math.floor(Math.min(ledig()-n,2e8)))],{stdio:'pipe'})}catch{}},tom=()=>{for(let i=0;i<60;i++)fs.rmSync(FYLL+i,{force:true})};
  try{
  await gammel('ny.json');fyll(8e8);let s=await frem();await vent(5e4);ok('under 1 GB ledig: ingenting hentes',T.hentet===0,[T,ledig()/1e6|0]);s.lukk();tom();
  await gammel('ny.json');s=await frem();ok('utpakkingen starter',await til(()=>finnes(APP+'.ny'),180,100));fyll(3e7);await til(()=>!finnes(APP+'.ny'),120);ok('disken fylles under utpakking: bare den nye mappen ryddes',er(FRA)&&!!hoved()&&!klarNy(),[mapper(),ledig()/1e6|0]);tom();s.lukk();
  await gammel('ny.json');start();s=await side();await til(()=>data(),20);S.data=data();await vent(3e3);spør(s);await til(klarNy,240);await vent(6e3);fyll(6e7);s.bruk();await vent(6e4);console.log('     ledig',ledig()/1e6|0,'MB');await helt('disken er nesten full når den skal bytte',er(TIL)?TIL:FRA);tom();s.lukk();
  }finally{tom()}
},
async laast(){
  const hold=f=>new Promise((ja,nei)=>{const c=spawn('powershell.exe',['-NoProfile','-Command',`$f=[IO.File]::Open('${f}','Open','Read','None');'holder';Start-Sleep 3600`]);c.stdout.once('data',()=>ja(()=>c.kill()));c.on('exit',()=>nei(Error('fikk ikke låst '+f)))}),klar=async()=>{await gammel('ny.json');start();const s=await side();await til(()=>data(),20);S.data=data();await vent(3e3);spør(s);if(!await til(klarNy,240))throw Error('ikke klar');await vent(5e3);return s};
  let s=await klar(),slipp=await hold(APP+'\\LICENSES.chromium.html'),id=hoved().id;s.bruk();await til(()=>hoved()&&hoved().id!==id,120,1e3);await helt('en fil i MAYA er låst',FRA);s.lukk();
  // Vinduet er lukket og filen fortsatt låst. MAYA skal ikke starte på nytt om og om igjen.
  await avslutt();start('--skjult');await til(()=>hoved(),30);const sett=new Set;const t0=Date.now();while(Date.now()-t0<48e4){const h=hoved();if(h)sett.add(h.id);await vent(1500)}ok('MAYA prøver ikke igjen og igjen mens filen er låst',sett.size<=2,`${sett.size-1} omstarter på 8 minutter`);slipp();ok('motoren er ikke valgt bort',!state().skallFeil?.includes(TIL),state());await nesteDag();ok('byttet kommer dagen etter, når filen er ledig',await til(nyMotor,300,1e3),[mapper(),state()]);await helt('dagen etter en låst fil',TIL);
  s=await klar();slipp=await hold(APP+'.ny\\LICENSES.chromium.html');id=hoved().id;s.bruk();await til(()=>hoved()&&hoved().id!==id,120,1e3);await helt('antivirus holder en fil i den nye mappen',FRA);await vent(4e4);slipp();ok('en låst fil gjør ikke at denne motoren blir valgt bort for alltid',!finnes(DIR+'\\skall-feil.txt')&&!state().skallFeil?.includes(TIL),[les(DIR+'\\skall-feil.txt'),state()]);s.lukk();
  s=await klar();fs.rmSync(APP+'.ny\\ffmpeg.dll');s.bruk();await til(()=>!hoved(),40,500);await helt('antivirus har fjernet en fil fra den nye mappen',FRA);s.lukk();
},
async strom(){
  const punkter={pakk:'mens filene pakkes ut',varslet:'rett før den gamle mappen flyttes',mellom:'mellom de to navnebyttene',ny:'rett etter det andre navnebyttet',kontroll:'før den nye er godkjent',reserve:'når den gamle er lagt til side',rydder:'mens det ryddes',flyttet:'mens den gamle skal tilbake',tilbake:'når den gamle er tilbake'};
  for(const[p,tekst]of Object.entries(punkter)){
    const vond=p==='flyttet'||p==='tilbake';await gammel(vond?'starterikke.json':'punkt.json',vond?'starterikke.exe':'punkt.exe');fs.writeFileSync(`${APP}.vent-${p}`,'');const s=await frem();ok(`når ${p}`,await til(()=>finnes(`${APP}.stopp-${p}`),400,100),[mapper(),state()]);
    // Strømmen går: installasjonen og MAYA forsvinner i samme øyeblikk. Så logger Windows på og kjører det som står i RunOnce. Navnet begynner med !, så Windows sletter det først når kommandoen er ferdig.
    drep();await vent(1500);drep();fs.rmSync(`${APP}.vent-${p}`,{force:true});fs.rmSync(`${APP}.stopp-${p}`,{recursive:true,force:true});const R=runonce();si(`${p}: ${mapper().join(', ')} | RunOnce ${R?'står':'står ikke'}`);
    if(R){const m=/^"([^"]+)"\s*(.*)$/.exec(R);ok(`strømmen går ${tekst}: reparasjonen finnes`,!!m&&finnes(m[1]),R);const c=spawn(m[1],m[2].split(' ').filter(Boolean),{cwd:LA,stdio:'ignore'});await Promise.race([new Promise(r=>c.on('exit',r)),vent(15e4)]);await vent(1e3);ps(`Remove-ItemProperty '${RUN}' -Name '!MAYA-rett' -ErrorAction SilentlyContinue`)}
    else start('--skjult');
    await helt(`strømmen går ${tekst}`,er(TIL)?TIL:FRA,{s:40});ok(`${p}: MAYA kommer helt opp`,await til(async()=>{await avslutt();start('--skjult');const q=await side();const v=await til(async()=>await q.kjor(OPPE)===true,40,1e3);q.lukk();return v},90),state());
    ok(`strømmen går ${tekst}: motoren blir ikke valgt bort for alltid`,!state().skallFeil?.includes(TIL)&&!finnes(DIR+'\\skall-feil.txt'),state());
    if(er(FRA)&&!vond){fs.rmSync(`${APP}.vent-${p}`,{force:true});await nesteDag();ok(`${p}: byttet blir gjort etterpå`,state().skallFeil?.includes(TIL)||await til(nyMotor,420,1e3),[mapper(),state()]);await til(()=>!runonce(),60)}
  }
},
async svikt(){
  for(const[f,tekst]of[['starterikke','den nye motoren starter ikke'],['taus','den nye motoren starter, men MAYA kommer aldri opp']]){
    await gammel();start('--skjult');let s=await side();await vent(4e3);await s.skriv('steamnokkel:',SN);S.data=data();s.lukk();await avslutt();fs.copyFileSync(F+`/${f}.json`,PROG+'\\ny.json');T.fil=F+`/${f}.exe`;T.hentet=0;
    s=await frem();ok(tekst+': byttet ble prøvd',await til(nyMotor,300,500),[mapper(),state()]);const t=Date.now();ok(tekst+': den gamle er tilbake',await til(()=>er(FRA)&&hoved(),200,1e3),mapper());si(`tilbake etter ${(Date.now()-t)/1e3|0} s`);await helt(tekst,FRA);
    ok(tekst+': den prøves ikke igjen',await til(()=>state().skallFeil?.includes(TIL),60)&&T.hentet===1,[state(),T.hentet]);await vent(45e3);ok(tekst+': fortsatt den gamle, uten nye forsøk',er(FRA)&&!klarNy()&&T.hentet===1,mapper());s.lukk();
    await avslutt();start('--skjult');s=await side();T.steam=[];let svar;ok(tekst+': nøkkelen kan leses',await til(async()=>{svar=await s.les('steamtimer:'+ID);return T.steam[0]===SN},90,5e3),[T.steam,svar]);if(svar&&/feil/.test(svar))si(svar);ok(tekst+': MAYA kan fortsatt brukes',await til(async()=>await s.kjor(OPPE)===true,40,1e3),await s.kjor(`document.querySelector('h1')?.textContent+' | '+document.body.innerText.slice(0,300)`));s.lukk();ps(`Get-Process | ? { $_.Name -eq 'WerFault' } | Stop-Process -Force -ErrorAction SilentlyContinue`);
  }
}};
let T,klarNyFoer=false;
(async()=>{T=await require('./tjener')(process.env.PFX);await D[DEL]();drep();console.log(feil+' feil');process.exit(feil?1:0)})().catch(async e=>{console.log('::error::'+(e.stack||e));try{console.log(mapper(),runonce(),state(),T,pros())}catch{}drep();process.exit(1)});
