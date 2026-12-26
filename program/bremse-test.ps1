# Bremser appen spill? Et liksomspill gjoer like mye arbeid i hvert bilde, og tiden per bilde maales med og uten appen, annenhver gang.
# Maskinen paa GitHub har ikke skjermkort, saa bildefrekvens i ekte spill kan ikke maales her. Bare prosessor og hakking.
$ErrorActionPreference='Stop'; $exe="$env:LOCALAPPDATA\Programs\alt-mulig\Alt mulig.exe"
Add-Type -OutputType ConsoleApplication -OutputAssembly "$PWD\cs2.exe" -TypeDefinition @'
using System; using System.Diagnostics; using System.Threading; using System.Globalization;
static class P { static double x; static void Arbeid(int n){ double s=1; for(int i=1;i<n;i++) s+=Math.Sqrt(i)/s; x=s; }
 static void Main(string[] a){ int traader=int.Parse(a[0]); double sek=double.Parse(a[1],CultureInfo.InvariantCulture); int n=int.Parse(a[2]);
  if(n==0){ var k=Stopwatch.StartNew(); int t=0; while(k.ElapsedMilliseconds<2000){ Arbeid(100000); t++; } Console.WriteLine((int)(100000*t/2000.0*4)); return; }
  bool ferdig=false; for(int i=1;i<traader;i++){ var u=new Thread(()=>{ while(!ferdig) Arbeid(10000); }); u.IsBackground=true; u.Start(); }
  var l=new double[2000000]; int c=0; var hele=Stopwatch.StartNew(); while(hele.Elapsed.TotalSeconds<sek){ long s=Stopwatch.GetTimestamp(); Arbeid(n); l[c++]=(Stopwatch.GetTimestamp()-s)*1000.0/Stopwatch.Frequency; } ferdig=true;
  Array.Resize(ref l,c); double sum=0,mx=0; int hakk=0; foreach(var v in l){ sum+=v; if(v>mx) mx=v; if(v>16) hakk++; } Array.Sort(l);
  Console.WriteLine(string.Format(CultureInfo.InvariantCulture,"{{\"snitt\":{0:F3},\"p50\":{1:F3},\"p99\":{2:F3},\"maks\":{3:F1},\"hakk\":{4},\"bilder\":{5}}}",sum/c,l[c/2],l[(int)(c*.99)],mx,hakk,c)); } }
'@
function Stopp { Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue; Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object { $_.CommandLine -match 'AltMulig' -and $_.ProcessId -ne $PID } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }; Start-Sleep 4 }
function Median($l){ $s=@($l | Sort-Object); $m=[int][math]::Floor($s.Count/2); if($s.Count%2){ $s[$m] }else{ ($s[$m-1]+$s[$m])/2 } }
$kjerner=[Environment]::ProcessorCount; $n=[int](.\cs2.exe 1 0 0); Write-Host "arbeid per bilde: $n, kjerner: $kjerner"
foreach($t in 1,$kjerner){ $med=@(); $uten=@()
  foreach($hva in 'uten','med','med','uten','uten','med','med','uten','uten','med'){ Stopp; if($hva -eq 'med'){ Start-Process $exe '--skjult'; Start-Sleep 25 }else{ Start-Sleep 8 }
    $r=(.\cs2.exe $t 25 $n) | ConvertFrom-Json; Write-Host "$t traader $hva $($r | ConvertTo-Json -Compress)"; if($hva -eq 'med'){ $med+=$r }else{ $uten+=$r } }
  $ut=foreach($f in 'snitt','p99','maks','hakk'){ $a=Median $uten.$f; $b=Median $med.$f; "$f uten $([math]::Round($a,3)) [$([math]::Round(($uten.$f | Measure-Object -Minimum).Minimum,3))-$([math]::Round(($uten.$f | Measure-Object -Maximum).Maximum,3))] med $([math]::Round($b,3)) [$([math]::Round(($med.$f | Measure-Object -Minimum).Minimum,3))-$([math]::Round(($med.$f | Measure-Object -Maximum).Maximum,3))]" }
  Write-Host "::notice::$t av $kjerner traader, ms per bilde, median av 5 [lavest-hoyest]: $($ut -join '; ')" }
Stopp; Remove-Item cs2.exe
