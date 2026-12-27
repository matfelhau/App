# Proever maaleskriptet og den ferdige installasjonen paa ekte Windows.
$ErrorActionPreference='Stop'; $feil=0; New-Item -ItemType Directory -Force bilder | Out-Null
try{ Set-DisplayResolution -Width 1920 -Height 1080 -Force }catch{ Write-Host "skjerm: $_" }
function Ok($n,$c,$x=''){ if($c){Write-Host "::notice::ok $n $x"}else{$script:feil++;Write-Host "::error::FEIL $n $x"} }
function Bilde($n){ Add-Type -AssemblyName System.Windows.Forms,System.Drawing; $b=[Windows.Forms.Screen]::PrimaryScreen.Bounds; $m=New-Object Drawing.Bitmap $b.Width,$b.Height; [Drawing.Graphics]::FromImage($m).CopyFromScreen(0,0,0,0,$m.Size); $m.Save("$PWD\bilder\$n.png") }
$pr=Start-Process notepad -PassThru; Start-Sleep 2
$ut=@(cmd /c 'node maling.js 2>feil.txt'); Stop-Process $pr -ErrorAction SilentlyContinue
$m=@($ut | ForEach-Object { try{$_ | ConvertFrom-Json}catch{} }); foreach($k in 't','f','i','a','s'){ $e=$m | Where-Object k -eq $k | Select-Object -Last 1; Ok "maling $k" ($null -ne $e) (($e | ConvertTo-Json -Compress -Depth 5) -replace '(.{260}).*','$1') }
Ok 'ingen feilmelding fra maling' (-not ($m | Where-Object k -eq 'e')) ("$(Get-Content feil.txt -Raw)" -replace '\s+',' ')
Ok 'ser vinduet foran' (@($m | Where-Object { $_.k -eq 't' -and $_.n }).Count -gt 0) ((@($m | Where-Object k -eq 't') | ForEach-Object { $_.n+'/'+$_.d } | Select-Object -Unique) -join ', ')
# Close-knappen: samme kommando som appen bruker, mot et ekte vindu.
$hent=[regex]::Match((Get-Content src\core.js -Raw),"const hent='([^']+)'").Groups[1].Value; $np=Start-Process notepad -WindowStyle Minimized -PassThru; Start-Sleep 4; $env:MAYA_HOPP='notepad'; powershell -NoProfile -EncodedCommand ([Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($hent))); $k1=$LASTEXITCODE; Start-Sleep 1; $W=Add-Type -PassThru -Name Sjekk -Namespace Maya -MemberDefinition '[DllImport("user32.dll")]public static extern bool IsIconic(IntPtr h);'; $nv=@(Get-Process notepad | Where-Object { $_.MainWindowHandle -ne 0 })[0]; Ok 'soeket henter fram et minimert vindu' ($k1 -eq 0 -and $nv -and -not $W::IsIconic($nv.MainWindowHandle)); Stop-Process -Name notepad -Force; $env:MAYA_HOPP='finnesikke'; powershell -NoProfile -EncodedCommand ([Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($hent))); Ok 'et vindu som er borte, gir beskjed' ($LASTEXITCODE -eq 3); Start-Sleep 2
$kode=[regex]::Match((Get-Content src\core.js -Raw),"const kode='([^']+)'").Groups[1].Value; Start-Process notepad; Start-Sleep 4; $foer=@(Get-Process notepad -ErrorAction SilentlyContinue).Count; $env:MAYA_LUKK='notepad'; powershell.exe -NoProfile -NonInteractive -Command $kode; Start-Sleep 4; $etter=@(Get-Process notepad -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 }).Count; Ok 'et program lukkes naar det blir spurt' ($foer -gt 0 -and $etter -eq 0) "$foer foer, $etter etter"; $env:MAYA_LUKK=''
# Close the game: samme kommando som appen bruker, mot en kopi av ping, som ikke har et vindu og derfor aldri lukker seg selv.
$sl=[regex]::Match((Get-Content src\core.js -Raw),"const spillukkKode='([^']+)'").Groups[1].Value; $sl=[Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($sl)); New-Item C:\Spillet -ItemType Directory -Force | Out-Null; Copy-Item C:\Windows\System32\ping.exe C:\Spillet\mayaspill.exe -Force; $sp=Start-Process C:\Spillet\mayaspill.exe '-n 300 127.0.0.1' -WindowStyle Hidden -PassThru; Start-Sleep 2
$env:MAYA_LUKK='mayaspill'; $env:MAYA_STI='C:\Annet\mayaspill.exe'; $env:MAYA_TVING='1'; $s1=powershell.exe -NoProfile -NonInteractive -EncodedCommand $sl; $lever=-not $sp.HasExited; $env:MAYA_STI='C:\Spillet\mayaspill.exe'; $env:MAYA_TVING=''; $s2=powershell.exe -NoProfile -NonInteractive -EncodedCommand $sl; $env:MAYA_TVING='1'; $s3=powershell.exe -NoProfile -NonInteractive -EncodedCommand $sl; Start-Sleep 1
Ok 'et spill tvinges bare med riktig fil og etter et eget ja' ($s1 -eq 'borte' -and $lever -and $s2 -eq 'staar' -and $s3 -eq 'borte' -and $sp.HasExited) "$s1, lever $lever, $s2, $s3"; $env:MAYA_LUKK='';$env:MAYA_STI='';$env:MAYA_TVING=''
$i=Get-Item ut\Alt-mulig-installer.exe; Start-Process $i.FullName '/S' -Wait; Start-Sleep 3
$exe="$env:LOCALAPPDATA\Programs\alt-mulig\Alt mulig.exe"; if(-not (Test-Path $exe)){ $exe=(Get-ChildItem "$env:LOCALAPPDATA\Programs" -Recurse -Filter 'Alt mulig.exe' | Select-Object -First 1).FullName }
Ok 'installert' ([bool]$exe) ("$exe, installasjonsfil "+[int]($i.Length/1MB)+' MB')
Ok 'snarvei paa skrivebordet' (Test-Path "$([Environment]::GetFolderPath('Desktop'))\MAYA.lnk"); Ok 'snarvei i Start' ((Get-ChildItem "$env:APPDATA\Microsoft\Windows\Start Menu\Programs" -Recurse -Filter 'MAYA.lnk').Count -gt 0)
$D="$env:LOCALAPPDATA\AltMulig"; New-Item -ItemType Directory -Force $D | Out-Null; '{"v":1,"days":{"2026-12-25":{"a":{"Valheim":90,"Minecraft":1500,"Genshin Impact":3300},"h":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,45,45,0,0,0,0],"ai":[]}},"sess":[],"apps":{"Valheim":{"c":"Spill"},"Minecraft":{"c":"Spill"},"Genshin Impact":{"c":"Spill"}},"imported":true}' | Set-Content -Encoding ascii "$D\data.json"
# Et liksom-Genshin med eget ikon, som bare staar i spillisten til Windows.
'using System.Windows.Forms; public class P { [System.STAThread] public static void Main(){ Form f=new Form(); f.Text="Genshin"; Application.Run(f); } }' | Set-Content g.cs
& "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe "/win32icon:$PWD\ut\ikon.ico" "/out:$PWD\GenshinImpact.exe" /r:System.Windows.Forms.dll g.cs
$k='HKCU:\System\GameConfigStore\Children\alt-mulig-test'; New-Item $k -Force | Out-Null; Set-ItemProperty $k MatchedExeFullPath "$PWD\GenshinImpact.exe"
Start-Process $exe; Start-Sleep 40; Bilde 'app'
$P=@(Get-Process 'Alt mulig' -ErrorAction SilentlyContinue); Ok 'appen kjorer' ($P.Count -gt 0); $v=(Get-Content src\bundle.json -Raw | ConvertFrom-Json).v
$s=Get-Content "$D\program\state.json" -Raw | ConvertFrom-Json; Ok 'appen kom i gang' ($s.ok -eq $v) ($s | ConvertTo-Json -Compress)
($P | Where-Object MainWindowHandle -ne 0 | Select-Object -First 1).CloseMainWindow() | Out-Null; Start-Sleep 30
Ok 'lever videre med lukket vindu' (@(Get-Process 'Alt mulig' -ErrorAction SilentlyContinue).Count -gt 0); Ok 'powershell maaler fortsatt' (@(Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object CommandLine -match 'AltMulig').Count -gt 0)
# Et liksom-spill: et tomt vindu som heter cs2.exe. Spill skal telles selv om ingen roerer mus eller tastatur.
Add-Type -OutputAssembly "$PWD\cs2.exe" -OutputType WindowsApplication -ReferencedAssemblies System.Windows.Forms -TypeDefinition 'using System.Windows.Forms; public class P { [System.STAThread] public static void Main(){ Form f=new Form(); f.Text="Spill"; f.TopMost=true; f.Shown+=delegate{ f.Activate(); }; Application.Run(f); } }'
$spill=Start-Process "$PWD\cs2.exe" -PassThru; Start-Sleep 5; Bilde 'spill'
$t0=Get-Date; do{ Start-Sleep 5; $maalt=(Get-Content "$D\app\data.json" -Raw) -creplace '"T":','"tittel":' | ConvertFrom-Json; $nye=@($maalt.sess | Where-Object n -eq 'Counter-Strike 2').Count }until($nye -or ((Get-Date)-$t0).TotalSeconds -gt 100)
Start-Sleep 62; $maalt=(Get-Content "$D\app\data.json" -Raw) -creplace '"T":','"tittel":' | ConvertFrom-Json; $okt=@($maalt.sess | Where-Object n -eq 'Counter-Strike 2')[0]
Ok 'spilloekt maalt' ($okt.m -gt 0.8) (($okt | ConvertTo-Json -Compress)+" etter $([int]((Get-Date)-$t0).TotalSeconds) s"); Ok 'vet hvor ikonet ligger' ($maalt.apps.'Counter-Strike 2'.p -like '*cs2.exe'); Ok 'ikon uten at spillet er startet' ($maalt.apps.'Genshin Impact'.p -like '*GenshinImpact.exe'); Ok 'gamle data med' ($maalt.days.'2026-12-25'.a.Valheim -eq 90); Stop-Process $spill
Start-Process $exe; Start-Sleep 14; Bilde 'igjen'; Add-Type -AssemblyName System.Windows.Forms; [Windows.Forms.SendKeys]::SendWait('/cards'); Start-Sleep 1; [Windows.Forms.SendKeys]::SendWait('{ENTER}'); Start-Sleep 2; Bilde 'samlekort'
Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Process $i.FullName '/S' -Wait; Start-Sleep 3; Ok 'ny installasjon beholder data' ((Get-Content "$D\app\data.json" -Raw) -match 'Valheim')
# Skjermbilder: Screenshots er flyttet til en mappe med norske bokstaver, og Genshin ligger i sin egen mappe.
Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Sleep 2
$B="C:\altmulig-bilder\Skjermbilder $([char]0xF8)$([char]0xE6)$([char]0xE5)"; $gn='C:\altmulig-bilder\Genshin'; $mc="$env:APPDATA\.minecraft\screenshots"; New-Item -ItemType Directory -Force $B,"$gn\ScreenShot",$mc | Out-Null
Add-Type -AssemblyName System.Drawing; $m=New-Object Drawing.Bitmap 1920,1080; $gr=[Drawing.Graphics]::FromImage($m); $gr.Clear([Drawing.Color]::SeaGreen); $gr.FillEllipse([Drawing.Brushes]::Gold,600,200,700,700)
$m.Save("$B\Screenshot 2026-12-23 185203.png"); $m.Save("$gn\ScreenShot\a.png"); $m.Save("$gn\aldri.png"); $m.Save("$mc\2026-12-24_10.11.12.png")
Set-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders' '{B7BEDE81-DF94-4682-A7D8-57A52620B86F}' $B
New-Item 'HKCU:\Software\Cognosphere\HYP\1_0\hk4e_global' -Force | Out-Null; Set-ItemProperty 'HKCU:\Software\Cognosphere\HYP\1_0\hk4e_global' GameInstallPath $gn
$r=[string](cmd /c "node win-bilder.js ""$exe"" 2>&1"); $l=@(); try{ $l=@($r | ConvertFrom-Json | ForEach-Object { $_ }) }catch{}; Ok 'skjermbilder fra riktige mapper' ($l.Count -eq 3 -and @($l | Where-Object { $_.k -in 'Windows','Genshin Impact','Minecraft' }).Count -eq 3) $r
Ok 'smaa og store skjermbilder' (@($l | Where-Object { $_.lite -ge 200 -and $_.lite -le 640 -and $_.stor -eq 1920 -and $_.sky -eq 0 }).Count -eq 3) $r; Bilde 'skjermbilder'; Start-Sleep 1; $dt="$(Get-Content dim.txt -Raw)"; $dm=[Drawing.Bitmap]::FromFile("$PWD\bilder\skjermbilder.png"); $df=@($dt.Trim() -split ' ' | ForEach-Object { $q=$_ -split ','; $c=$dm.GetPixel([int]$q[0],[int]$q[1]); "$($c.R),$($c.G),$($c.B)" }); $dm.Dispose(); $d1=$df[0] -split ','; $d2=$df[1] -split ','; Ok 'feltet bak vindusknappene dimmes' ([Math]::Abs([int]$d1[0]-[int]$d2[0]) -le 6 -and [int]$d1[0] -ne 233) "$dt : $($df -join ' / ')"; Get-Process 'Alt mulig' -ErrorAction SilentlyContinue | Stop-Process -Force
$wt="$(Get-Content windows.txt -Raw -ErrorAction SilentlyContinue)"; $wo=$null; try{ $wo=$wt | ConvertFrom-Json }catch{}
Ok 'listen paa oppgavelinjen tas imot' ($wo.liste -eq 'ok' -and @(Get-ChildItem "$env:APPDATA\Microsoft\Windows\Recent\CustomDestinations" -ErrorAction SilentlyContinue).Count -gt 0) $wt; Ok 'trykk i listen naar siden' ($wo.trykk -eq 'spill,steam:1') $wt
Ok 'kopi paa en disk' ($wo.kopi -eq 'ok 1' -and $wo.uten -ne 'ok' -and @(Get-ChildItem 'C:\MAYA backup\MAYA *.json').Count -eq 1) $wt; Ok 'det lille vinduet staar over oppgavelinjen' ("$($wo.lite)" -match '^\[true,true,true') $wt; Ok 'vinduet gjemmes og kommer fram' ($wo.gjemt -eq '0' -and $wo.fram -in '1','2') $wt
# Spill som kjorer som administrator, sett fra en vanlig bruker: den vanlige maaten gir tom sti, prosesslisten gir riktig sti.
$T='C:\altmulig-test'; New-Item -ItemType Directory -Force $T | Out-Null; icacls $T /grant '*S-1-1-0:(OI)(CI)F' | Out-Null; Copy-Item GenshinImpact.exe $T
$g=Start-Process "$T\GenshinImpact.exe" -PassThru; Start-Sleep 2
$tt=[string](cmd /c "node ..\side\titler-test.js 2>&1"); Ok 'nettsteder kjennes igjen paa tittelen' ($tt -match '^27 ok 0 feil') $tt
$kode=(Get-Content src\bundle.json -Raw | ConvertFrom-Json).files.'maling.txt'; $kode=$kode.Substring(0,$kode.IndexOf('$names=@{}'))
"$kode"+"; `$w=[string](Get-CimInstance Win32_Process -Filter 'ProcessId=$($g.Id)').ExecutablePath; ('vanlig=['+`$w+'] ny=['+[AltMulig.Win]::PathOf($($g.Id))+']') | Out-File '$T\sti.txt'" | Set-Content -Encoding utf8 "$T\sti.ps1"
$pw=ConvertTo-SecureString ([guid]::NewGuid().ToString()+'aA!') -AsPlainText -Force; New-LocalUser vanlig -Password $pw | Out-Null
Start-Process powershell.exe "-NoProfile -ExecutionPolicy Bypass -File $T\sti.ps1" -Credential (New-Object PSCredential 'vanlig',$pw) -WorkingDirectory $T
for($n=0;$n -lt 30 -and -not (Test-Path "$T\sti.txt");$n++){ Start-Sleep 1 }; Start-Sleep 1
$sti="$(Get-Content "$T\sti.txt" -Raw -ErrorAction SilentlyContinue)" -replace '\s+',' '; Ok 'sti til spill som kjorer som administrator' ($sti -match 'vanlig=\[\] ny=\[C:\\altmulig-test\\GenshinImpact\.exe\]') $sti; Stop-Process $g
if($feil){exit 1}
