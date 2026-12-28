# Windows, etter bygg. Bruker bare en egen testmappe og et eget navn i RunOnce.
param([string]$Makensis = 'makensis.exe')
$ErrorActionPreference = 'Stop'
$rot = Join-Path $env:LOCALAPPDATA 'MAYA-test'
$reg = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\RunOnce'
if ((Test-Path $rot) -or (Get-ItemProperty $reg -Name '!MAYA-test' -ErrorAction SilentlyContinue)) { throw 'MAYA-test finnes allerede' }
$app = "$rot\alt-mulig"
$d = "$rot\data"
$pakke = "$rot\ut\win-unpacked"
$i = "$rot\ut\Alt-mulig-installer.exe"
$v = (Get-Content "$PSScriptRoot\package-lock.json" -Raw | ConvertFrom-Json).packages.'node_modules/electron'.version
function Krev($ja,$tekst) { if (!$ja) { throw $tekst } }
function Kjor($valg,[int]$kode=0) {
  $p = Start-Process $i -ArgumentList "/S $valg" -PassThru
  Krev ($p.WaitForExit(75000)) "Tidsgrense $valg"
  Krev ($p.ExitCode -eq $kode) "$valg ga $($p.ExitCode), ventet $kode"
}
function Apen { Get-Process -Name 'Alt mulig' -ErrorAction SilentlyContinue | Where-Object Path -eq "$app\Alt mulig.exe" }
function Stopp { Apen | ForEach-Object { $_.Kill(); $_.WaitForExit() } }
function LesData {
  (Get-ChildItem $d -File -Recurse | Where-Object Name -notin @('skall-ok.txt','skall-feil.txt') |
    Sort-Object FullName | ForEach-Object { $_.FullName + (Get-FileHash $_.FullName).Hash }) -join '|'
}
function Kontroller($navn) {
  for($j=0; $j -lt 100 -and !(Apen); $j++){ Start-Sleep -Milliseconds 100 }
  Krev (Apen) "Ingen MAYA etter $navn"
  Krev ((LesData) -eq $for) "Endrede data ved $navn"
  Krev (!(Get-ItemProperty $reg -Name '!MAYA-test' -ErrorAction SilentlyContinue)) "RunOnce ved $navn"
  Stopp
  Write-Host "OK $navn"
}
New-Item -ItemType Directory -Path $d,$pakke | Out-Null
Push-Location $rot
try {
  Copy-Item "$PSScriptRoot\installer.nsi","$PSScriptRoot\skall-bygg.js","$PSScriptRoot\package-lock.json" .
  Copy-Item "$PSScriptRoot\src\maya.ico" ut\ikon.ico
  # Liten erstatning for Electron. Melder versjonen bare ved vellykket oppstart.
  @"
using System;
using System.IO;
using System.Threading;
class Maya {
  static void Main(string[] args) {
    var dir = AppDomain.CurrentDomain.BaseDirectory;
    var root = Directory.GetParent(dir.TrimEnd(Path.DirectorySeparatorChar)).FullName;
    if (File.Exists(Path.Combine(dir,"ny")) && File.Exists(Path.Combine(root,"stans"))) return;
    if (File.Exists(Path.Combine(dir,"ny")) && !File.Exists(Path.Combine(root,"svikt")))
      File.WriteAllText(Path.Combine(root,"data","skall-ok.txt"), "$v");
    File.WriteAllText(Path.Combine(root,"argument"), String.Join(" ",args));
    Thread.Sleep(180000);
  }
}
"@ | Set-Content maya.cs
  & "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe "/out:$pakke\Alt mulig.exe" maya.cs
  Krev ($LASTEXITCODE -eq 0) 'csc'
  'ny' | Set-Content "$pakke\ny"
  & $Makensis -INPUTCHARSET UTF8 -V2 -DSKALLTEST installer.nsi
  Krev ($LASTEXITCODE -eq 0) 'NSIS'
  '{"days":{"2026-01-01":{"a":{"A":42}}},"sess":[{"n":"A","m":42}],"off":false}' | Set-Content "$d\data.json"
  'innstilling' | Set-Content "$d\innstillinger.txt"
  Copy-Item "$d\data.json" "$d\kopi.json"
  $for = LesData
  Kjor ''
  Remove-Item "$app\ny"
  Start-Process "$app\Alt mulig.exe"
  Kjor '/PAKKUT'
  Krev (Apen) 'Utpakking lukket appen'
  Kjor '/BYTT' 1
  Krev (!(Test-Path "$app\ny")) 'Byttet mens appen var aapen'
  Kontroller 'aapen app'
  Clear-Content "$app.ny\ny"
  Kjor '/BYTT' 1
  Krev (!(Test-Path "$app\ny")) 'Ufullstendig pakke'
  Kjor '/PAKKUT'
  Kjor '/BYTT /SKJULT'
  Krev ((Get-Content "$rot\argument") -eq '--skjult') 'Mangler --skjult'
  Kontroller 'vanlig bytte'
  Remove-Item "$app\ny"
  Kjor '/PAKKUT'
  $tidligere = [Environment]::CurrentDirectory
  try { [Environment]::CurrentDirectory = $app; Kjor '/BYTT' 1 } finally { [Environment]::CurrentDirectory = $tidligere }
  Krev (!(Test-Path "$app\ny")) 'Byttet laast mappe'
  Kontroller 'laast mappe'
  Kjor '/PAKKUT'
  'x' | Set-Content "$rot\svikt"
  Kjor '/BYTT' 1
  Krev ((Get-Content "$d\skall-feil.txt") -eq $v) 'Feil versjon'
  Krev (!(Test-Path "$app\ny")) 'Ingen tilbakefoering'
  Kontroller 'ingen bekreftelse'
  Remove-Item "$rot\svikt"
  Kjor '/PAKKUT'
  'x' | Set-Content "$rot\stans"
  Kjor '/BYTT' 1
  Krev (!(Test-Path "$app\ny")) 'Ny utgave startet ikke'
  Kontroller 'starter ikke'
  Remove-Item "$rot\stans"
  foreach($steg in 'pakk','mellom','kontroll'){
    $valg = '/PAKKUT'
    if($steg -ne 'pakk'){ Kjor '/PAKKUT'; $valg='/BYTT' }
    'vent' | Set-Content "$app.vent-$steg"
    $p=Start-Process $i -ArgumentList "/S $valg" -PassThru
    for($j=0;$j -lt 300 -and !(Test-Path "$app.stopp-$steg");$j++){ Start-Sleep -Milliseconds 100 }
    Krev (Test-Path "$app.stopp-$steg") "Naadde ikke $steg"
    $p.Kill(); $p.WaitForExit()
    Stopp
    Remove-Item "$app.vent-$steg"
    if($steg -eq 'pakk'){ Kjor '/RETT'; Start-Process "$app\Alt mulig.exe" }
    else {
      $kommando=(Get-ItemProperty $reg).'!MAYA-test'
      Krev ($kommando.StartsWith('"' + "$app.rett-$v.exe" + '" /S /RETT')) 'Feil RunOnce'
      $r=Start-Process "$app.rett-$v.exe" -ArgumentList '/S /RETT' -PassThru
      Krev ($r.WaitForExit(60000) -and $r.ExitCode -eq 0) 'Reparasjon feilet'
    }
    Kjor '/RETT'
    Kontroller $steg
  }
} finally {
  Stopp
  Pop-Location
  Remove-ItemProperty $reg -Name '!MAYA-test' -ErrorAction SilentlyContinue
  Remove-Item -LiteralPath $rot -Recurse -Force
}
