# Oppdaterer eldre utgaver, slik de ligger paa PC-er, til den som er ute paa GitHub naa. Dataene skal bli med.
$ErrorActionPreference='Stop'; $feil=0; $dir="$env:LOCALAPPDATA\AltMulig"
function Ute { for($i=0;$i -lt 6;$i++){ try{ return (((Invoke-WebRequest -UseBasicParsing 'https://raw.githubusercontent.com/matfelhau/App/main/oppdatering.json').Content | ConvertFrom-Json).data | ConvertFrom-Json).v }catch{ Start-Sleep 20 } }; throw 'GitHub svarte ikke' }
$gml="$env:RUNNER_TEMP\gammel"; Copy-Item -Recurse ut\win-unpacked $gml
npx --no-install asar extract "$gml\resources\app.asar" "$env:RUNNER_TEMP\kode"; Copy-Item test\bundle-0.2.0.json "$env:RUNNER_TEMP\kode\src\bundle.json" -Force
npx --no-install asar pack "$env:RUNNER_TEMP\kode" "$gml\resources\app.asar"
foreach($par in '0.2.1=2fa79f6','0.3.0=dd641e1','0.4.0=fee7ce8','0.4.1=33b3e7b','0.5.0=8deed22','0.5.1=a601273','0.5.2=5ebb63d'){
  $v,$c=$par -split '='; $ute=Ute; Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Sleep 2
  if(Test-Path $dir){ Remove-Item -Recurse -Force $dir }; New-Item -ItemType Directory -Force "$dir\program","$dir\app" | Out-Null
  cmd /c "git show ${c}:oppdatering.json > `"$dir\program\ny.json`""
  '{"v":1,"days":{"2026-12-25":{"a":{"Valheim":90},"h":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,45,45,0,0,0,0],"ai":[]}},"sess":[],"apps":{"Valheim":{"c":"Spill"}},"imported":true}' | Set-Content -Encoding ascii "$dir\app\data.json"
  Start-Process "$gml\Alt mulig.exe" '--skjult'; $t0=Get-Date; $foerst=$null; $igjen=$false
  do{ Start-Sleep -Milliseconds 200; $s=try{Get-Content "$dir\program\state.json" -Raw | ConvertFrom-Json}catch{}; if($s.ok -and -not $foerst){$foerst=$s.ok}
    # De eldste utgavene spor bare en gang etter start, og saa etter tre timer. Svarte ikke GitHub da, startes de en gang til.
    if(-not $igjen -and $s.ok -eq $v -and ((Get-Date)-$t0).TotalSeconds -gt 60){ $igjen=$true; Write-Host "::warning::$v fikk ingen oppdatering paa 60 s, starter en gang til"; Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Sleep 2; Start-Process "$gml\Alt mulig.exe" '--skjult' }
  }until($s.ok -eq $ute -or ((Get-Date)-$t0).TotalSeconds -gt 150)
  if($s.ok -ne $ute -and $s.ok -ne $v){ $ny=Ute; $ute=if([version]$s.ok -gt [version]$ny){$s.ok}else{$ny} } # en ny utgave kan komme ut mens proven gaar, og GitHub kan svare med den gamle i noen minutter
  $sek=[int]((Get-Date)-$t0).TotalSeconds; Start-Sleep 3; $d=Get-Content "$dir\app\data.json" -Raw | ConvertFrom-Json; $kopi=Test-Path "$dir\app\data-for-$ute.json"
  if($s.ok -eq $ute -and $foerst -in $v,$ute -and $d.days.'2026-12-25'.a.Valheim -eq 90 -and $kopi){ Write-Host "::notice::ok $v ble til $ute paa $sek s, data og kopi er der" }else{ $feil++; Write-Host "::error::FEIL $v startet som $foerst, endte som $($s.ok), ventet $ute, Valheim $($d.days.'2026-12-25'.a.Valheim), kopi $kopi" }
}
Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Stop-Process -Force
if($feil){ exit 1 }
