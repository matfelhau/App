# Proever maaletraaden til Across Norway slik den staar i appen: maaler riktig, og spoer aldri om pekeren foran et program som ikke er godkjent.
$ErrorActionPreference='Stop'; $feil=0
function Ok($n,$c,$x=''){ if($c){Write-Host "::notice::ok $n $x"}else{$script:feil++;Write-Host "::error::FEIL $n $x"} }
Invoke-Expression (Get-Content "$PSScriptRoot\mus-kode.ps1" -Raw)
Add-Type -Namespace AltMulig -Name Mus -MemberDefinition $mus
Add-Type -Namespace T -Name W -MemberDefinition @'
[DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y); [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow(); [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h); [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
[DllImport("user32.dll")] public static extern int SetWindowLong(IntPtr h, int i, int v); [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int w, int g, uint f); [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
public static double Sirkel(double sek){ double L=0; int px=0,py=0; bool f=true; var w=System.Diagnostics.Stopwatch.StartNew(); while(w.Elapsed.TotalSeconds<sek){ double t=w.Elapsed.TotalSeconds*Math.PI; int x=(int)(400+200*Math.Cos(t)), y=(int)(350+200*Math.Sin(t)); SetCursorPos(x,y); if(!f) L+=Math.Sqrt((x-px)*(double)(x-px)+(y-py)*(double)(y-py)); px=x;py=y;f=false; System.Threading.Thread.Sleep(4);} return L; }
'@
$p=Start-Process notepad -PassThru; Start-Sleep 3; $p.Refresh(); $h=$p.MainWindowHandle; [void][T.W]::ShowWindow($h,1); [void][T.W]::SetForegroundWindow($h); Start-Sleep 1
$id=0; [void][T.W]::GetWindowThreadProcessId([T.W]::GetForegroundWindow(),[ref]$id); $navn=(Get-Process -Id $id).ProcessName.ToLower(); Ok 'et program er foran' ([bool]$navn) $navn
function Maal($n,$liste,$skal){ [AltMulig.Mus]::Fri($liste); [void][T.W]::SetCursorPos(600,350); Start-Sleep 2; [void][AltMulig.Mus]::Take(); $k=[AltMulig.Mus]::Kall; $L=[T.W]::Sirkel(5); Start-Sleep -Milliseconds 200; $m=[AltMulig.Mus]::Take(); $k=[AltMulig.Mus]::Kall-$k; if($skal){ Ok $n ([math]::Abs($m/$L-1) -lt .03) "$([math]::Round($m)) av $([math]::Round($L)) piksler, $k spoersmaal" }else{ Ok $n ($m -eq 0 -and $k -eq 0) "$m piksler, $k spoersmaal" } }
Maal 'maaler foran et godkjent program' "|$navn|" $true
Maal 'staar stille foran et program som ikke er godkjent' '|noeannet|' $false
Maal 'staar stille naar listen er tom' '||' $false
$fg=[T.W]::GetForegroundWindow(); [void][T.W]::ShowWindow($fg,3); Maal 'maaler foran et maksimert vindu' "|$navn|" $true; [void][T.W]::ShowWindow($fg,1)
Add-Type -AssemblyName System.Windows.Forms; $b=[Windows.Forms.Screen]::PrimaryScreen.Bounds; [void][T.W]::SetWindowLong($fg,-16,0x10000000); [void][T.W]::SetWindowPos($fg,[IntPtr]::Zero,0,0,$b.Width,$b.Height,0x60); Start-Sleep 1
Maal 'staar stille foran et program i full skjerm' "|$navn|" $false
$q=Get-Process -Id $PID; $q.Refresh(); $c=$q.TotalProcessorTime.TotalMilliseconds; Start-Sleep 20; $q.Refresh(); Ok 'koster nesten ingenting paa pause' (($q.TotalProcessorTime.TotalMilliseconds-$c) -lt 200) "$($q.TotalProcessorTime.TotalMilliseconds-$c) ms paa 20 s"
Stop-Process $p -ErrorAction SilentlyContinue; exit $feil
