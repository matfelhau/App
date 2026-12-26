# Maaler ytelsen paa ekte Windows. -Del app: ferdig installert app. -Del skript: hva hver del av maaleskriptet koster.
param([string]$Del='app',[int]$Sekunder=180)
$ErrorActionPreference='Stop'
function Vis($navn,$verdi){ $j=($verdi | ConvertTo-Json -Compress -Depth 5); Write-Host "::notice title=$navn::$j" }
$wmi=[int](Get-CimInstance Win32_Service -Filter "Name='Winmgmt'").ProcessId
# Prosessortid i sekunder: Windows sin egen maaletjeneste (WMI) arbeider paa vegne av appen og telles for seg.
function WmiTid { $s=(Get-Process -Id $wmi).TotalProcessorTime.TotalSeconds; Get-Process WmiPrvSE -ErrorAction SilentlyContinue | ForEach-Object { $s+=$_.TotalProcessorTime.TotalSeconds }; $s }
function Skriptet { @(Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object { $_.CommandLine -match 'AltMulig' -and $_.ProcessId -ne $PID } | ForEach-Object { [int]$_.ProcessId }) }
function Tid($ider){ $s=0; foreach($i in $ider){ $p=Get-Process -Id $i -ErrorAction SilentlyContinue; if($p){ $s+=$p.TotalProcessorTime.TotalSeconds } }; $s }
$kjerner=[Environment]::ProcessorCount

if($Del -eq 'skript'){
  $deler=[ordered]@{
    tomgang={ }
    vindu_foran={ $null=(Get-Process -Id $PID).ProcessName }
    minne={ $null=Get-CimInstance Win32_OperatingSystem }
    prosessor={ $null=(Get-CimInstance Win32_PerfFormattedData_PerfOS_Processor -Filter "Name='_Total'").PercentProcessorTime }
    skjermkort={ $null=@(Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine -Filter "Name like '%engtype_3D'") }
    toppliste={ $null=@(Get-Process | Group-Object ProcessName | ForEach-Object { @{n=$_.Name;m=[int](($_.Group | Measure-Object WorkingSet64 -Sum).Sum/1MB)} } | Sort-Object { $_.m } -Descending | Select-Object -First 6) }
    disker={ $null=@(Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3') }
  }
  foreach($n in $deler.Keys){ & $deler[$n] }
  $ut=[ordered]@{}; $meg=Get-Process -Id $PID
  foreach($n in $deler.Keys){ $meg.Refresh(); $a=$meg.TotalProcessorTime.TotalMilliseconds; $w=(WmiTid)*1000; $k=[Diagnostics.Stopwatch]::StartNew()
    for($j=0;$j -lt 30;$j++){ & $deler[$n] }
    $v=$k.ElapsedMilliseconds; $meg.Refresh(); $b=$meg.TotalProcessorTime.TotalMilliseconds; $w2=(WmiTid)*1000
    $ut[$n]=[ordered]@{ventetid_ms=[math]::Round($v/30,1);skript_ms=[math]::Round(($b-$a)/30,1);wmi_ms=[math]::Round(($w2-$w)/30,1)} }
  Vis 'Kostnad per kall' $ut; exit
}

$fil=Get-Item ut\Alt-mulig-installer.exe
Start-Process $fil.FullName '/S' -Wait; Start-Sleep 3
$mappe="$env:LOCALAPPDATA\Programs\alt-mulig"; $exe="$mappe\Alt mulig.exe"
$filer=Get-ChildItem $mappe -Recurse -File
Vis 'Storrelse' ([ordered]@{installasjonsfil_MB=[math]::Round($fil.Length/1MB,1);installert_MB=[math]::Round(($filer | Measure-Object Length -Sum).Sum/1MB,1);storste=@($filer | Sort-Object Length -Descending | Select-Object -First 10 | ForEach-Object { "$($_.Name) $([math]::Round($_.Length/1MB,1))" })})
$D="$env:LOCALAPPDATA\AltMulig"
function Stopp { foreach($i in Skriptet){ Stop-Process -Id $i -Force -ErrorAction SilentlyContinue }; Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue; Start-Sleep 4 }
# Oppstart: fra start til vinduet er synlig. Foerste gang er kald.
$tider=@(); foreach($r in 1..6){ Stopp; $k=[Diagnostics.Stopwatch]::StartNew(); $null=Start-Process $exe -PassThru
  do{ Start-Sleep -Milliseconds 20; $h=Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } }until($h -or $k.Elapsed.TotalSeconds -gt 60)
  $tider+=[int]$k.ElapsedMilliseconds; Start-Sleep 5 }
Vis 'Oppstart ms' $tider
function Minne { $r=[ordered]@{}; $sum=0
  foreach($p in Get-CimInstance Win32_Process -Filter "Name='Alt mulig.exe' or Name='powershell.exe'"){ if($p.Name -eq 'powershell.exe' -and ($p.CommandLine -notmatch 'AltMulig' -or $p.ProcessId -eq $PID)){continue}
    $t='hoved'; if($p.Name -eq 'powershell.exe'){$t='skript'}elseif($p.CommandLine -match '--type=([\w-]+)'){$t=$Matches[1]}
    $m=[math]::Round((Get-CimInstance Win32_PerfFormattedData_PerfProc_Process -Filter "IDProcess=$($p.ProcessId)").WorkingSetPrivate/1MB,1); $r[$t]=[math]::Round([double]$r[$t]+$m,1); $sum+=$m }
  $r['sum']=[math]::Round($sum,1); $r }
function Bruk($navn){ $app=@(Get-Process 'Alt mulig' | ForEach-Object Id); $ps=@(Skriptet); $a=Tid $app; $s=Tid $ps; $w=WmiTid; $k=[Diagnostics.Stopwatch]::StartNew(); Start-Sleep $Sekunder; $e=$k.Elapsed.TotalSeconds
  $a2=Tid $app; $s2=Tid $ps; $w2=WmiTid
  # Prosent av en kjerne
  Vis $navn ([ordered]@{app_pst=[math]::Round(100*($a2-$a)/$e,2);skript_pst=[math]::Round(100*($s2-$s)/$e,2);wmi_pst=[math]::Round(100*($w2-$w)/$e,2);skript_antall=$ps.Count;kjerner=$kjerner;minne_MB=(Minne)}) }
Start-Sleep 40; Bruk 'Vindu aapent'
(Get-Process 'Alt mulig' | Where-Object MainWindowHandle -ne 0 | Select-Object -First 1).CloseMainWindow() | Out-Null; Start-Sleep 20
Bruk 'Vindu lukket'
Stopp; Start-Sleep 20; $w=WmiTid; Start-Sleep $Sekunder; Vis 'WMI uten appen' ([math]::Round(100*((WmiTid)-$w)/$Sekunder,2))
