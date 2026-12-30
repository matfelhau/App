// MAYA starter ikke på nytt for en ny utgave mens et spill er åpent, og gjør det når spillet er borte. Den ekte appen på ekte Windows, med liksom-spill.
// Bruk: node vent-app-test.js APP bak|start|skjult|heng|feil. Nøkkelen i nokkel/ er den samme som utgaven i APP er signert med. Bare oppdiktede data.
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto'),{spawn,execFileSync}=require('child_process'),{ps,musOgForan}=require('./winhjelp.js');
if(process.platform!=='win32'||!process.env.GITHUB_ACTIONS){console.log('Bare på Windows hos GitHub');process.exit(1)}
const APP=path.resolve(process.argv[2]),DEL=process.argv[3],PORT=9444;let feil=0,ant=0;const T0=Date.now(),kl=()=>Math.round((Date.now()-T0)/1e3)+' s';
const ok=(n,c,x='')=>{ant++;if(!c)feil++;console.log(`::${c?'notice':'error'}::${c?'ok  ':'FEIL'} ${kl()} ${n} ${c&&x===''?'':(typeof x==='string'?x:JSON.stringify(x)).slice(0,700)}`)},vent=ms=>new Promise(r=>setTimeout(r,ms)),til=async(f,ms=3e4)=>{for(const t=Date.now();Date.now()-t<ms;){try{const v=await f();if(v)return v}catch{}await vent(500)}return false};
const D=path.join(process.env.LOCALAPPDATA,'AltMulig'),PROG=path.join(D,'program'),M=fs.mkdtempSync(path.join(os.tmpdir(),'vent-'));for(const f of[path.join(D,'app'),PROG])fs.mkdirSync(f,{recursive:true});
// ---------- Utgavene: den samme koden, men core.js har en linje til, så MAYA må starte på nytt ----------
const grunn=JSON.parse(JSON.parse(fs.readFileSync('../oppdatering.json','utf8')).data),V0=grunn.v,utgave=n=>V0+'.'+n;
const lever=n=>{const b={...grunn,v:V0.replace(/\d+$/,x=>+x+n),files:{...grunn.files,'core.js':grunn.files['core.js']+'\n// prove '+n}},data=JSON.stringify(b);fs.writeFileSync(path.join(PROG,'levert.json'),JSON.stringify({sig:crypto.sign(null,Buffer.from(data,'utf8'),fs.readFileSync('nokkel/privat.pem')).toString('base64'),data}));return b.v};
// ---------- Vinduene ----------
const lag=(navn,heng)=>{const f=path.join(M,navn+'.exe');ps(`Add-Type -OutputAssembly '${f}' -OutputType WindowsApplication -ReferencedAssemblies System.Windows.Forms -TypeDefinition 'using System.Windows.Forms; public class P { [System.STAThread] public static void Main(){ Form f=new Form(); f.Text="${navn}"; ${heng?'Timer t=new Timer(); t.Interval=4000; t.Tick+=delegate{ System.Threading.Thread.Sleep(System.Threading.Timeout.Infinite); }; t.Start(); ':''}Application.Run(f); } }'`);return f};
const SPILL=lag('valheim',DEL==='heng'),ANNET=lag('code'),VERKT=lag('mittverktoy');const P={};
const apne=(n,f)=>{P[n]=spawn(f,[],{stdio:'ignore'});return vent(2500)},foran=n=>fs.writeFileSync(path.join(M,'foran.txt'),n?String(P[n].pid):''),drep=n=>{execFileSync('taskkill',['/F','/PID',String(P[n].pid)],{stdio:'ignore'});delete P[n]};
const vis=(n,k)=>ps(`Add-Type -Namespace W -Name V -MemberDefinition '[DllImport("user32.dll")] public static extern bool ShowWindowAsync(IntPtr h,int c); [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr h);'; $h=(Get-Process -Id ${P[n].pid}).MainWindowHandle; [void][W.V]::ShowWindowAsync($h,${k}); Start-Sleep -Milliseconds 700; [W.V]::IsIconic($h)`).trim();
const lukk=async n=>{ps(`[void](Get-Process -Id ${P[n].pid}).CloseMainWindow()`);await vent(1500);const ute=P[n].exitCode!==null;delete P[n];return ute};
// ---------- MAYA ----------
const dg=()=>({a:{Valheim:60},h:Array(24).fill(0),ai:[]});
fs.writeFileSync(path.join(D,'app','data.json'),JSON.stringify({v:1,imported:true,days:{'2026-12-20':dg()},sess:[],apps:{Valheim:{c:'Spill',p:SPILL,f:'valheim'},...(DEL==='feil'?{mittverktoy:{c:'Spill',p:VERKT,f:'mittverktoy',u:1}}:{})},...(DEL==='skjult'?{skjulte:['Valheim']}:{})}));
let b,p;const start=()=>spawn(APP,['--remote-debugging-port='+PORT,'--skjult'],{stdio:'ignore',detached:true}).unref();
const kobl=()=>til(async()=>{await b?.close().catch(()=>{});b=await chromium.connectOverCDP('http://127.0.0.1:'+PORT,{timeout:8e3});p=b.contexts()[0].pages().find(x=>x.url().startsWith('app://alt/'));return p&&await p.evaluate(()=>!!document.querySelector('h1')&&!!window.claude)},6e4);
const kall=(f)=>p.evaluate(f=>claude.use('desktop').then(d=>f==='v'?d.own.version:d.own[f]()),f),pid=()=>ps(`(Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Sort-Object StartTime | Select-Object -First 1).Id`).trim(),stat=()=>{try{return JSON.parse(fs.readFileSync(path.join(PROG,'state.json'),'utf8')).ok}catch{return''}};
// Spør om MAYA har startet på nytt i løpet av tiden. Ny kontroll underveis, så den får alle sjanser til det.
const staar=async(n,sek)=>{const q=pid(),v=await kall('v').catch(()=>'borte');for(const t=Date.now();Date.now()-t<sek*1e3;){await kall('check').catch(()=>{});await vent(5e3);if(pid()!==q||!q)break}const w=await kall('v').catch(()=>'borte');ok(n,!!q&&pid()===q&&w===v,[q,pid(),v,w,stat()]);return pid()===q};
const bytter=async(n,v,sek)=>{const t=Date.now(),r=await til(()=>stat()===v,sek*1e3);ok(`${n} (${Math.round((Date.now()-t)/1e3)} s)`,r,[stat(),v]);await kobl();ok('og er på '+v,await kall('v').catch(()=>'')===v,await kall('v').catch(e=>e.message))};
const synlig=()=>p.evaluate(()=>claude.use('desktop').then(d=>d.fs.readFile('synlig:')));
(async()=>{
  const mus=musOgForan(M);await apne('code',ANNET);foran('code');
  if(DEL==='bak'){
    start();ok('MAYA er i gang',await kobl());await vent(4e4);
    await apne('valheim',SPILL);foran('valheim');await vent(2e4);const v=lever(1);
    await staar('spill foran: venter',40);foran('code');await staar('spill bak et annet vindu: venter',40);ok('spillet er minimert',vis('valheim',6)==='True');
    await staar('minimert: venter, også når det er over ti minutter siden det var foran',12.5*60);vis('valheim',4);await staar('bak igjen: venter',40);
    ok('spillet lukkes som vanlig',await lukk('valheim'));await bytter('lukket: MAYA starter på nytt av seg selv',v,90);ok('uten å vise vinduet',await synlig()!=='2',await synlig());
    // Krasj mens spillet er bak, og krasj mens det er foran.
    await vent(4e4);await apne('valheim',SPILL);foran('valheim');await vent(2e4);const w=lever(2);await staar('spill foran igjen: venter',30);drep('valheim');foran('code');await staar('krasjet nå nettopp: venter litt, som etter et vanlig spill',60);await bytter('krasjet: starter på nytt innen et kvarter',w,15*60);
  }
  if(DEL==='start'){ // Spillet er minimert før MAYA starter, og utgaven ligger klar.
    await apne('valheim',SPILL);ok('spillet er minimert',vis('valheim',6)==='True');const v=lever(1);start();ok('MAYA er i gang',await kobl());ok('starter som den gamle',await kall('v')===V0,await kall('v').catch(()=>''));await staar('første tre minutter, spill minimert hele tiden: venter',180);
    drep('valheim');await bytter('krasjet: MAYA starter på nytt',v,90);
  }
  if(DEL==='skjult'){ // Et spill du har skjult i Library, er også et spill.
    await apne('valheim',SPILL);foran('code');start();ok('MAYA er i gang',await kobl());await vent(4e4);const v=lever(1);await staar('skjult spill bak et annet vindu: venter',60);drep('valheim');await bytter('lukket: MAYA starter på nytt',v,90);
  }
  if(DEL==='heng'){
    await apne('valheim',SPILL);foran('code');start();ok('MAYA er i gang',await kobl());await vent(4e4);const v=lever(1);ok('spillet svarer ikke',ps(`(Get-Process -Id ${P.valheim.pid}).Responding`).trim()==='False');await staar('spill som henger: venter',60);drep('valheim');await bytter('avsluttet i Oppgavebehandling: MAYA starter på nytt',v,90);
  }
  if(DEL==='feil'){ // Et program som teller som spill, og alltid står åpent.
    await apne('mittverktoy',VERKT);foran('code');start();ok('MAYA er i gang',await kobl());await vent(4e4);const v=lever(1);await staar('program som teller som spill: venter',60);
    kall('apply').catch(()=>{});await bytter('trykk på Update: oppdateres med en gang, selv om det er åpent',v,60);await vent(4e4);
    const w=lever(2);await staar('neste utgave: venter',30);await b.close().catch(()=>{});b=null;execFileSync('taskkill',['/F','/T','/IM','Alt mulig.exe'],{stdio:'ignore'});await vent(3e3);const f=await til(()=>fs.existsSync(path.join(PROG,'ny.json'))&&JSON.parse(JSON.parse(fs.readFileSync(path.join(PROG,'ny.json'),'utf8')).data).v===w,5e3);ok('utgaven ligger klar',f);start();await bytter('neste gang PC-en eller MAYA starter: den nye',w,60);
  }
  for(const n in P)try{drep(n)}catch{}mus.kill();console.log(`${ant-feil} ok ${feil} feil`);process.exit(feil?1:0)
})().catch(e=>{ok('gikk til ende',false,e.stack);process.exit(1)});
