// Ser målingen det riktige programmet foran når en launcher starter spillet, spillet åpner et nytt vindu, det minimeres, et annet spill er åpent, og PC-en låses? Kjøres på ekte Windows med det ekte måleskriptet og tomme vinduer.
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync,spawn}=require('child_process'),{maal}=require('./kommandolinje.js'),{ps,KLIKK}=require('./winhjelp.js');
const s=fs.readFileSync(path.join(__dirname,'..','side','maling.js'),'utf8').replaceAll('\r\n','\n'),i=s.indexOf('const PS='),PS=eval(s.slice(i+9,s.indexOf(';\nfunction take',i)));
const T=fs.mkdtempSync(path.join(os.tmpdir(),'tell-')),vent=ms=>new Promise(r=>setTimeout(r,ms));let ok=0,feil=0;const prov=(n,c,x)=>{c?ok++:feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':JSON.stringify(x)?.slice(0,1500))};
const mappe=n=>{const d=path.join(T,'steamapps','common',n);fs.mkdirSync(d,{recursive:true});return d};
// Vinduet gjør det som står i filen med samme navn: «ny» åpner et vindu til, «ned» minimerer, «opp» henter det fram.
const kode=start=>`using System; using System.IO; using System.Windows.Forms; public class P { [STAThread] public static void Main(){ string sti=Application.ExecutablePath, f=sti+".txt"; Form v=new Form(); v.Text=Path.GetFileName(sti); v.TopMost=true; v.Shown+=delegate{ v.Activate(); }; Timer t=new Timer(); t.Interval=300; t.Tick+=delegate{ string k=""; try{ k=File.ReadAllText(f); File.Delete(f); }catch{} if(k=="ny"){ Form n=new Form(); n.Text="Nytt vindu"; n.TopMost=true; n.Show(); n.Activate(); } if(k=="ned"){ foreach(Form x in Application.OpenForms) x.WindowState=FormWindowState.Minimized; } if(k=="opp"){ foreach(Form x in Application.OpenForms) x.WindowState=FormWindowState.Normal; v.Activate(); } ${start?`if(k=="start"){ System.Diagnostics.Process.Start(Path.Combine(Path.GetDirectoryName(sti),"alfa.exe")); Application.Exit(); }`:''} }; t.Start(); Application.Run(v); } }`;
const lag=(d,n,start)=>{const f=path.join(d,n+'.exe'),k=path.join(T,n+'.cs');fs.writeFileSync(k,kode(start));ps(`Add-Type -OutputAssembly '${f}' -OutputType WindowsApplication -ReferencedAssemblies System.Windows.Forms -TypeDefinition ([IO.File]::ReadAllText('${k}'))`);return f};
const klikk=n=>{try{ps(`${KLIKK} $h=(Get-Process ${n} | Select-Object -First 1).MainWindowHandle; if($h -ne 0){ [K.V]::Fram($h) }`)}catch(e){console.log('klikk',String(e).slice(0,200))}};
(async()=>{
  const A=mappe('Alfa'),B=mappe('Beta'),L0=lag(A,'AlfaLauncher',true),A0=lag(A,'alfa'),B0=lag(B,'beta'),p=maal(PS,{env:{...process.env,ALTMULIG_MUS:path.join(T,'mus.txt')}}),L=[];let b='';
  p.stdout.on('data',d=>{b+=d;const R=b.split(/\r?\n/);b=R.pop();for(const l of R)if(l.trim())try{L.push(JSON.parse(Buffer.from(l,'base64').toString('utf8')))}catch{}});p.stderr.on('data',d=>console.log('skriptet:',String(d).slice(0,300)));
  const t=()=>L.filter(m=>m.k==='t'),f=()=>L.findLast(m=>m.k==='f')?.w||[],til=async(g,ms=60e3)=>{for(let i=0;i<ms;i+=500){if(g())return true;await vent(500)}return false},siste=()=>t().at(-1);
  // De neste målingene etter at noe er gjort: den første kan være fra før, så den andre teller.
  const neste=async()=>{const n=t().length;await til(()=>t().length>=n+2);return siste()},gjor=(x,k)=>fs.writeFileSync(x+'.txt',k);
  await til(()=>t().length>1,18e4);spawn(L0,{detached:true,stdio:'ignore'}).unref();await vent(3000);klikk('AlfaLauncher');let m=await neste();prov('launcheren er foran',m?.n==='AlfaLauncher'&&m.p.toLowerCase()===L0.toLowerCase(),m);
  gjor(L0,'start');await vent(4000);klikk('alfa');m=await neste();prov('spillet launcheren startet, er foran',m?.n==='alfa'&&/\\Alfa\\alfa\.exe$/.test(m.p),m);
  gjor(A0,'ny');await vent(1500);m=await neste();prov('et nytt vindu i spillet er fortsatt spillet',m?.n==='alfa',m);
  spawn(B0,{detached:true,stdio:'ignore'}).unref();await vent(3000);klikk('beta');m=await neste();prov('bare det andre spillet er foran',m?.n==='beta',m);const w0=L.length;await til(()=>L.slice(w0).filter(x=>x.k==='f').length>1);prov('begge er åpne',['alfa','beta'].every(n=>f().includes(n)),f());
  gjor(B0,'ned');gjor(A0,'ned');await vent(1500);m=await neste();prov('minimerte spill er ikke foran',!['alfa','beta'].includes(m?.n),m);const w1=L.length;await til(()=>L.slice(w1).filter(x=>x.k==='f').length>1);prov('minimerte spill er fortsatt åpne',['alfa','beta'].every(n=>f().includes(n)),f());
  gjor(A0,'opp');await vent(1500);klikk('alfa');m=await neste();prov('hentet fram igjen',m?.n==='alfa',m);
  const bs=t().map(x=>+x.b);prov('tiden PC-en var våken, går bare framover',bs.every((x,i)=>!i||x>bs[i-1]),bs.slice(-10));
  // GitHub har ikke alltid en skjerm som kan låses. Da sies det fra, og ingenting er prøvd.
  const laast=ps(`Add-Type -Namespace L -Name W -MemberDefinition '[DllImport("user32.dll",SetLastError=true)] public static extern bool LockWorkStation();'; [L.W]::LockWorkStation()`).trim();await vent(6000);m=await neste();const n1=await neste();
  const ui=ps(`@(Get-Process LogonUI,LockApp -ErrorAction SilentlyContinue | ForEach-Object { $_.ProcessName }) -join ' '`).trim();console.log('låst:',laast,'| prosesser:',ui||'ingen','| foran:',JSON.stringify([m?.n,n1?.n]));
  if(/LogonUI|LockApp/i.test(ui))prov('spillet er ikke foran mens PC-en er låst',n1?.n!=='alfa'&&m?.n!=='alfa',[m,n1]);else console.log('IKKE PRØVD: PC-en lot seg ikke låse her');
  p.kill();for(const n of['alfa','beta','AlfaLauncher'])try{execFileSync('taskkill',['/f','/im',n+'.exe'],{stdio:'ignore'})}catch{}
  console.log(ok,'ok',feil,'feil');process.exit(feil?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
