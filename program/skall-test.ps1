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
$v = node -p "require(process.argv[1]).packages['node_modules/electron'].version" (Join-Path $PSScriptRoot 'package-lock.json')
if ($LASTEXITCODE -ne 0 -or !$v) { throw 'Kan ikke lese Electron-versjonen' }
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
  # En utrangert reserve holdes åpen av et annet program.
  New-Item -ItemType Directory -Path "$app.brukt" | Out-Null
  $laas=[IO.File]::Open("$app.brukt\hold",[IO.FileMode]::Create,[IO.FileAccess]::ReadWrite,[IO.FileShare]::None)
  try {
    Kjor ''
    Krev (Test-Path "$app.brukt\hold") 'Laasen skal fortsatt staa'
    Krev (!(Test-Path "$app.brukt.1")) 'Den nye reserven er ikke ryddet'
    Krev ((LesData) -eq $for) 'Endrede data med laast reserve'
  } finally { $laas.Dispose() }
  Remove-Item "$app\Alt mulig.exe"
  Kjor ''
  Krev (Test-Path "$app\Alt mulig.exe") 'Klarte ikke reparere skadet mappe'
  Krev (!(Test-Path "$app.brukt")) 'Gammel reserve etter reparasjon'
  Start-Process "$app\Alt mulig.exe"
  Kontroller 'manglende programfil'
  # Finn bare dialogen i installasjonen vi nettopp startet. Knappene har samme ID på alle språk.
  Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes
  function Knapp($p,$nummer) {
    $vilkaar=[System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::ProcessIdProperty,$p.Id)
    $knapp=[System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::AutomationIdProperty,[string]$nummer)
    $rotv=[System.Windows.Automation.AutomationElement]::RootElement
    for($j=0;$j -lt 550 -and !$p.HasExited;$j++){
      foreach($vindu in $rotv.FindAll([System.Windows.Automation.TreeScope]::Children,$vilkaar)){
        $tekst=$vindu.FindFirst([System.Windows.Automation.TreeScope]::Descendants,([System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::NameProperty,'Close MAYA, then choose Retry to continue installing.')))
        if(!$tekst){continue}
        $b=$vindu.FindFirst([System.Windows.Automation.TreeScope]::Descendants,$knapp)
        if($b){if($nummer -eq 4){Stopp};$b.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke();return}
      }
      Start-Sleep -Milliseconds 100
    }
    throw "Fant ikke knapp $nummer"
  }
  Remove-Item "$app\ny"
  foreach($id in 2,4){
    Start-Process "$app\Alt mulig.exe"
    $p=Start-Process $i -PassThru
    try {
      # 2 er Cancel, 4 er Retry. Den gamle utgaven kjenner ikke avslutningsvalget.
      Knapp $p $id
      Krev ($p.WaitForExit(50000)) "Ingen avslutning med knapp $id"
      if($id -eq 2){
        Krev ($p.ExitCode -ne 0 -and !(Test-Path "$app\ny")) 'Cancel skulle beholde gammel utgave'
      } else {
        Krev ($p.ExitCode -eq 0 -and (Test-Path "$app\ny")) 'Retry skulle installere ny utgave'
      }
      Kontroller "gammel app, knapp $id"
    } finally {
      if(!$p.HasExited){$p.Kill();$p.WaitForExit()}
    }
  }
  Remove-Item "$app\ny"
  Start-Process "$app\Alt mulig.exe"
  Kjor '/PAKKUT'
  Krev (Apen) 'Utpakking lukket appen'
  Kjor '/BYTT' 1
  Krev (!(Test-Path "$app\ny")) 'Byttet mens appen var aapen'
  Kontroller 'aapen app'
  Kjor '/SJEKK /PAKKUT'
  Krev (!(Apen)) 'En kontroll startet appen'
  Clear-Content "$app.ny\ny"
  Kjor '/BYTT' 1
  Krev (!(Test-Path "$app\ny")) 'Ufullstendig pakke'
  Kontroller 'ufullstendig pakke'
  foreach($feil in 'mangler','laastny','laastgammel','full','stansbytt'){
    Kjor '/PAKKUT'
    $laas=$null
    try {
      switch($feil){
        'mangler' { Remove-Item "$app.ny\ny" }
        'laastny' { $laas=[IO.File]::Open("$app.ny\ny",'Open','Read','None') }
        'laastgammel' { $laas=[IO.File]::Open("$app\klar.txt",'Open','Read','None') }
        'full' { 'simulert full disk idet kopien skal skrives' | Set-Content "$app.full" }
        'stansbytt' { 'andre navnebytte feiler' | Set-Content "$app.stansbytt" }
      }
      if($feil -in 'mangler','laastny'){
        Kjor '/SJEKK /PAKKUT' 1
        Krev (!(Apen)) "Sjekken skulle ikke starte appen: $feil"
      }
      Kjor '/BYTT' 1
      Krev (!(Test-Path "$app\ny")) "Skulle beholde gammel app: $feil"
      Krev (!(Test-Path "$d\skall-feil.txt")) "Feilaktig sperre: $feil"
      Kontroller $feil
    } finally {
      if($laas){$laas.Dispose()}
      Remove-Item -LiteralPath "$app.full","$app.stansbytt" -Force -ErrorAction SilentlyContinue
    }
  }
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
  Remove-Item "$d\skall-feil.txt"
  'behold' | Set-Content "$app.rett-annen.exe","$app.brukt-annen"
  foreach($steg in 'pakk','foer','mellom','ny','kontroll','flyttet','tilbake','reserve'){
    Remove-Item "$app\ny","$d\skall-ok.txt","$rot\svikt" -ErrorAction SilentlyContinue
    if($steg -in 'kontroll','flyttet','tilbake'){ 'x' | Set-Content "$rot\svikt" }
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
    # Kontroller oppryddingen før noen annen installasjon kan skjule rester.
    for($j=0;$j -lt 150 -and (Test-Path "$app.rett-$v.exe");$j++){Start-Sleep -Milliseconds 100}
    Krev (!(Test-Path "$app.rett-$v.exe")) "Kopi etter $steg"
    Krev (!(Test-Path "$app.brukt")) "Brukt reserve etter $steg"
    Krev (!(Test-Path "$app.gammel")) "Reserve etter $steg"
    Krev (!(Test-Path "$app.ny")) "Utpakking etter $steg"
    Krev (!(Test-Path "$d\skall-feil.txt")) "Feilaktig sperre etter $steg"
    Krev ((Test-Path "$app.rett-annen.exe") -and (Test-Path "$app.brukt-annen")) 'Ryddet andre navn'
    Krev ((Test-Path "$app\ny") -eq ($steg -eq 'reserve')) "Feil motor etter $steg"
    Kjor '/RETT'
    Kontroller $steg
  }
} finally {
  Stopp
  Pop-Location
  Remove-ItemProperty $reg -Name '!MAYA-test' -ErrorAction SilentlyContinue
  Remove-Item -LiteralPath $rot -Recurse -Force
}
