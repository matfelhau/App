# Oppdaterer eldre utgaver, slik de ligger paa PC-er, til den som er ute paa GitHub naa. Dataene skal bli med.
$ErrorActionPreference='Stop'; $feil=0; $dir="$env:LOCALAPPDATA\AltMulig"
for($i=0;$i -lt 6;$i++){ try{ $ute=(((Invoke-WebRequest -UseBasicParsing 'https://raw.githubusercontent.com/matfelhau/App/main/oppdatering.json').Content | ConvertFrom-Json).data | ConvertFrom-Json).v; break }catch{ Start-Sleep 20 } }; if(-not $ute){ throw 'GitHub svarte ikke' }
$gml="$env:RUNNER_TEMP\gammel"; Copy-Item -Recurse ut\win-unpacked $gml
npx --no-install asar extract "$gml\resources\app.asar" "$env:RUNNER_TEMP\kode"; Copy-Item test\bundle-0.2.0.json "$env:RUNNER_TEMP\kode\src\bundle.json" -Force
npx --no-install asar pack "$env:RUNNER_TEMP\kode" "$gml\resources\app.asar"
foreach($par in '0.2.1=2fa79f6','0.3.0=dd641e1','0.4.0=fee7ce8','0.4.1=33b3e7b','0.5.0=8deed22','0.5.1=a601273','0.5.2=5ebb63d'){
  $v,$c=$par -split '='; Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Sleep 2
  if(Test-Path $dir){ Remove-Item -Recurse -Force $dir }; New-Item -ItemType Directory -Force "$dir\program","$dir\app" | Out-Null
  cmd /c "git show ${c}:oppdatering.json > `"$dir\program\ny.json`""
  '{"v":1,"days":{"2026-12-25":{"a":{"Valheim":90},"h":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,45,45,0,0,0,0],"ai":[]}},"sess":[],"apps":{"Valheim":{"c":"Spill"}},"imported":true}' | Set-Content -Encoding ascii "$dir\app\data.json"
  Start-Process "$gml\Alt mulig.exe" '--skjult'; $t0=Get-Date; $foerst=$null
  do{ Start-Sleep -Milliseconds 200; $s=try{Get-Content "$dir\program\state.json" -Raw | ConvertFrom-Json}catch{}; if($s.ok -and -not $foerst){$foerst=$s.ok} }until($s.ok -eq $ute -or ((Get-Date)-$t0).TotalSeconds -gt 90)
  $sek=[int]((Get-Date)-$t0).TotalSeconds; Start-Sleep 3; $d=Get-Content "$dir\app\data.json" -Raw | ConvertFrom-Json; $kopi=Test-Path "$dir\app\data-for-$ute.json"
  if($s.ok -eq $ute -and $foerst -eq $v -and $d.days.'2026-12-25'.a.Valheim -eq 90 -and $kopi){ Write-Host "::notice::ok $v ble til $ute paa $sek s, data og kopi er der" }else{ $feil++; Write-Host "::error::FEIL $v startet som $foerst, endte som $($s.ok), ventet $ute, Valheim $($d.days.'2026-12-25'.a.Valheim), kopi $kopi" }
}
Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Stop-Process -Force
if($feil){ exit 1 }
