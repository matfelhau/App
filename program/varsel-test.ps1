# Kommer varselet fra Windows, med knappene, og uten en ekstra snarvei? Kjores etter last-test.ps1, med appen paa plass.
$ErrorActionPreference='Stop'; $feil=0; $D="$env:LOCALAPPDATA\AltMulig"; $exe="$env:LOCALAPPDATA\Programs\alt-mulig\Alt mulig.exe"; $S="$env:APPDATA\Microsoft\Windows\Start Menu\Programs"
function Ok($n,$c,$x=''){ if($c){Write-Host "::notice::ok $n $x"}else{$script:feil++;Write-Host "::error::FEIL $n $x"} }
Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Sleep 3
$t=[DateTimeOffset]::Now.ToUnixTimeMilliseconds()-7200000
"{`"v`":1,`"days`":{`"2026-12-25`":{`"a`":{`"Valheim`":90},`"h`":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,45,45,0,0,0,0],`"ai`":[]}},`"sess`":[],`"apps`":{`"Valheim`":{`"c`":`"Spill`"}},`"imported`":true,`"off`":true,`"avT`":$t}" | Set-Content -Encoding ascii "$D\app\data.json"
$w=New-Object -ComObject WScript.Shell; $l=$w.CreateShortcut("$S\MAYA.lnk"); $l.TargetPath=$exe; $l.Save() # slik installasjonen lager den
Start-Process $exe '--skjult'
[void][Windows.UI.Notifications.ToastNotificationManager,Windows.UI.Notifications,ContentType=WindowsRuntime]; $x=''
for($i=0;$i -lt 24 -and -not $x;$i++){ Start-Sleep 5; try{ $x=(@([Windows.UI.Notifications.ToastNotificationManager]::History.GetHistory('no.altmulig.app')) | ForEach-Object { $_.Content.GetXml() }) -join "`n" }catch{ $sist=[string]$_ } }
Ok 'varselet om at maalingen staar av, er kommet' ($x -match 'Tracking is off') "$x $sist"
Ok 'begge knappene er med' ($x -match 'Turn on' -and $x -match 'Leave it off')
function Snarveier { @(Get-ChildItem $S -Recurse -Filter *.lnk | Where-Object { $w.CreateShortcut($_.FullName).TargetPath -eq $exe } | ForEach-Object { $_.Name }) }
for($i=0;$i -lt 15 -and (Snarveier) -contains 'Alt mulig.lnk';$i++){ Start-Sleep 2 }
$N=@(Snarveier); Ok 'bare en snarvei i Start-menyen' ($N.Count -eq 1 -and $N[0] -eq 'MAYA.lnk') ($N -join ', ')
# Trykker paa knappen hvis Windows viser varselet paa denne maskinen
try{ Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes; $k=New-Object Windows.Automation.PropertyCondition([Windows.Automation.AutomationElement]::NameProperty,'Turn on'); $b=$null
 for($i=0;$i -lt 5 -and -not $b;$i++){ $b=[Windows.Automation.AutomationElement]::RootElement.FindFirst('Descendants',$k); if(-not $b){ Start-Sleep 1 } }
 if($b){ $b.GetCurrentPattern([Windows.Automation.InvokePattern]::Pattern).Invoke(); $paa=$false; for($i=0;$i -lt 20 -and -not $paa;$i++){ Start-Sleep 2; $paa=-not (Get-Content "$D\app\data.json" -Raw | ConvertFrom-Json).off }; Ok 'trykk paa Turn on slaar maalingen paa' $paa }else{ Write-Host '::warning::Varselet var ikke synlig, saa knappen er ikke trykket' } }catch{ Write-Host "::warning::Knappen kunne ikke trykkes: $_" }
Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Stop-Process -Force
exit $feil
