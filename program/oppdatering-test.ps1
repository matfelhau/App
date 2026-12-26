# Setter den innebygde utgaven tilbake til 0.2.0 og ser at appen henter og tar i bruk den nyeste fra GitHub.
$ErrorActionPreference='Stop'; $ny=(Get-Content src\bundle.json -Raw | ConvertFrom-Json).v
Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Sleep 2
$dir="$env:LOCALAPPDATA\AltMulig"; Remove-Item -Recurse -Force "$dir\program"
$gml="$env:RUNNER_TEMP\gammel"; Copy-Item -Recurse ut\win-unpacked $gml
npx --no-install asar extract "$gml\resources\app.asar" "$env:RUNNER_TEMP\kode"; Copy-Item test\bundle-0.2.0.json "$env:RUNNER_TEMP\kode\src\bundle.json" -Force
npx --no-install asar pack "$env:RUNNER_TEMP\kode" "$gml\resources\app.asar"
Start-Process "$gml\Alt mulig.exe" '--skjult'
$t0=Get-Date; do{ Start-Sleep 5; $s=try{Get-Content "$dir\program\state.json" -Raw | ConvertFrom-Json}catch{}; if($s.ok -and -not $foerst){$foerst=$s.ok} }until($s.ok -eq $ny -or ((Get-Date)-$t0).TotalSeconds -gt 150)
$sek=[int]((Get-Date)-$t0).TotalSeconds; $maalt=Get-Content "$dir\app\data.json" -Raw
Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Stop-Process -Force
if($s.ok -eq $ny -and $foerst -eq '0.2.0' -and $maalt -match 'Valheim'){ Write-Host "::notice::ok $foerst ble til $ny paa $sek s, og dataene er der" }else{ Write-Host "::error::FEIL startet som $foerst, endte som $($s.ok), ventet $ny"; exit 1 }
