# Oppstarten og minnet i to utgaver paa den samme maskinen, om hverandre, med vinduet aapent, tre aar med data og sanger. -Foer og -Naa er mappene med programmet.
param([string]$Foer,[string]$Naa,[string]$Rekke='FNNF',[int]$Minutter=20)
$ErrorActionPreference='Stop'
$D="$env:LOCALAPPDATA\AltMulig"
function Alt { Get-CimInstance Win32_Process -Filter "Name='Alt mulig.exe' or Name='powershell.exe'" | Where-Object { $_.Name -ne 'powershell.exe' -or ($_.CommandLine -match 'AltMulig' -and $_.ProcessId -ne $PID) } }
function Stopp { foreach($i in 1,2){ foreach($p in Alt){ Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue }; Start-Sleep 3 } }
function Minne { $r=[ordered]@{}
  foreach($p in Alt){ $t='hoved'; if($p.Name -eq 'powershell.exe'){$t='skript'}elseif($p.CommandLine -match '--type=([\w-]+)'){$t=$Matches[1]}
    $m=(Get-CimInstance Win32_PerfFormattedData_PerfProc_Process -Filter "IDProcess=$($p.ProcessId)").WorkingSetPrivate/1MB; $r[$t]=[math]::Round([double]$r[$t]+$m,1) }; $r }
Add-Type -IgnoreWarnings -OutputAssembly "$PWD\Spotify.exe" -OutputType WindowsApplication -ReferencedAssemblies System.Windows.Forms,System.Drawing -TypeDefinition 'using System.Windows.Forms; public class P { [System.STAThread] public static void Main(){ Form f=new Form(); int n=0; f.Text="Artist - Song 0"; Timer t=new Timer(); t.Interval=30000; t.Tick+=delegate{ n++; f.Text="Artist - Song "+n; }; t.Start(); Application.Run(f); } }'
$sp=Start-Process "$PWD\Spotify.exe" -PassThru
foreach($u in $Rekke.ToCharArray()){
  Stopp; New-Item -ItemType Directory -Force "$D\app" | Out-Null; node ytelse-data.js "$D\app\data.json" ja
  $exe="$(if($u -eq 'F'){$Foer}else{$Naa})\Alt mulig.exe"; $tider=@()
  foreach($r in 1..7){ Stopp; $k=[Diagnostics.Stopwatch]::StartNew(); $null=Start-Process $exe
    do{ Start-Sleep -Milliseconds 20; $h=Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } }until($h -or $k.Elapsed.TotalSeconds -gt 60)
    $tider+=[int]$k.ElapsedMilliseconds; Start-Sleep 5 }
  Write-Host "::notice title=Oppstart ms $u::$($tider -join ',')"; Start-Sleep 60; $rad=@(Minne)
  for($i=5;$i -le $Minutter;$i+=5){ Start-Sleep 300; $rad+=(Minne) }
  Write-Host "::notice title=Minne $u::$($rad | ConvertTo-Json -Compress -Depth 5)" }
Stopp; Stop-Process $sp
