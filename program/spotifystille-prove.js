// Prøver mot ekte Spotify på en PC at vinduet ikke popper opp når en sang startes. Kjøres for hånd: node spotifystille-prove.js, med lister bak for hele spillelister, knapper for neste, forrige og gjenta, plass for hvor sangen begynner, limt for rader med bare en lenke og raske trykk, eller dekket for et vindu som dekker hele Spotify.
// Et lite, blått vindu står i for MAYA. Bare vinduet til Spotify blir spurt om hvordan det står, ingenting av skjermen leses. Volum, vindu og pause settes tilbake.
const{spawn,execFileSync}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os'),vent=ms=>new Promise(r=>setTimeout(r,ms)),logg=(...x)=>console.log(new Date().toISOString().slice(11,23),...x);
const src=fs.readFileSync(path.join(__dirname,'src','core.js'),'utf8').replace(/\r/g,''),kode=/const musikkKode=`([\s\S]*?)`;/.exec(src)[1],vindu=/const vinduKode=String.raw`([\s\S]*?)`;/.exec(src)[1],D=fs.mkdtempSync(path.join(os.tmpdir(),'sps-'));
const CS=String.raw`using System;using System.Diagnostics;using System.Drawing;using System.Threading;using System.Windows.Forms;using System.Runtime.InteropServices;
class F:Form{
[DllImport("user32.dll")] static extern bool SetProcessDPIAware();[DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h,int n);[DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);[DllImport("user32.dll")] static extern bool IsZoomed(IntPtr h);[DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);[DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();[DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);[DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);[DllImport("user32.dll")] static extern bool AttachThreadInput(uint a,uint b,bool c);[DllImport("kernel32.dll")] static extern uint GetCurrentThreadId();[DllImport("user32.dll")] static extern int GetWindowLong(IntPtr h,int i);[DllImport("user32.dll")] static extern bool GetLayeredWindowAttributes(IntPtr h,out uint k,out byte a,out uint f);[DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr h,uint c);
[DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h,IntPtr e,int x,int y,int b,int d,uint f);[DllImport("user32.dll")] static extern bool IsWindow(IntPtr h);static IntPtr lagForan;
static IntPtr Sp(){ foreach(Process p in Process.GetProcessesByName("Spotify")) using(p){ if(p.MainWindowHandle!=IntPtr.Zero) return p.MainWindowHandle; } return IntPtr.Zero; }
void Frem(){ uint q,s=GetWindowThreadProcessId(GetForegroundWindow(),out q),m=GetCurrentThreadId(); AttachThreadInput(m,s,true); SetForegroundWindow(Handle); BringToFront(); Activate(); AttachThreadInput(m,s,false); }
static string Stand(IntPtr v,IntPtr maya){ if(v==IntPtr.Zero) return "uten vindu"; uint k,f;byte a=255; int e=GetWindowLong(v,-20); if((e&0x80000)!=0) GetLayeredWindowAttributes(v,out k,out a,out f); bool over=false; IntPtr h=v; for(int i=0;i<400&&(h=GetWindow(h,2))!=IntPtr.Zero;i++) if(h==maya){ over=true; break; }
 return (!IsWindowVisible(v)?"skjult":IsIconic(v)?"nede":IsZoomed(v)?"stor":"aapen")+(a==0?" gjennomsiktig":"")+(over&&!IsIconic(v)?" OVER":"")+(GetForegroundWindow()==v?" fokus":""); }
[STAThread] static void Main(){ SetProcessDPIAware(); F f=new F(); f.Text="MAYA test"; f.BackColor=Color.SteelBlue; f.StartPosition=FormStartPosition.CenterScreen; f.Size=new Size(420,260); Label l=new Label(); l.Dock=DockStyle.Fill; l.TextAlign=ContentAlignment.MiddleCenter; l.ForeColor=Color.White; l.Font=new Font("Segoe UI",12); l.Text="MAYA is testing Spotify.\nThis closes by itself in a minute or two."; f.Controls.Add(l);
 f.Shown+=(o,e)=>{ f.Frem(); IntPtr maya=f.Handle; Thread t=new Thread(()=>{ string x; while((x=Console.ReadLine())!=null){ string k=x; f.Invoke((Action)(()=>{ IntPtr v=Sp(); if(k=="frem") f.Frem(); else if(k=="ned") ShowWindow(v,7); else if(k=="opp"){ ShowWindow(v,9); Thread.Sleep(400); f.Frem(); } else if(k=="stor") f.WindowState=FormWindowState.Maximized; else if(k=="liten") f.WindowState=FormWindowState.Normal; else if(k=="husk"){ lagForan=v; do{ lagForan=GetWindow(lagForan,3); }while(lagForan!=IntPtr.Zero&&(!IsWindowVisible(lagForan)||IsIconic(lagForan)||lagForan==maya||(GetWindowLong(lagForan,-20)&8)!=0)); } else if(k=="tilbake"){ if(lagForan!=IntPtr.Zero&&IsWindow(lagForan)&&v!=IntPtr.Zero){ SetWindowPos(v,lagForan,0,0,0,0,0x13); } } else if(k.StartsWith("spotify:")) Process.Start(k); Console.WriteLine("svar "+Stand(v,maya)+(GetForegroundWindow()==maya?" | testvinduet har fokus":" | testvinduet har IKKE fokus")+((GetWindowLong(maya,-20)&8)!=0?" og ligger fast":"")); })); } f.Invoke((Action)f.Close); }); t.IsBackground=true; t.Start();
  Thread u=new Thread(()=>{ string s=""; IntPtr v=Sp(); int i=0; while(true){ if(v==IntPtr.Zero&&i++%30==0) v=Sp(); string n=Stand(v,maya); if(n!=s){ s=n; Console.WriteLine("se "+DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()+" "+n); } Thread.Sleep(2); } }); u.IsBackground=true; u.Start(); }; Application.Run(f); } }`;
fs.writeFileSync(path.join(D,'p.cs'),CS);execFileSync('C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe',['/nologo','/target:exe','/out:'+path.join(D,'MayaTest.exe'),'/r:System.Windows.Forms.dll','/r:System.Drawing.dll',path.join(D,'p.cs')],{stdio:'inherit'});
(async()=>{
  const w=spawn(path.join(D,'MayaTest.exe'),[],{windowsHide:false}),SE=[],SVAR=[];let b1='';w.stdout.setEncoding('utf8');w.stdout.on('data',d=>{b1+=d;for(let i;(i=b1.indexOf('\n'))>=0;b1=b1.slice(i+1)){const l=b1.slice(0,i).trim();if(l.startsWith('se ')){const[,t,...r]=l.split(' ');SE.push([+t,r.join(' ')])}else SVAR.push(l.slice(5))}});const si=async k=>{const n=SVAR.length;w.stdin.write(k+'\n');for(let i=0;i<150&&SVAR.length===n;i++)await vent(20);return SVAR.at(-1)};
  await vent(1500);let P,siste={s:'venter'},KLAR=[];const hjelper=(pid=w.pid)=>{const q=P=spawn('powershell.exe',['-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from(kode,'utf16le').toString('base64')],{windowsHide:true,stdio:['pipe','pipe','ignore'],env:{...process.env,MAYA_VINDU:vindu,MAYA_PID:String(pid),MAYA_MUSIKK:'(?i)spotify',MAYA_LYDNAVN:'Spotify'}});siste={s:'venter'};let buf='';q.stdout.setEncoding('utf8');q.stdout.on('data',d=>{buf+=d;for(let i;(i=buf.indexOf('\n'))>=0;buf=buf.slice(i+1))try{const o=JSON.parse(buf.slice(0,i));if(o.klar){for(const f of KLAR.splice(0))f();continue}if(o.fokus){logg('hjelperen ber MAYA ta tastaturet selv');continue}delete o.b;if(q===P)siste={...o,at:Date.now()}}catch{}})};hjelper();
  const inn=k=>P.stdin.write(k+'\n'),K=(a,i)=>['lanadelrey|'+a,{i,d:Date.now()}];fs.writeFileSync(path.join(D,'lenker.json'),JSON.stringify(Object.fromEntries([K('cola',['4XjYVIweUldL23o4wsgQ3c','0TpGiaK7OgmNIWmZ66Ykqq']),K('getfree',['1AuIetjrb3KjWrAC56Tzxo','761QvVHTibYjEi2r6A4g4Q'])])));
  const S=require('./src/sangko.js')({fs,path,ARTDIR:D,ADRESSE:'',tekst:(x,n=120)=>String(x??'').slice(0,n),spiller:()=>false,mus:()=>siste,nettJson:async()=>{throw Error('NETT')},trykk:inn,klar:()=>new Promise(r=>{KLAR.push(r);setTimeout(r,4e3)}),apne:u=>si(u)}),st=()=>JSON.parse(S.LES['sangko:']());
  const kjor=async(n,sang)=>{await si('frem');await vent(300);const t=Date.now();SE.push([t,'(start)']);S.SKRIV['sangko:'](JSON.stringify({L:[[sang,'Lana Del Rey','']],i:0,id:'p'}));while(!['spiller','trykk','ukjent','nett','byttet'].includes(st().s)&&Date.now()-t<45e3)await vent(30);const ms=Date.now()-t,s=st().s;await vent(2500);const F=SE.filter(x=>x[0]>=t).map(x=>(x[0]-t)+' '+x[1]),L=SE.filter(x=>x[0]>=t);let over=0;L.forEach((x,i)=>{if(/OVER/.test(x[1])&&!/gjennomsiktig/.test(x[1]))over+=(L[i+1]?.[0]??Date.now())-x[0]});
    const naa=await si('?');logg(s==='spiller'&&siste.t===sang&&over===0&&!/ fokus \|/.test(naa)?'OK  ':'FEIL',n,s,ms+' ms','| over testvinduet og synlig:',over+' ms','| nå:',naa,'|',siste.s,siste.t||'');logg('     forløp:',F.join(' / '))};
  // Hele lister. gjor setter i gang, og ferdig sier når det som prøves, har skjedd.
  const PLATA=[['Cola','Lana Del Rey',''],['Get Free','Lana Del Rey','']],liste=()=>S.SKRIV['sangko:'](JSON.stringify({L:PLATA,i:0,id:'p'})),ute=()=>['trykk','ukjent','nett','byttet','ferdig'].includes(st().s);
  const maal=async(n,gjor,ferdig,ned=true)=>{S.SKRIV['sangko:']('');await vent(400);await si(ned?'ned':'opp');await vent(600);await si('frem');await vent(300);const t=Date.now();SE.push([t,'(start) '+await si('?')]);await gjor();while(!ferdig()&&Date.now()-t<3e4)await vent(30);const ms=Date.now()-t,kom=ferdig();await vent(4000);const L=SE.filter(x=>x[0]>=t);let over=0,synlig=0;L.forEach((x,i)=>{const d=(L[i+1]?.[0]??Date.now())-x[0];if(/gjennomsiktig|start/.test(x[1]))return;if(/OVER/.test(x[1]))over+=d;if(/aapen|stor/.test(x[1]))synlig+=d});const naa=await si('?');
    logg(kom&&over===0&&(!ned||synlig===0)&&!/ fokus \|/.test(naa)?'OK  ':'FEIL',n,st().s,ms+' ms','| over testvinduet og synlig:',over+' ms','| åpent og synlig:',synlig+' ms','| nå:',naa,'|',siste.s,siste.t||'');logg('     forløp:',L.map(x=>(x[0]-t)+' '+x[1]).join(' / '))};
  const lister=async()=>{
    const paa=()=>st().s==='spiller'||ute(),nr2=()=>siste.s==='spiller'&&siste.t==='Get Free'&&st().i===1&&st().s==='spiller'||ute(),mot=async()=>{const d=siste.d||200;inn('seek '+Math.max(0,Math.round(d-5)))};
    await maal('hjelperen starter samtidig',async()=>{P.stdin.end();hjelper();liste()},paa);inn('volum 8');
    for(const i of[1,2,3])await maal('listen startes mens den første sangen spiller '+i,async()=>{liste()},paa);
    const igang=async()=>{liste();while(!paa())await vent(50);await vent(2500)};
    for(const i of[1,2]){S.SKRIV['sangko:']('');await igang();const før=S.SKRIV['sangko:'];S.SKRIV['sangko:']=()=>{};await maal('neste sang i listen '+i,mot,nr2);S.SKRIV['sangko:']=før}
    await maal('åpent bak: listen startes',async()=>{liste()},paa,false);{const før=S.SKRIV['sangko:'];S.SKRIV['sangko:']=()=>{};await vent(500);await maal('åpent bak: neste sang',mot,nr2,false);S.SKRIV['sangko:']=før}
    // En liste som ligger i Spotify. Her brukes en av Spotify sine egne, åpne lister.
    const lenke=async()=>{const f=siste.t;await S.SKRIV['spotifyliste:']('37i9dQZF1DXcBWIGoYBM5M\n'+JSON.stringify({L:PLATA,i:0,id:'p'}));lenke.f=f};
    await maal('liste i Spotify, mens noe spiller',lenke,()=>siste.s==='spiller'&&siste.t!==lenke.f);await vent(9000);logg('     etter 13 s:',await si('?'),'|',siste.s,siste.t||'',st().s);
    inn('pause');await vent(1200);await maal('liste i Spotify, på pause',lenke,()=>siste.s==='spiller');await vent(9000);logg('     etter 13 s:',await si('?'),'|',siste.s,siste.t||'',st().s);S.SKRIV['sangko:']('');
  };
  // Neste, forrige, gjenta og slutten av en liste, slik knappene i musikklinjen gjør det.
  const knapper=async()=>{
    const start=o=>S.SKRIV['sangko:'](JSON.stringify({L:PLATA,i:0,id:'p',...o})),vil=(i,t)=>()=>siste.s==='spiller'&&siste.t===t&&st().i===i&&st().s==='spiller'||ute(),mot=async()=>{inn('seek '+Math.max(0,Math.round((siste.d||200)-5)))},hold=async(...a)=>{const f=S.SKRIV['sangko:'];S.SKRIV['sangko:']=()=>{};await maal(...a);S.SKRIV['sangko:']=f};
    await maal('listen startes',async()=>{start({re:'List'});inn('volum 8')},vil(0,'Cola'));
    for(const ned of[true,false]){const x=ned?'':'åpent bak: ';
      await hold(x+'neste',async()=>{S.SKRIV['sangkostyr:']('neste')},vil(1,'Get Free'),ned);await hold(x+'forrige, to trykk',async()=>{S.SKRIV['sangkostyr:']('forrige');await vent(1200);S.SKRIV['sangkostyr:']('forrige')},vil(0,'Cola'),ned)}
    S.SKRIV['sangkostyr:']('re Track');let p0=0;await hold('gjenta denne',async()=>{await mot();await vent(2500);p0=siste.p||0},()=>siste.t==='Cola'&&siste.s==='spiller'&&(siste.p||0)<p0-60||ute());logg('     står på',siste.p,'av',siste.d,st().s,st().i);
    S.SKRIV['sangkostyr:']('re List');await hold('etter gjenta: neste av seg selv',mot,vil(1,'Get Free'));await hold('listen begynner på nytt',mot,vil(0,'Cola'));S.SKRIV['sangko:']('');
  };
  // Spotify er åpent, men helt dekket av et vindu i bruk. Først som om vinduet er et annet program enn MAYA, så som MAYA. Da skal det aldri synes foran.
  const dekket=async()=>{
    for(const annet of[true,false]){const x=annet?'dekket av et annet program: ':'dekket av MAYA: ';P.stdin.end();hjelper(annet?0:w.pid);await vent(4000);await si('opp');await si('stor');await si('frem');await vent(600);inn('volum 8');
      const vil=(i,t)=>()=>siste.s==='spiller'&&siste.t===t&&st().i===i&&st().s==='spiller'||ute(),hold=async(...a)=>{const f=S.SKRIV['sangko:'];S.SKRIV['sangko:']=()=>{};await maal(...a);S.SKRIV['sangko:']=f};
      await maal(x+'listen startes',async()=>{liste()},vil(0,'Cola'),false);
      await hold(x+'neste av seg selv',async()=>{inn('seek '+Math.max(0,Math.round((siste.d||200)-5)))},vil(1,'Get Free'),false);
      await hold(x+'forrige, to trykk',async()=>{S.SKRIV['sangkostyr:']('forrige');await vent(1200);S.SKRIV['sangkostyr:']('forrige')},vil(0,'Cola'),false);
      await hold(x+'neste',async()=>{S.SKRIV['sangkostyr:']('neste')},vil(1,'Get Free'),false)}
    S.SKRIV['sangko:']('');await si('liten');
  };
  // Hvor en sang begynner. A spilles til midten, så B, så A igjen: begge skal begynne på 0, uten å spoles uten grunn. Samme sang på pause skal fortsette.
  const plass=async()=>{
    const en=(n)=>S.SKRIV['sangko:'](JSON.stringify({L:[[n,'Lana Del Rey','']],i:0,id:'p'})),naa=()=>(siste.p||0)+(siste.s==='spiller'?(Date.now()-siste.at)/1e3:0);let SEEK=[];const skriv=P.stdin.write.bind(P.stdin);P.stdin.write=(k,...a)=>{if(/^seek/.test(k))SEEK.push(k.trim());return skriv(k,...a)};
    const trykk=async(n,s,vil)=>{SEEK=[];let først=null;const t=Date.now();await maal(n,async()=>{en(s)},()=>{const ok=siste.t===s&&siste.s==='spiller'&&st().s==='spiller'||ute();if(ok&&først===null)først=[naa().toFixed(1),Date.now()-t];return ok});const p=naa();logg(vil(p)?'OK  ':'FEIL','     plass ved start',først?.[0],'| nå',p.toFixed(1),'| spolinger:',SEEK.join(', ')||'ingen')};
    await trykk('A','Cola',p=>p<9);inn('volum 8');inn('seek 100');await vent(5000);logg('     A er midt i, på',naa().toFixed(1));
    await trykk('B rett etter A','Get Free',p=>p<9);await vent(1500);
    await trykk('A igjen','Cola',p=>p<9);await trykk('B igjen','Get Free',p=>p<9);
    inn('seek 90');await vent(2500);inn('pause');await vent(6000);logg('     på pause, på',naa().toFixed(1));await trykk('B fra pause','Get Free',p=>p>85&&p<110);S.SKRIV['sangko:']('');
  };
  // Fire raske trykk etter hverandre: den siste skal starte.
  const raskt=async()=>{const alle=[['Cola','4XjYVIweUldL23o4wsgQ3c'],['Get Free','1AuIetjrb3KjWrAC56Tzxo']];
    for(const[n,ny,R,vil]of[['rett etter start',true,[0,1,0,1],'Get Free'],['mens en sang spiller',false,[1,0,1,0],'Cola']]){await maal('fire raske trykk '+n,async()=>{if(ny){P.stdin.end();hjelper()}for(const i of R){S.SKRIV['sangko:'](JSON.stringify({L:[[alle[i][0],'Lana Del Rey','',0,alle[i][1]]],i:0,id:'p'}));await vent(250)}},()=>st().s==='spiller'&&siste.t===vil||ute());logg(siste.t===vil?'OK  ':'FEIL','     spiller',siste.t)}
    S.SKRIV['sangko:']('')};
  // Rader limt inn fra Spotify har bare en lenke. Riktig sang skal starte, og raden skal få navnet fra Windows, også når noe annet spiller fra før.
  const limt=async()=>{
    for(const[n,id,vil]of[['limt rad 1','1AuIetjrb3KjWrAC56Tzxo','Get Free'],['limt rad 2, mens den første spiller','4XjYVIweUldL23o4wsgQ3c','Cola']]){
      const N=()=>JSON.parse(S.LES['sangnavn:'](JSON.stringify([id]))).N[id];await maal(n,async()=>{S.SKRIV['sangko:'](JSON.stringify({L:[['','','',0,id]],i:0,id:'p'}))},()=>st().s==='spiller'||ute());
      for(let i=0;i<100&&!N();i++)await vent(100);logg(siste.t===vil&&N()?.[0]===vil?'OK  ':'FEIL','     spiller',siste.t,'| raden fikk navnet',JSON.stringify(N()||null))}
    S.SKRIV['sangko:']('');
  };
  while(siste.s==='venter')await vent(100);await vent(3000);await si('husk');const v0=siste.v??null,spilte=siste.s,for_=await si('?');logg('start',spilte,siste.t||'','volum',v0,'|',for_);if(v0!==null)inn('volum 8');
  try{if(/uten vindu/.test(for_)&&siste.s==='ingen')logg('Spotify er lukket, så ingenting prøves');else if(process.argv[2]==='lister')await lister();else if(process.argv[2]==='knapper')await knapper();else if(process.argv[2]==='plass')await plass();else if(process.argv[2]==='limt'){await limt();await raskt()}else if(process.argv[2]==='dekket')await dekket();else{
    await si('ned');await vent(700);await kjor('minimert 1','Cola');inn('volum 8');await kjor('minimert 2','Get Free');await kjor('minimert 3','Cola');
    inn('pause');await vent(1500);await kjor('minimert, på pause','Get Free');
    await si('opp');await vent(700);logg('åpnet',await si('?'));await kjor('åpent bak 1','Cola');await kjor('åpent bak 2','Get Free')}
  }catch(e){logg('stoppet',e.stack)}
  inn('volum '+(v0??20));if(spilte!=='spiller')inn('pause');await si(/^(nede|skjult|uten)/.test(for_)?'ned':'opp');await vent(1200);logg('slutt',siste.s,siste.t||'','volum',siste.v,'|',await si('?'));await si('tilbake');P.stdin.end();w.stdin.end();await vent(1500);P.kill();w.kill();process.exit(0);
})().catch(e=>{console.log(e.stack);process.exit(1)});
setTimeout(()=>{console.log('for lenge');process.exit(1)},42e4);
