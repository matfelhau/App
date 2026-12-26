# Prøver måleskriptet og den ferdige installasjonen på ekte Windows.
$ErrorActionPreference='Stop'; $feil=0; New-Item -ItemType Directory -Force bilder | Out-Null
function Ok($n,$c,$x=''){ if($c){Write-Host "::notice::ok $n $x"}else{$script:feil++;Write-Host "::error::FEIL $n $x"} }
function Bilde($n){ Add-Type -AssemblyName System.Windows.Forms,System.Drawing; $b=[Windows.Forms.Screen]::PrimaryScreen.Bounds; $m=New-Object Drawing.Bitmap $b.Width,$b.Height; [Drawing.Graphics]::FromImage($m).CopyFromScreen(0,0,0,0,$m.Size); $m.Save("$PWD\bilder\$n.png") }
node -e "require('fs').writeFileSync('maling.js','const f=JSON.parse(require(\'fs\').readFileSync(\'src/bundle.json\',\'utf8\')).files[\'maling.txt\'];const c=require(\'child_process\').spawn(\'powershell.exe\',[\'-NoProfile\',\'-NonInteractive\',\'-Command\',f],{windowsHide:true});let o=\'\',e=\'\';c.stdout.on(\'data\',d=>o+=d);c.stderr.on(\'data\',d=>e+=d);setTimeout(()=>{c.kill();for(const l of o.split(/\\r?\\n/).filter(Boolean))console.log(Buffer.from(l,\'base64\').toString());console.error(e)},45000)')"
$pr=Start-Process notepad -PassThru; Start-Sleep 2
$ut=@(node maling.js 2>feil.txt); Stop-Process $pr -ErrorAction SilentlyContinue
$m=@($ut | ForEach-Object { try{$_ | ConvertFrom-Json}catch{} }); foreach($k in 't','f','i','a','s'){ $e=$m | Where-Object k -eq $k | Select-Object -Last 1; Ok "maling $k" ($null -ne $e) (($e | ConvertTo-Json -Compress -Depth 5) -replace '(.{260}).*','$1') }
Ok 'ingen feilmelding fra maling' (-not ($m | Where-Object k -eq 'e')) ("$(Get-Content feil.txt -Raw)" -replace '\s+',' ')
Ok 'ser vinduet foran' (@($m | Where-Object { $_.k -eq 't' -and $_.n }).Count -gt 0) ((@($m | Where-Object k -eq 't') | ForEach-Object { $_.n+'/'+$_.d } | Select-Object -Unique) -join ', ')
$i=Get-Item ut\Alt-mulig-installer.exe; Start-Process $i.FullName '/S' -Wait; Start-Sleep 3
$exe="$env:LOCALAPPDATA\Programs\alt-mulig\Alt mulig.exe"; if(-not (Test-Path $exe)){ $exe=(Get-ChildItem "$env:LOCALAPPDATA\Programs" -Recurse -Filter 'Alt mulig.exe' | Select-Object -First 1).FullName }
Ok 'installert' ([bool]$exe) ("$exe, installasjonsfil "+[int]($i.Length/1MB)+' MB')
Ok 'snarvei paa skrivebordet' (Test-Path "$([Environment]::GetFolderPath('Desktop'))\Alt mulig.lnk"); Ok 'snarvei i Start' ((Get-ChildItem "$env:APPDATA\Microsoft\Windows\Start Menu\Programs" -Recurse -Filter 'Alt mulig.lnk').Count -gt 0)
$D="$env:LOCALAPPDATA\AltMulig"; New-Item -ItemType Directory -Force $D | Out-Null; '{"v":1,"days":{"2026-12-25":{"a":{"Valheim":90},"h":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,45,45,0,0,0,0],"ai":[]}},"sess":[],"apps":{"Valheim":{"c":"Spill"}},"imported":true}' | Set-Content -Encoding ascii "$D\data.json"
Start-Process $exe; Start-Sleep 40; Bilde 'app'
$P=@(Get-Process 'Alt mulig' -ErrorAction SilentlyContinue); Ok 'appen kjorer' ($P.Count -gt 0); $v=(Get-Content src\bundle.json -Raw | ConvertFrom-Json).v
$s=Get-Content "$D\program\state.json" -Raw | ConvertFrom-Json; Ok 'appen kom i gang' ($s.ok -eq $v) ($s | ConvertTo-Json -Compress)
($P | Where-Object MainWindowHandle -ne 0 | Select-Object -First 1).CloseMainWindow() | Out-Null; Start-Sleep 30
Ok 'lever videre med lukket vindu' (@(Get-Process 'Alt mulig' -ErrorAction SilentlyContinue).Count -gt 0); Ok 'powershell maaler fortsatt' (@(Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object CommandLine -match 'AltMulig').Count -gt 0)
$d=Get-Content "$D\app\data.json" -Raw | ConvertFrom-Json; Ok 'gamle data med' ($d.days.'2026-12-25'.a.Valheim -eq 90); Ok 'ny tid maalt' (@($d.days.PSObject.Properties | Where-Object { $_.Name -ne '2026-12-25' -and @($_.Value.a.PSObject.Properties).Count }).Count -gt 0) (($d.days | ConvertTo-Json -Compress -Depth 5) -replace '(.{300}).*','$1')
Start-Process $exe; Start-Sleep 6; Bilde 'igjen'
Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Process $i.FullName '/S' -Wait; Start-Sleep 3; Ok 'ny installasjon beholder data' ((Get-Content "$D\app\data.json" -Raw) -match 'Valheim')
if($feil){exit 1}
