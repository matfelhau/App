# Proever hvor mye det koster aa spoerre Windows hvor pekeren er, og hvor noyaktig summen blir. Bare avstand huskes. Ingen hook, ingen raa inndata.
$ErrorActionPreference='Stop'
$def=@'
[StructLayout(LayoutKind.Sequential)] public struct PT { public int x; public int y; }
[DllImport("user32.dll")] static extern bool GetCursorPos(out PT p);
[DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
static double sum; static volatile bool on; static volatile int ms=50; static System.Threading.Thread th; public static long kall;
public static void Start(int m){ ms=m; if(th!=null) return; th=new System.Threading.Thread(Loop); th.IsBackground=true; th.Priority=System.Threading.ThreadPriority.BelowNormal; th.Start(); }
static void Loop(){ PT a=new PT(), b; bool har=false; while(true){ if(!on){ har=false; System.Threading.Thread.Sleep(250); continue; } kall++; if(GetCursorPos(out b)){ if(har && (b.x!=a.x||b.y!=a.y)){ double dx=b.x-a.x, dy=b.y-a.y; lock(typeof(PT)){ sum+=Math.Sqrt(dx*dx+dy*dy); } } a=b; har=true; } else har=false; System.Threading.Thread.Sleep(ms); } }
public static void On(bool v){ on=v; }
public static double Take(){ lock(typeof(PT)){ double s=sum; sum=0; return s; } }
public static double Sirkel(double sek, double r, double hz){ double L=0; int px=0,py=0; bool f=true; System.Diagnostics.Stopwatch w=System.Diagnostics.Stopwatch.StartNew(); while(w.Elapsed.TotalSeconds<sek){ double t=w.Elapsed.TotalSeconds*hz*2*Math.PI; int x=(int)(400+r*Math.Cos(t)), y=(int)(350+r*Math.Sin(t)); SetCursorPos(x,y); if(!f) L+=Math.Sqrt((x-px)*(double)(x-px)+(y-py)*(double)(y-py)); px=x;py=y;f=false; System.Threading.Thread.Sleep(4);} return L; }
'@
Add-Type -Namespace AltMulig -Name Mus -MemberDefinition $def
$p=Get-Process -Id $PID; function Cpu { $p.Refresh(); $p.TotalProcessorTime.TotalMilliseconds }
function Melding($t){ Write-Host "::notice::$t" }
if(-not [AltMulig.Mus]::SetCursorPos(100,100)){ Write-Host '::error::kan ikke flytte pekeren her' }
Start-Sleep 2; $c=Cpu; Start-Sleep 20; $grunn=(Cpu)-$c; Melding "uten maaling: $grunn ms prosessortid paa 20 s"
foreach($ms in 100,50,33){ [AltMulig.Mus]::Start($ms); [AltMulig.Mus]::On($true); Start-Sleep 1; $k=[AltMulig.Mus]::kall; $c=Cpu; Start-Sleep 20; $u=(Cpu)-$c; Melding "hvert $ms ms: $u ms prosessortid paa 20 s, $([AltMulig.Mus]::kall-$k) sporsmaal"; $script:nr=$ms
 foreach($hz in 0.5,2){ [void][AltMulig.Mus]::Take(); $L=[AltMulig.Mus]::Sirkel(5,200,$hz); Start-Sleep -Milliseconds 200; $m=[AltMulig.Mus]::Take(); Melding "hvert $ms ms, $hz runder/s: maalte $([math]::Round($m)) av $([math]::Round($L)) piksler ($([math]::Round(100*$m/$L,1)) %)" }
 [AltMulig.Mus]::On($false); Start-Sleep 1 }
[AltMulig.Mus]::Take()|Out-Null; $k=[AltMulig.Mus]::kall; $c=Cpu; [void][AltMulig.Mus]::Sirkel(5,200,1); $m=[AltMulig.Mus]::Take(); Melding "paa pause: $m piksler, $([AltMulig.Mus]::kall-$k) sporsmaal"
