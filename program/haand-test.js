// Håndkontrollen i måleskriptet: når ble den sist brukt, og når vet MAYA det ikke? C#-delen kjøres slik den ligger i side/maling.js, med liksomsvar fra Windows.
// Bruk: node program/haand-test.js. På Windows med PowerShell, og der måles også det ekte kallet. Ellers med mcs og mono, og uten dem hoppes den over.
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync,spawnSync}=require('child_process'),win=process.platform==='win32';
const s=fs.readFileSync(path.join(__dirname,'..','side','maling.js'),'utf8').replaceAll('\r\n','\n'),i=s.indexOf('const PS='),PS=eval(s.slice(i+9,s.indexOf(".replace(/\\n/g,' ')",i))).replace(/\n/g,' ');
let feil=0,pass=0;const ok=(n,c,x)=>{c?pass++:feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':JSON.stringify(x)?.slice(0,800)??'')};
const Kode=k=>k.replaceAll('#U','[DllImport(~user32.dll~)] static extern').replaceAll('#K','[DllImport(~kernel32.dll~)] static extern').replaceAll('#S','[StructLayout(LayoutKind.Sequential)] struct').replaceAll('~','"');
const mus=/\$mus='([^']+)'/.exec(PS)?.[1]||'';ok('skriptet er ren ASCII',/^[\x20-\x7e]+$/.test(PS));ok('svaret sendes med tiden',/Send @\{k='t';[^}]*;h=\$hk\}/.test(PS));ok('VR gir ikke noe svar',/vrserver/.test(PS));
ok('ingen kroker, og bare Windows selv spørres',!/SetWindowsHookEx|ReadProcessMemory|OpenProcess\(/.test(mus)&&/xinput1_4\.dll/.test(mus));
// De tre kallene til Windows og klokka byttes ut.
let kode=Kode(mus),n=0;const bytt=(a,b)=>{const f=kode;kode=kode.replace(a,()=>b);if(kode!==f)n++};
bytt(/\[DllImport\("user32\.dll"\)\] static extern uint GetRawInputDeviceList\([^;]+;/,'public static string[] Navn=new string[0]; public static int[,] Ut=new int[0,3]; static uint GetRawInputDeviceList(RL[] l, ref uint n, uint s){ if(l==null){ n=(uint)Navn.Length; return 0; } for(int i=0;i<Navn.Length;i++){ l[i].h=(IntPtr)(i+1+Ut[i,3]*100); l[i].t=Ut[i,0]<0?1u:2u; } return (uint)Navn.Length; }');
bytt(/\[DllImport\("user32\.dll", EntryPoint="GetRawInputDeviceInfoW"\)\][^;]+;/,'static uint GetRawInputDeviceInfo(IntPtr h, uint c, byte[] d, ref uint s){ int i=((int)h-1)%100; if(c==0x20000007){ if(d==null){ s=(uint)Navn[i].Length+1; return 0; } byte[] b=System.Text.Encoding.Unicode.GetBytes(Navn[i]); Array.Copy(b, d, b.Length); return s; } BitConverter.GetBytes(Ut[i,2]).CopyTo(d, 8); BitConverter.GetBytes((ushort)Ut[i,0]).CopyTo(d, 20); BitConverter.GetBytes((ushort)Ut[i,1]).CopyTo(d, 22); return 32; }');
bytt(/\[DllImport\("xinput1_4\.dll"\)\][^;]+;/,'public static int[] Nr={-1,-1,-1,-1}; public static int Spurt; static uint XInputGetState(uint i, byte[] s){ Spurt++; if(Nr[i]<0) return 1167; BitConverter.GetBytes(Nr[i]).CopyTo(s, 0); return 0; }');
kode=kode.replaceAll('Environment.TickCount','Kl');n+=kode.includes('hsist=Kl')?1:0;ok('fant de fire stedene som byttes',n===4,n);
const prov=`static int feil;
 static void Ok(string t, bool c, object x){ if(!c) feil++; Console.WriteLine((c?"ok   ":"FEIL ")+t+(c?"":" "+x)); }
 static void Sett(params object[] a){ int n=a.Length/5; Navn=new string[n]; Ut=new int[n,4]; for(int i=0;i<n;i++){ Navn[i]=(string)a[i*5]; for(int j=0;j<4;j++) Ut[i,j]=(int)a[i*5+1+j]; } }
 public static int Prov(){ try{ Console.OutputEncoding=new System.Text.UTF8Encoding(false); }catch{} const int MIN=60000; int h;
  Sett("KB",-1,0,0,0); Ok("ved start vet den ingenting om tiden før", Haand()==0, Haand()); Kl+=30*MIN; Ok("uten kontroller går tiden fra start", Haand()==1800, Haand()); Ok("og XInput spørres aldri", Spurt==0, Spurt);
  Nr[0]=7; Sett("KB",-1,0,0,0, @"\\\\?\\HID#VID_045E&PID_02FF&IG_00#8",1,5,0x45e,0); Ok("en Xbox-kontroller som settes i, er i bruk", Haand()==0, Haand()); Kl+=5*MIN; Ok("ligger den stille, går tiden", Haand()==300, Haand());
  Spurt=0; Haand(); Ok("bare den som er der, spørres", Spurt==1, Spurt); Nr[0]=8; Ok("et trykk nullstiller", Haand()==0, Haand()); Kl+=10*MIN; Ok("ti minutter stille", Haand()==600, Haand());
  Sett("KB",-1,0,0,0, "MUS",-1,0,0,0, @"\\\\?\\HID#VID_045E&PID_02FF&IG_00#8",1,5,0x45e,0); Ok("et nytt tastatur er ikke et trykk på kontrolleren", Haand()==600, Haand());
  Nr[0]=-1; Sett("KB",-1,0,0,0); Kl+=MIN; Ok("slår den seg av, huskes det når den sist ble brukt", Haand()==660, Haand());
  Sett("PS",1,5,0x54c,5); Ok("en kontroller XInput ikke ser, gir ikke noe svar", Haand()==-1, Haand()); Kl+=40*MIN; Ok("heller ikke etter lenge", Haand()==-1, Haand()); Sett("KB",-1,0,0,0); h=Haand(); Ok("og når den er borte, teller tiden fra da", h==0, h);
  Nr[1]=3; Sett("PS",1,5,0x54c,0, "X&IG_01",1,5,0x45e,0); Ok("er en av to ukjent, er svaret ukjent", Haand()==-1, Haand()); Sett("RATT",1,4,0x46d,3); Ok("et ratt er også ukjent", Haand()==-1, Haand()); Sett("VALVE",0xff00,1,0x28de,4); Ok("og en Steam Controller", Haand()==-1, Haand());
  Sett("HODE",12,1,0x46d,1); Kl+=MIN; Ok("et headset er ikke en kontroller", Haand()>=0, Haand());
  Nr[1]=-1; Sett("X&IG_01",1,5,0x45e,2); Ok("en Xbox-kontroller XInput ikke svarer for, er ukjent", Haand()==-1, Haand()); Nr[2]=1; Ok("til den svarer", Haand()==0, Haand());
  Sett("KB",-1,0,0,0); Kl=int.MaxValue-MIN; Nr[2]=-1; Sett("X&ig_01",1,5,0x45e,1); Nr[0]=1; Haand(); unchecked{ Kl+=21*MIN; } Ok("klokka til Windows går rundt uten feil", Haand()==1260, Haand()); return feil; }`;
const T=fs.mkdtempSync(path.join(os.tmpdir(),'haand-')),cs=path.join(T,'H.cs');fs.writeFileSync(cs,'\ufeffusing System;\nusing System.Runtime.InteropServices;\npublic class H { public static int Kl=1000; '+kode+'\n'+prov+'\n public static int Main(){ return Prov(); } }');
const kjor=(...a)=>{const r=spawnSync(...a,{encoding:'utf8'}),L=(r.stdout||'').split(/\r?\n/).filter(l=>/^(ok  |FEIL) /.test(l));console.log((r.stdout||'').trim());if(r.status||!L.length)console.log(r.stderr);return[L.filter(l=>l.startsWith('ok')).length,L.length?L.filter(l=>l.startsWith('FEIL')).length:1]};
let r;
if(win){const P=k=>['powershell.exe',['-NoProfile','-NonInteractive','-Command',k]];
  const e=path.join(T,'H.exe');r=kjor(...P(`Add-Type -OutputAssembly '${e}' -OutputType ConsoleApplication -TypeDefinition ([IO.File]::ReadAllText('${cs}')); & '${e}'`));
  // Det ekte kallet: et gyldig svar, og så raskt at det ikke merkes hvert femte sekund.
  fs.writeFileSync(path.join(T,'ekte.ps1'),`\ufeffAdd-Type -Namespace AltMulig -Name Mus -MemberDefinition @'\n${Kode(mus)}\n'@\n$a=[AltMulig.Mus]::Haand(); $t=[Diagnostics.Stopwatch]::StartNew(); for($i=0;$i -lt 1000;$i++){ $b=[AltMulig.Mus]::Haand() }; "$a $b "+[int]$t.ElapsedMilliseconds`);
  const u=execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',path.join(T,'ekte.ps1')],{encoding:'utf8'}).trim(),[a,b,ms]=u.split(' ').map(Number);console.log('ekte:',u);ok('det ekte kallet svarer',a>=-1&&b>=-1,u);ok('under 2 ms hver gang',ms<2000,u)}
else{const har=x=>!spawnSync(x,['--version']).error;if(!har('mcs')||!har('mono')){fs.rmSync(T,{recursive:true,force:true});if(feil){console.log(pass+' ok '+feil+' feil');process.exit(1)}console.log('HOPPET OVER: C#-delen trenger Windows, eller mcs og mono');process.exit(77)}
  execFileSync('mcs',['-langversion:5','-nowarn:0414,0649,0169','-out:'+path.join(T,'H.exe'),cs],{stdio:'inherit'});r=kjor('mono',[path.join(T,'H.exe')])}
pass+=r[0];feil+=r[1];fs.rmSync(T,{recursive:true,force:true});console.log(pass+' ok '+feil+' feil');process.exit(feil?1:0);
