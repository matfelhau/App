# Teller appen riktig naar spillet bruker hele prosessoren? Kjores etter win-test.ps1, med appen installert og cs2.exe bygget.
param([string]$Prioritet='Normal') # High: som et program som tar hele prosessoren foran alt annet
$ErrorActionPreference='Stop'; (Get-Process -Id $PID).PriorityClass=$(if($Prioritet -eq 'High'){'RealTime'}else{'High'})
$D="$env:LOCALAPPDATA\AltMulig"; $exe="$env:LOCALAPPDATA\Programs\alt-mulig\Alt mulig.exe"
# Det som er målt siden sist hele filen ble lagret, ligger i den lille minuttfilen ved siden av: [sum, data]. De gamle dagene står bare i den hele.
function Maalt { $h=Get-Content "$D\app\data.json" -Raw; $l=if(Test-Path "$D\app\data-kopi-naa.json"){ Get-Content "$D\app\data-kopi-naa.json" -Raw }; $o=$h -creplace '"T":','"tittel":' | ConvertFrom-Json; if($l){ $n=($l -creplace '"T":','"tittel":' | ConvertFrom-Json)[1]; $o.sess=$n.sess; $o.apps=$n.apps }; $o }
Get-Process 'Alt mulig',cs2 -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Sleep 3
Remove-Item "$D\app\data-kopi-naa.json" -ErrorAction SilentlyContinue
'{"v":1,"days":{"2026-12-25":{"a":{"Valheim":90},"h":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,45,45,0,0,0,0],"ai":[]}},"sess":[],"apps":{"Valheim":{"c":"Spill"}},"imported":true}' | Set-Content -Encoding ascii "$D\app\data.json"
Start-Process $exe '--skjult'; Start-Sleep 30
$spill=Start-Process "$PWD\cs2.exe" -PassThru; Start-Sleep 15
$last=@(1..([Environment]::ProcessorCount*2) | ForEach-Object { Start-Process node '-e','"while(1);"' -NoNewWindow -PassThru }); $last | ForEach-Object { $_.PriorityClass=$Prioritet }; Start-Sleep 150; $last | Stop-Process -Force
Start-Sleep 70; $o=@((Maalt).sess | Where-Object n -eq 'Counter-Strike 2')
Get-Process 'Alt mulig',cs2 -ErrorAction SilentlyContinue | Stop-Process -Force
if(-not $o){ Write-Host '::error::FEIL ingen okt maalt'; exit 1 }
$ekte=($o[-1].e-$o[0].s)/60000; $talt=($o | Measure-Object m -Sum).Sum; $pst=[math]::Round(100*$talt/$ekte,1)
$t="spilletid med opptatt prosessor ($Prioritet): talte $([math]::Round($talt,2)) av $([math]::Round($ekte,2)) min ($pst %)"
if($pst -ge 97 -and $ekte -gt 3){ Write-Host "::notice::ok $t" }else{ Write-Host "::error::FEIL $t"; exit 1 }
