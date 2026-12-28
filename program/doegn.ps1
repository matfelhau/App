# MAYA i flere timer paa ekte Windows: lukket til ikonet ved klokka, med et liksom-spill foran. Maaler prosessor og minne for hver prosess.
# Spillet er foran i 50 av 60 minutter. Musa flyttes litt, saa Windows ikke regner brukeren som borte. Bruk: doegn.ps1 -Timer 4 -Navn main
# Kjoeres av .github/workflows/doegn.yml. Hvilke utgaver som maales, staar der.
param([double]$Timer=4,[string]$Navn='main')
$ErrorActionPreference='Stop'
$mappe="$env:LOCALAPPDATA\Programs\alt-mulig"; $exe="$mappe\Alt mulig.exe"; $D="$env:LOCALAPPDATA\AltMulig"
New-Item -ItemType Directory -Force "$env:LOCALAPPDATA\Programs","$D\app" | Out-Null
Copy-Item -Recurse ut\win-unpacked $mappe
node ytelse-data.js "$D\app\data.json"; node liksomlogger.js
Add-Type -OutputAssembly "$PWD\valheim.exe" -OutputType WindowsApplication -ReferencedAssemblies System.Windows.Forms -TypeDefinition 'using System.Windows.Forms; public class P { [System.STAThread] public static void Main(){ Form f=new Form(); f.Text="Valheim"; f.TopMost=true; f.WindowState=FormWindowState.Maximized; Application.Run(f); } }'
Add-Type -Namespace Doegn -Name Mus -MemberDefinition '[DllImport("user32.dll")] public static extern void mouse_event(uint f,int x,int y,uint d,System.IntPtr e); [DllImport("user32.dll")] public static extern System.IntPtr GetForegroundWindow(); [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(System.IntPtr h, out uint p); public static int Foran(){ uint p; GetWindowThreadProcessId(GetForegroundWindow(), out p); return (int)p; }'
$wmi=[int](Get-CimInstance Win32_Service -Filter "Name='Winmgmt'").ProcessId
$slag=@{}
function Slag { foreach($p in Get-CimInstance Win32_Process -Filter "Name='Alt mulig.exe' or Name='powershell.exe'"){ if($p.ProcessId -eq $PID){ continue }
  if($p.Name -eq 'powershell.exe'){ if($p.CommandLine -match 'AltMulig\.Win|Namespace AltMulig'){ $slag[[int]$p.ProcessId]='skript' } }elseif($p.CommandLine -match '--type=([\w-]+)'){ $slag[[int]$p.ProcessId]=$(if($Matches[1] -eq 'renderer'){'siden'}else{$Matches[1]}) }else{ $slag[[int]$p.ProcessId]='hoved' } } }
$null=Start-Process $exe; Start-Sleep 60
$v=Get-Process 'Alt mulig' | Where-Object MainWindowHandle -ne 0 | Select-Object -First 1; if(-not $v){ throw 'Vinduet kom ikke' }; $null=$v.CloseMainWindow(); Start-Sleep 20
Slag; Write-Host ($slag.GetEnumerator() | ForEach-Object { "$($_.Key)=$($_.Value)" })
$csv="maalt-$Navn.csv"; 'minutt;prosess;cpu_ms;minne_MB;privat_MB;haandtak;traader;spill' | Set-Content $csv
$tid=@{}; $k=[Diagnostics.Stopwatch]::StartNew(); $spill=$null; $min=0
function Maal([int]$m,[bool]$lagre){
  $sum=@{}; $ps=@(Get-Process 'Alt mulig','powershell','WmiPrvSE' -ErrorAction SilentlyContinue | Where-Object { $_.Id -ne $PID })+@(Get-Process -Id $wmi)
  if($ps | Where-Object { $_.ProcessName -eq 'Alt mulig' -and -not $slag[$_.Id] }){ Slag }
  if(-not ($ps | Where-Object { $_.ProcessName -eq 'powershell' -and $slag[$_.Id] -eq 'skript' })){ Slag }
  foreach($p in $ps){ $s=if($p.ProcessName -eq 'WmiPrvSE' -or $p.Id -eq $wmi){'WMI'}else{$slag[$p.Id]}; if(-not $s){ continue }
    $c=$p.TotalProcessorTime.TotalMilliseconds; $noek="$($p.Id)$($p.ProcessName)"; $d=if($tid.ContainsKey($noek)){ $c-$tid[$noek] }else{ $c }; $tid[$noek]=$c
    if(-not $sum[$s]){ $sum[$s]=@(0,0,0,0,0) }; $sum[$s][0]+=$d; $sum[$s][1]+=$p.WorkingSet64/1MB; $sum[$s][2]+=$p.PrivateMemorySize64/1MB; $sum[$s][3]+=$p.HandleCount; $sum[$s][4]+=$p.Threads.Count }
  if($lagre){ foreach($s in $sum.Keys){ $a=$sum[$s]; "$m;$s;$([int]$a[0]);$([math]::Round($a[1],1));$([math]::Round($a[2],1));$($a[3]);$($a[4]);$([int][bool]$spill)" | Add-Content $csv } } }
Maal 0 $false
while($k.Elapsed.TotalHours -lt $Timer){
  $foran=($min % 60) -ge 5 -and ($min % 60) -lt 55
  if($foran -and -not $spill){ $spill=Start-Process "$PWD\valheim.exe" -PassThru; Start-Sleep 3; if([Doegn.Mus]::Foran() -ne $spill.Id){ Write-Host "::warning::Spillet kom ikke foran ved minutt $min" } }elseif(-not $foran -and $spill){ Stop-Process $spill; $spill=$null }
  for($j=0;$j -lt 2;$j++){ [Doegn.Mus]::mouse_event(1,$(if($j){-3}else{3}),0,0,[IntPtr]::Zero); $igjen=($min*60+30*($j+1))-$k.Elapsed.TotalSeconds; if($igjen -gt 0){ Start-Sleep -Milliseconds ([int]($igjen*1000)) } }
  $min++; Maal $min $true
  if($min % 30 -eq 0){ Write-Host "minutt $min, data $([int]((Get-Item "$D\app\data.json").Length/1KB)) kB"; Get-Content $csv -Tail 6 } }
node -e "const s=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8').replace(/^\uFEFF/,'')).sess.filter(x=>/^valheim$/i.test(x.n)).slice(-8).map(x=>Math.round(x.m*10)/10);console.log('Siste oekter med Valheim, minutter: '+s.join(', '))" "$D\app\data.json"
node doegn-les.js $csv
Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Stop-Process -Force; if($spill){ Stop-Process $spill -ErrorAction SilentlyContinue }
