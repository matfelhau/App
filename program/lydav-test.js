// Leser måleskriptet riktig at lyden er av? Kjøres på Windows, uten ord bare at koden bygger og svarer 0.
// «spotify»: Spotify må spille på denne PC-en. Bare volumet til Spotify i lydmikseren endres, i et par sekunder, og settes tilbake. Hovedlyden og andre programmer røres ikke, bare leses.
// «lyd»: bare på en maskin i skyen med lydkort (CI må være satt), for den endrer også hovedlyden. Et lite program som heter Spotify spiller en tone.
const fs=require('fs'),path=require('path'),os=require('os'),{spawnSync}=require('child_process');
const HVA=process.argv[2]||'';if(HVA==='lyd'&&!process.env.CI){console.log('«lyd» endrer hovedlyden og kjøres bare i skyen. Bruk «spotify».');process.exit(1)}
const c=fs.readFileSync(path.join(__dirname,'src','core.js'),'utf8'),a=c.indexOf('const stilleKode=String.raw`')+28,kode=c.slice(a,c.indexOf('`;',a)),T=fs.mkdtempSync(path.join(os.tmpdir(),'stille-'));
const M=fs.readFileSync(path.join(__dirname,'..','side','maling.js'),'utf8').replaceAll('\r\n','\n'),linje=M.split('\n').find(l=>l.includes('MAYA_STILLE')).trim();
// Bare i prøven: samme grensesnitt, men med det som skrur av og på.
const skru=kode.replace('namespace MayaStille','namespace Skru').replaceAll('[PreserveSig]int a();[PreserveSig]int GetMasterVolume(out float v);[PreserveSig]int b();','[PreserveSig]int SetV(float v,ref Guid g);[PreserveSig]int GetMasterVolume(out float v);[PreserveSig]int SetM(int m,ref Guid g);')
  .replace('[PreserveSig]int d();[PreserveSig]int e();[PreserveSig]int f();[PreserveSig]int GetMasterVolumeLevelScalar(out float v);','[PreserveSig]int d();[PreserveSig]int SetV(float v,ref Guid g);[PreserveSig]int f();[PreserveSig]int GetMasterVolumeLevelScalar(out float v);').replace('[PreserveSig]int k();[PreserveSig]int GetMute','[PreserveSig]int SetM(int m,ref Guid g);[PreserveSig]int GetMute')
  .replace('static bool Av(','public static int Hva=0;public static float V0=-1;public static int D0=0;public static float V=1;public static int D=0;static Guid G=Guid.Empty;static bool Av(').replace('IUtgang u=(IUtgang)o;','IUtgang u=(IUtgang)o; if(Hva==2){ u.SetV(V,ref G); u.SetM(D,ref G); }').replace('IVolum w=(IVolum)x;','IVolum w=(IVolum)x; if(Hva==3&&V0<0){ w.GetMasterVolume(out V0); w.GetMute(out D0); } if(Hva==1){ w.SetV(V,ref G); w.SetM(D,ref G); } if(Hva==2) Utgang(d);');
const ps=`$ErrorActionPreference='Stop'; $env:MAYA_STILLE=[IO.File]::ReadAllText('${T}\\kode.cs'); $feil=0; $app='';
function Prov($n,$vil){ Start-Sleep -Milliseconds 400; $dm=-1; ${linje.replace('catch{}','catch{ $_ | Out-String | Write-Host }')} ; if($dm -eq $vil){ Write-Host "ok   $n" }else{ Write-Host "FEIL $n ($dm)"; $script:feil++ } }
function Skru($h,$v,$d){ [Skru.Lyd]::Hva=$h; [Skru.Lyd]::V=$v; [Skru.Lyd]::D=$d; [void][Skru.Lyd]::Les(''); [Skru.Lyd]::Hva=0 }
Prov 'uten Spotify teller alt som foer' 0;
$t=[Diagnostics.Stopwatch]::StartNew(); 1..100 | ForEach-Object { [void][MayaStille.Lyd]::Les('') }; Write-Host ('ms per lesing: '+($t.ElapsedMilliseconds/100));
if('${HVA}' -ne ''){ Add-Type -TypeDefinition ([IO.File]::ReadAllText('${T}\\skru.cs')) };
if('${HVA}' -eq 'spotify'){ [Skru.Lyd]::Hva=3; [void][Skru.Lyd]::Les(''); [Skru.Lyd]::Hva=0; $v0=[Skru.Lyd]::V0; $d0=[Skru.Lyd]::D0;
 if($v0 -lt 0){ Write-Host 'FEIL Spotify spiller ikke lyd her paa PC-en, ingenting er endret'; exit 1 };
 try{ Skru 1 0.3 1; Prov 'dempet i mikseren' 1; Skru 1 0 0; Prov 'null i mikseren' 1; Skru 1 0.01 0; Prov 'en prosent teller (feiler hvis hele PC-en er dempet)' 0; $app='TIDAL'; Prov 'en annen app' 0; $app='' }finally{ Skru 1 $v0 $d0 };
 [Skru.Lyd]::V0=-1; [Skru.Lyd]::Hva=3; [void][Skru.Lyd]::Les(''); if([Math]::Abs([Skru.Lyd]::V0-$v0) -lt 0.005 -and [Skru.Lyd]::D0 -eq $d0){ Write-Host ('ok   satt tilbake til '+$v0+', dempet '+$d0) }else{ Write-Host 'FEIL ikke satt tilbake'; $feil++ } };
if('${HVA}' -eq 'lyd'){
 $k='public class P { public static void Main(string[] a){ new System.Media.SoundPlayer(a[0]).PlayLooping(); System.Threading.Thread.Sleep(120000); } }';
 Add-Type -OutputAssembly '${T}\\Spotify.exe' -OutputType ConsoleApplication -TypeDefinition $k; $p=Start-Process '${T}\\Spotify.exe' -ArgumentList '${T}\\tone.wav' -PassThru -WindowStyle Hidden; Start-Sleep 3;
 Skru 1 0.6 0; Skru 2 0.6 0; Prov 'lyden paa' 0; Skru 1 0.6 1; Prov 'dempet i mikseren' 1; Skru 1 0 0; Prov 'null i mikseren' 1; Skru 1 0.01 0; Prov 'en prosent teller' 0;
 Skru 2 0.6 1; Prov 'hele PC-en dempet' 1; Skru 2 0 0; Prov 'hele PC-en paa null' 1; Skru 2 0.6 0; Prov 'paa igjen' 0; $app='TIDAL'; Prov 'en annen app' 0; $app=''; Skru 1 0.6 1; Prov 'dempet igjen' 1; Stop-Process -Id $p.Id; Start-Sleep 1; Prov 'lukket' 0 }
exit $feil`;
fs.writeFileSync(T+'/kode.cs',kode);fs.writeFileSync(T+'/skru.cs',skru);fs.writeFileSync(T+'/p.ps1','\ufeff'+ps);
const n=8000,w=Buffer.alloc(44+n*2);w.write('RIFF',0);w.writeUInt32LE(36+n*2,4);w.write('WAVEfmt ',8);w.writeUInt32LE(16,16);w.writeUInt16LE(1,20);w.writeUInt16LE(1,22);w.writeUInt32LE(8000,24);w.writeUInt32LE(16000,28);w.writeUInt16LE(2,32);w.writeUInt16LE(16,34);w.write('data',36);w.writeUInt32LE(n*2,40);for(let i=0;i<n;i++)w.writeInt16LE(Math.round(9000*Math.sin(i*.35)),44+i*2);fs.writeFileSync(T+'/tone.wav',w);
if(process.platform!=='win32'){console.log('hoppet over: bare på Windows');process.exit()}
process.exit(spawnSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',T+'/p.ps1'],{stdio:'inherit'}).status??1);
