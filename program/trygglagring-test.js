// Tåler lagringen at noe går galt mens MAYA skriver? Hele appen, med store data: drept midt i en skriving, filer låst av et annet program, full disk, startet to ganger, og PC-en slått av under et spill.
// Bruk: node trygglagring-test.js [drap|laas|full|to|av]. Kjør pakk.js først. På Linux: xvfb-run -a, og bare drap, to og av (uten Windows sin egen beskjed). Alt er oppdiktet.
// At prosessen dør, er ikke det samme som at strømmen går: det Windows holder i minnet, blir likevel skrevet. At filene tvinges ut på disken før de byttes, er lest i koden.
const{_electron}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),os=require('os'),path=require('path'),{execFileSync,spawn}=require('child_process');
const win32=process.platform==='win32',EXE=__dirname+'/node_modules/electron/dist/electron'+(win32?'.exe':''),MAIN=__dirname+'/src/main.js',N=win32?'liksomspill':'Valheim';let feil=0;
const ok=(n,c,x='')=>{if(!c)feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':typeof x==='string'?x:JSON.stringify(x))},vent=ms=>new Promise(r=>setTimeout(r,ms)),til=async(f,ms=2e4)=>{for(const t=Date.now();Date.now()-t<ms;){try{const v=await f();if(v)return v}catch{}await vent(200)}return false};
const les=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return null}},ps=(k,...a)=>execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',k,...a],{encoding:'utf8'});
// Fem år med tall, rundt 10 MB, så en skriving tar så lang tid at den kan bli avbrutt.
const DATA=()=>{const days={};for(let i=0;i<1800;i++){const a={},t={};for(let j=0;j<40;j++){a['Program '+j]=10+j/7;t['Program '+j]={10:3.21,11:4.56,12:2.23+j/3}}days[new Date(Date.UTC(2021,11,1+i%1800)).toISOString().slice(0,10)]={a,t,h:Array(24).fill(1.23),ai:[]}}days['2026-01-01'].a.Valheim=90;return{v:1,days,sess:[],apps:{Valheim:{c:'Spill'},liksomspill:{c:'Spill',u:1}},imported:true}};
const hjem=(filer={},H=fs.mkdtempSync(path.join(os.tmpdir(),'trygg-')))=>{const D=path.join(H,'AppData/Local/AltMulig'),A=path.join(D,'app');fs.mkdirSync(A,{recursive:true});for(const[f,v]of Object.entries({'data.json':JSON.stringify(DATA()),...filer}))fs.writeFileSync(path.join(A,f),v);
  fs.writeFileSync(H+'/pwsh.sh','#!/bin/sh\nwhile true; do node -e \'console.log(Buffer.from(JSON.stringify({k:"t",n:"valheim",p:"C:/x/valheim.exe",d:"Valheim",t:"",i:0})).toString("base64"))\'; sleep 1; done\n',{mode:0o755});return{H,D,A,f:path.join(A,'data.json')}};
const env=h=>({...process.env,CLAUDE_CONFIG_DIR:'',CODEX_HOME:'',ALTMULIG_HOME:h.H,...(win32?{}:{ALTMULIG_PS:h.H+'/pwsh.sh'}),ALTMULIG_URL:'http://127.0.0.1:9/x',ALTMULIG_NETT:'http://127.0.0.1:9',ALTMULIG_STEAMAPI:'http://127.0.0.1:9'});
const start=async h=>{const a=await _electron.launch({executablePath:EXE,args:['--no-sandbox',MAIN],env:env(h),timeout:6e4}),p=await a.firstWindow();p.on('pageerror',e=>ok('sidefeil',false,e.message));await p.waitForSelector('h1',{timeout:6e4});return{a,p,pid:await a.evaluate(()=>process.pid)}};
// I Windows er prosessen Playwright kjenner, et skall rundt Electron. Pid hentes derfor fra MAYA selv, og prøven sier fra hvis prosessen lever etterpå.
const drep=async pid=>{const lever=()=>{try{process.kill(pid,0);return true}catch{return false}};try{win32?execFileSync('taskkill',['/F','/T','/PID',String(pid)],{stdio:'ignore'}):process.kill(pid,'SIGKILL')}catch{}if(!await til(()=>!lever(),1e4))ok('MAYA ble virkelig drept',false,pid);await vent(1200)};
// Minuttene mellom to hele lagringer ligger i den lille filen ved siden av (lagrelite.js). Den blir borte når alt er lagret i data.json.
const V=h=>les(h.f)?.days?.['2026-01-01']?.a?.Valheim,LITEN=h=>path.join(h.A,'data-kopi-naa.json'),økter=h=>les(LITEN(h))?.[1]?.sess||les(h.f)?.sess||[],spilt=h=>økter(h).filter(x=>x.n===N).reduce((s,x)=>s+x.m,0),spillet=()=>win32?spawn(__dirname+'/liksomspill.exe',[],{stdio:'ignore'}):{kill(){}};
// Meldingen nederst står bare noen sekunder.
const melding=async p=>{const t=await p.evaluate(()=>document.getElementById('msg').textContent);return/Couldn’t save/.test(t)&&t};
const T={
  async drap(){
    // Hele appen, drept på et tilfeldig sted mens den starter, retter opp, tar kopier og lagrer.
    const h=hjem({'verdener.json':'{"t":5,"v":{}}','prestasjoner.json':'{"spill":{},"sum":{},"sumt":7}'});let hel=0,R=12,skrev=0;const skadet=()=>fs.readdirSync(h.A).filter(x=>/skadet/.test(x));
    for(let i=0;i<R;i++){const t=Date.now(),c=spawn(EXE,['--no-sandbox',MAIN],{env:env(h),stdio:'ignore'});await vent(1200+Math.random()*9e3);await drep(c.pid);if(V(h)===90)hel++;if(fs.readdirSync(h.A).some(x=>fs.statSync(path.join(h.A,x)).ctimeMs>t))skrev++}
    ok('drept '+R+' ganger under oppstart og lagring: data.json er hel hver gang',hel===R,[hel,R]);console.log(`     MAYA rakk å skrive noe i ${skrev} av ${R} runder`);ok('og MAYA var i gang med å skrive i noen av rundene',skrev>0,skrev);
    // Så midt i selve skrivingen: store tekster skrives om igjen og om igjen slik MAYA gjør det, til prosessen dør.
    let bra=0,midt=0;R=8;for(let i=0;i<R;i++){const s=await start(h);await vent(2500);
      await s.p.evaluate(()=>{window.__nr=0;claude.use('desktop').then(async d=>{const x='x'.repeat(2e7),F='~/AppData/Local/AltMulig/app/prove.json';for(let i=1;;i++){await d.fs.writeFile(F+'.tmp',JSON.stringify({i,x,slutt:i}),'utf8');await d.fs.rename(F+'.tmp',F);window.__nr=i}})});
      if(!await til(()=>s.p.evaluate(()=>window.__nr>1),3e4))break;await vent(Math.random()*700);const nr=await s.p.evaluate(()=>window.__nr);await drep(s.pid);const o=les(h.A+'/prove.json');if(o&&o.i===o.slutt&&o.i>=nr&&V(h)===90)bra++;try{JSON.parse(fs.readFileSync(h.A+'/prove.json.tmp','utf8'))}catch(e){if(e.code!=='ENOENT')midt++}}
    ok('drept på et tilfeldig sted mens det skrives: den siste hele utgaven ligger der',bra===R,[bra,R]);console.log(`     ${midt} av ${R} ble drept mens filen var halvveis`);
    const s=await start(h);await vent(4000);ok('og MAYA starter uten å melde om skade',!skadet().length&&V(h)===90&&(await s.p.evaluate(()=>document.getElementById('dlg').open))===false,skadet());ok('filene ved siden av er hele',les(h.A+'/verdener.json')?.t===5&&les(h.A+'/prestasjoner.json')?.sumt===7);await drep(s.pid)},
  async laas(){if(!win32)return console.log('hopp laas: bare på Windows');
    const laas=async F=>{const c=spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command',`$s=@(${F.map(f=>`[IO.File]::Open('${f}','Open','ReadWrite','None')`).join(',')}); 'laast'; [Console]::In.ReadLine() | Out-Null; $s | % { $_.Close() }`]);await new Promise((r,j)=>{c.stdout.on('data',r);c.stderr.on('data',b=>j(Error(String(b))))});return async()=>{c.stdin.write('\n');c.stdin.end();await new Promise(r=>c.on('exit',r))}};
    const PR='{"spill":{"10":{"t":5,"p":[],"s":[],"n":[],"tall":[],"h":[]}},"sum":{},"sumt":7}',VE='{"t":5,"t0":4,"mapper":{},"borte":[],"les":[1],"v":{}}',h=hjem({'prestasjoner.json':PR,'verdener.json':VE});
    const S=[{n:'Minecraft',s:Date.now()-9e6,e:Date.now()-8e6,m:16}],d=les(h.f);d.sess=S;d.apps.Minecraft={c:'Spill'};fs.writeFileSync(h.f,JSON.stringify(d));
    // Alt er låst når MAYA starter
    let slipp=await laas([h.f,h.A+'\\prestasjoner.json',h.A+'\\verdener.json']),s=await start(h);await vent(12e3);ok('låst ved start: viser ikke eksempeltall',(await s.p.textContent('#th'))==='Waiting for the file',await s.p.textContent('#th'));await slipp();
    ok('låst ved start: ingenting er skrevet over',V(h)===90&&fs.readFileSync(h.A+'/prestasjoner.json','utf8')===PR&&fs.readFileSync(h.A+'/verdener.json','utf8')===VE);
    ok('fortsetter av seg selv når filen er ledig',await til(async()=>(await s.p.textContent('#th'))!=='Waiting for the file',12e4),await s.p.textContent('#th'));await drep(s.pid);
    // Bare filene ved siden av er låst ved start, og slippes etterpå
    slipp=await laas([h.A+'\\prestasjoner.json',h.A+'\\verdener.json']);s=await start(h);await vent(3e4);await slipp();await vent(75e3);ok('de små filene låst ved start: tallene i dem står',les(h.A+'/prestasjoner.json')?.sumt===7&&les(h.A+'/verdener.json')?.t===5,[les(h.A+'/prestasjoner.json'),les(h.A+'/verdener.json')]);
    // Låst mens et spill måles
    const g=spillet();ok('spillet måles',await til(()=>spilt(h)>.3,15e4),spilt(h));const før=spilt(h);slipp=await laas([h.f,...(fs.existsSync(LITEN(h))?[LITEN(h)]:[])]);const t0=Date.now(),m=await til(()=>melding(s.p),13e4);await vent(13e4-(Date.now()-t0));await slipp();ok('låst i to minutter: appen sier fra',m);console.log('     melding: '+m);
    ok('og tiden fra da filen var låst, kommer med',await til(()=>spilt(h)>før+1.8,15e4),[før,spilt(h)]);ok('resten av tallene er der',V(h)===90);g.kill();await drep(s.pid)},
  async full(){if(!win32)return console.log('hopp full: data-test.js prøver det på Linux');
    const v=path.join(os.tmpdir(),'trygg.vhdx'),dp=t=>{const f=path.join(os.tmpdir(),'dp.txt');fs.writeFileSync(f,t);return execFileSync('diskpart',['/s',f],{encoding:'utf8'})};dp(`create vdisk file="${v}" maximum=400 type=expandable\nselect vdisk file="${v}"\nattach vdisk\ncreate partition primary\nformat fs=ntfs quick\nassign letter=T\n`);
    try{const h=hjem({},'T:\\hjem'),g=spillet(),s=await start(h);ok('spillet måles',await til(()=>spilt(h)>.3,15e4),spilt(h));const før=spilt(h);let i=0;const fyll=()=>{for(const n of[5e7,5e6,5e5,5e4,4096,512])for(;;)try{fs.writeFileSync('T:\\fyll'+i++,Buffer.alloc(n))}catch{break}};fyll();const m=await til(async()=>{fyll();return melding(s.p)},15e4);
      ok('full disk: appen sier fra',m);console.log('     melding: '+m);ok('full disk: siste hele utgave ligger der',V(h)===90&&spilt(h)>=før,[V(h),spilt(h)]);await drep(s.pid);
      const s2=await start(h).catch(e=>({e}));ok('full disk: MAYA starter',!s2.e,String(s2.e));await vent(5e3);ok('full disk: tallene er der etter en omstart',V(h)===90&&spilt(h)>=før);for(const f of fs.readdirSync('T:\\'))if(f.startsWith('fyll'))fs.rmSync('T:\\'+f);
      const n=spilt(h);ok('plass igjen: måler og lagrer videre',await til(()=>spilt(h)>n+.5,18e4),[n,spilt(h)]);g.kill();if(s2.pid)await drep(s2.pid)}finally{await vent(2e3);try{dp(`select vdisk file="${v}"\ndetach vdisk\n`)}catch(e){console.log('     '+e.message)}}},
  async to(){
    const h=hjem();let bra=0;const lever=c=>c.exitCode===null&&c.signalCode===null;
    for(let i=0;i<5;i++){const c=[0,1,2].map(()=>spawn(EXE,['--no-sandbox',MAIN],{env:env(h),stdio:'ignore'}));await vent(9e3);const n=c.filter(lever).length;if(n===1&&V(h)===90)bra++;else console.log('     igjen:',n,V(h));for(const x of c)if(lever(x))await drep(x.pid)}
    ok('startet tre ganger på likt: bare én blir igjen, og tallene er hele',bra===5,bra)},
  async av(){
    const h=hjem(),g=spillet();let s=await start(h);ok('spillet måles',await til(()=>spilt(h)>.3,15e4),spilt(h));
    // Strømmen går: ingen får beskjed
    await vent(8e4);const ekte=Date.now();await drep(s.pid);let x=økter(h).findLast(x=>x.n===N);ok('drept uten beskjed: høyst halvannet minutt er borte',ekte-x.e<9e4,(ekte-x.e)/1e3);
    s=await start(h);await vent(9e4);const n1=spilt(h);ok('og målingen går videre etterpå',n1>.8&&V(h)===90,n1);
    // Windows slås av på vanlig måte: vinduet får beskjed, og prosessen dør like etter
    if(win32){await vent(35e3);const pid=await s.a.evaluate(()=>process.pid),svar=ps(`Add-Type 'using System;using System.Text;using System.Runtime.InteropServices;public class W{public delegate bool E(IntPtr h,IntPtr l);[DllImport("user32.dll")]public static extern bool EnumWindows(E e,IntPtr l);[DllImport("user32.dll")]public static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);[DllImport("user32.dll",CharSet=CharSet.Unicode)]public static extern int GetClassName(IntPtr h,StringBuilder s,int n);[DllImport("user32.dll")]public static extern IntPtr SendMessageTimeout(IntPtr h,uint m,IntPtr w,IntPtr l,uint f,uint t,out IntPtr r);public static int Av(uint pid){int n=0;EnumWindows((h,l)=>{uint p;GetWindowThreadProcessId(h,out p);var s=new StringBuilder(99);GetClassName(h,s,99);if(p==pid&&s.ToString()=="Chrome_WidgetWin_1"){IntPtr r;SendMessageTimeout(h,0x11,IntPtr.Zero,IntPtr.Zero,0,5000,out r);SendMessageTimeout(h,0x16,(IntPtr)1,IntPtr.Zero,0,5000,out r);n++;}return true;},IntPtr.Zero);return n;}}'; [W]::Av(${pid})`),t=Date.now();
      await vent(2500);await drep(s.pid);x=økter(h).findLast(x=>x.n===N);ok('Windows slås av: alt til beskjeden kom, er lagret',+svar>0&&t-x.e<2e4,[svar.trim(),(t-x.e)/1e3]);ok('og resten er helt',V(h)===90)}
    g.kill()}
};
(async()=>{for(const n of process.argv[2]?[process.argv[2]]:Object.keys(T))try{console.log('--- '+n);await T[n]()}catch(e){ok(n+' kjørte',false,e.stack)}console.log(feil,'feil');process.exit(feil?1:0)})();
