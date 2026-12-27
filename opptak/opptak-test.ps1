# Prøver opptak av et spillvindu, og måler bildene i sekundet med og uten opptak. Ingenting lastes opp, og alt havner i mappen ved siden av skriptet.
# Bruker skjermfangsten i Windows (Windows.Graphics.Capture) gjennom FFmpeg. Ingen hook, og ingenting leses fra spillet.
# -Prove: kjører uten spørsmål mot et vindu GitHub-prøven lager. -Bare: bare opptak, uten FPS-måling og uten administrator (for Genshin).
param([switch]$Prove,[switch]$Bare,[string]$Vindu='',[int]$Sekunder=40,[string]$Kamera='')
$ErrorActionPreference='Stop';$ProgressPreference='SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
$her=Split-Path -Parent $MyInvocation.MyCommand.Path;$verk=Join-Path $her 'verktoy';$ut=Join-Path $her ('resultat '+(Get-Date -Format 'yyyy-MM-dd HH.mm.ss'))
New-Item -ItemType Directory -Force $verk,$ut|Out-Null
$logg=Join-Path $ut 'resultat.txt'
function Skriv($t){Write-Host $t;Add-Content -LiteralPath $logg -Value $t -Encoding UTF8}
function Pip($n){if(-not $Prove){for($i=0;$i -lt $n;$i++){[Console]::Beep(880,140);Start-Sleep -Milliseconds 90}}}
Add-Type @'
using System;using System.Runtime.InteropServices;
public static class Vin{[DllImport("user32.dll")]public static extern IntPtr GetForegroundWindow();[DllImport("user32.dll")]public static extern uint GetWindowThreadProcessId(IntPtr h,out uint p);[DllImport("user32.dll")]public static extern bool IsWindow(IntPtr h);
[StructLayout(LayoutKind.Sequential)]public struct R{public int l,t,r,b;}[DllImport("user32.dll")]public static extern bool GetClientRect(IntPtr h,out R r);[DllImport("user32.dll")]public static extern bool SetProcessDPIAware();}
'@
[void][Vin]::SetProcessDPIAware()

# Verktøyene hentes fra de offisielle utgivelsene på GitHub og kontrolleres før de brukes.
$ff=Join-Path $verk 'ffmpeg.exe';$pm=Join-Path $verk 'PresentMon.exe'
if(-not(Test-Path $ff)){
  Write-Host 'Henter FFmpeg (170 MB). Det tar litt tid ...'
  $u='https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/';$n='ffmpeg-n8.1-latest-win64-lgpl-8.1.zip';$z=Join-Path $verk $n
  $sum=Join-Path $verk 'sum.txt';Invoke-WebRequest ($u+'checksums.sha256') -OutFile $sum -UseBasicParsing
  $fasit=(Get-Content $sum|Where-Object{$_ -like "*  $n"}) -replace ' .*',''
  Invoke-WebRequest ($u+$n) -OutFile $z -UseBasicParsing
  if(-not $fasit -or (Get-FileHash $z -Algorithm SHA256).Hash -ne $fasit){Remove-Item $z;throw 'FFmpeg har feil kontrollsum. Prøv igjen.'}
  Add-Type -AssemblyName System.IO.Compression.FileSystem;$a=[IO.Compression.ZipFile]::OpenRead($z)
  try{$e=$a.Entries|Where-Object{$_.FullName -like '*/bin/ffmpeg.exe'};[IO.Compression.ZipFileExtensions]::ExtractToFile($e,$ff,$true)}finally{$a.Dispose()};Remove-Item $z,$sum
}
if(-not $Bare -and -not(Test-Path $pm)){
  Invoke-WebRequest 'https://github.com/GameTechDev/PresentMon/releases/download/v2.3.1/PresentMon-2.3.1-x64.exe' -OutFile $pm -UseBasicParsing
  if((Get-FileHash $pm -Algorithm SHA256).Hash -ne '364e5d98d4d134bd54dd25c22ed2ca2f4883f8bc3ed6502bee0c151e3436d30c'){Remove-Item $pm;throw 'PresentMon har feil kontrollsum.'}
}
function Kjor($prog,$arg,$feil){ # venter til programmet er ferdig og gir koden
  $p=Start-Process $prog -ArgumentList $arg -PassThru -WindowStyle Hidden -RedirectStandardError $feil;[void]$p.Handle;$p.WaitForExit();$p.ExitCode}

# Maskinen
$os=Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion'
Skriv "Windows build $($os.CurrentBuild)";Skriv ('Skjermkort: '+((Get-CimInstance Win32_VideoController|ForEach-Object Name) -join ', '));Skriv ('Prosessor: '+(Get-CimInstance Win32_Processor|Select-Object -First 1).Name.Trim())
# Hver koder prøves på ordentlig, for listen i FFmpeg sier bare hva som er bygget inn.
$kode=$null;$sjekk=Join-Path $ut 'koder.log'
foreach($k in 'av1_nvenc','av1_amf','hevc_nvenc','hevc_amf','h264_nvenc','h264_amf','av1_qsv','hevc_qsv','h264_qsv','h264_mf'){
  $r=Kjor $ff "-hide_banner -v error -f lavfi -i testsrc2=s=1920x1080:r=60 -frames:v 30 -pix_fmt nv12 -c:v $k -f null -" $sjekk
  if($r -eq 0){Skriv "Koder som virker: $k";if(-not $kode){$kode=$k}}}
if(-not $kode){Skriv 'Fant ingen koder som virker.';exit 1}
$gpu=$kode -match 'nvenc|amf'
[void](Kjor $ff '-hide_banner -list_devices true -f dshow -i dummy' $sjekk)
$kam=@([IO.File]::ReadAllLines($sjekk,[Text.Encoding]::UTF8)|ForEach-Object{if($_ -match '"([^"@]+)" \(video\)'){$Matches[1]}})
Skriv ('Kameraer: '+$(if($kam){$kam -join ', '}else{'ingen'}));Remove-Item $sjekk -ErrorAction SilentlyContinue
if(-not $Prove -and $kam -and -not $Kamera){for($i=0;$i -lt $kam.Count;$i++){Write-Host "  $($i+1): $($kam[$i])"};$s=Read-Host 'Skriv tallet for å ta med kameraet i den siste runden, eller trykk Enter for uten';if($s -match '^\d+$' -and [int]$s -ge 1 -and [int]$s -le $kam.Count){$Kamera=$kam[[int]$s-1]}}

# Lyd: spillet er alltid med. Mikrofonen og Discord bare hvis du svarer ja.
Add-Type -TypeDefinition ([IO.File]::ReadAllText((Join-Path $her 'lyd.cs')))
$mik=$false;$disc=0
if($Bare){
  if($Prove){$mik=$true}else{
    $mik=(Read-Host 'Ta med mikrofonen? Skriv J for ja, eller trykk Enter for nei') -match '^[jy]'
    # Det øverste Discord-programmet eier alle de andre, og lyden kommer fra ett av dem.
    $dp=@(Get-CimInstance Win32_Process -Filter "Name LIKE 'Discord%.exe'");$rot=$dp|Where-Object{$_.ParentProcessId -notin $dp.ProcessId}|Select-Object -First 1
    if($rot -and (Read-Host 'Ta med Discord? Da blir stemmene til de andre tatt opp også. Skriv J for ja, eller trykk Enter for nei') -match '^[jy]'){$disc=[int]$rot.ProcessId}}}

# Finn spillet: et vindu som står foran i åtte sekunder. Vanlige programmer som Discord og nettleseren hoppes over.
$ikkeSpill='^(discord.*|explorer|chrome|msedge.*|firefox|opera.*|brave|vivaldi|arc|zen|steam|steamwebhelper|epicgameslauncher|battle\.net|hyp|hoyoplay|launcher|riotclient.*|medal.*|obs64|spotify|slack|teams|ms-teams|whatsapp.*|telegram|claude|chatgpt|code|cursor|notepad.*|taskmgr|applicationframehost|searchhost|startmenuexperiencehost|shellexperiencehost|textinputhost|lockapp|nvidia.*|alt mulig|maya|electron|minecraftlauncher)$'
if(-not $Prove){$ikkeSpill=$ikkeSpill -replace '\)\$$','|powershell|pwsh|cmd|conhost|openconsole|windowsterminal)$'}
if($Vindu){$h=[IntPtr]([Convert]::ToInt64($Vindu))}else{
  Write-Host "`nGå inn i spillet nå. Testen venter til spillet har stått foran i åtte sekunder, og starter med to pip."
  if(-not $Bare){Write-Host "Spill helt vanlig i rundt $([math]::Ceiling($Sekunder*4/60+0.7)) minutter, helst på samme sted, og bli i spillet. Tre pip betyr ferdig."}
  $h=[IntPtr]::Zero;$sist=[IntPtr]::Zero;$like=0;$vist='';$frist=(Get-Date).AddMinutes(5)
  while($h -eq [IntPtr]::Zero){
    if((Get-Date) -gt $frist){Skriv 'Fant ikke noe spill på fem minutter, så testen stopper.';if(-not $Prove){Read-Host 'Trykk Enter for å lukke'|Out-Null};exit 1}
    Start-Sleep 1;$n=[Vin]::GetForegroundWindow();if($n -eq [IntPtr]::Zero){continue}
    [uint32]$eier=0;[void][Vin]::GetWindowThreadProcessId($n,[ref]$eier);$m=[string](Get-Process -Id $eier -ErrorAction SilentlyContinue).ProcessName
    if(-not $m -or $m -match $ikkeSpill){$like=0;$sist=[IntPtr]::Zero;if($m -and $m -ne $vist){Write-Host "  $m er foran. Venter på et spill ...";$vist=$m};continue}
    if($n -eq $sist){$like++}else{$sist=$n;$like=1;Write-Host "  Ser $m ..."};if($like -ge 8){$h=$n}}
  Pip 2}
[uint32]$spid=0;[void][Vin]::GetWindowThreadProcessId($h,[ref]$spid);$navn=(Get-Process -Id $spid).ProcessName
$r=New-Object Vin+R;[void][Vin]::GetClientRect($h,[ref]$r);Skriv "Program: $navn, $($r.r)x$($r.b)"

# Spill med streng juksebeskyttelse får aldri et måleprogram ved siden av seg.
if(-not $Bare -and $navn -match '^(VALORANT|League of Legends|LeagueClient|GenshinImpact|YuanShen|StarRail|ZenlessZoneZero|2XKO|FortniteClient|EscapeFromTarkov|RustClient)'){Skriv 'Dette spillet har streng juksebeskyttelse. Bruk den andre testen, som bare tar opp vinduet.';if(-not $Prove){Read-Host 'Trykk Enter for å lukke'|Out-Null};exit 1}
function Opptak($fil,$sek){
  $f="gfxcapture=hwnd=$($h.ToInt64()):max_framerate=60:width=1920:height=1080:resize_mode=scale_aspect:capture_cursor=1"
  $f+=",setpts='PTS+0*if(eq(N,0),print(RTCTIME),0)'"
  if(-not $gpu){$f+=',hwdownload,format=bgra,format=nv12'}
  # Maskinen hos GitHub har ikke skjermkort, så der prøves alt annet med et vanlig vindusopptak når skjermfangsten ikke går.
  $inn="-filter_complex `"$f[v]`" -map [v]";if($script:gdi){$inn="-f gdigrab -framerate 30 -i title=Opptaksprove -vf scale=1920:1080,format=nv12,setpts='PTS+0*if(eq(N,0),print(RTCTIME),0)'"}
  $rate=if($kode -like 'av1*'){'8M'}elseif($kode -like 'hevc*'){'12M'}else{'20M'}
  $p=Start-Process $ff -ArgumentList "-hide_banner -y -v info -stats_period 5 $inn -c:v $kode -b:v $rate -maxrate $rate -bufsize $rate -g 120 -t $sek -movflags +frag_keyframe+empty_moov `"$fil`"" -PassThru -WindowStyle Hidden -RedirectStandardError "$fil.log";[void]$p.Handle;$p}
if($Prove){$fp=Join-Path $ut 'wgc.mp4';$q=Opptak $fp 3;$q.WaitForExit();$script:gdi=$q.ExitCode -ne 0;Skriv "Skjermfangst i Windows her: $(if($script:gdi){'nei, bruker vindusopptak til prøven'}else{'ja'})"}
function Bilder($sek){ # bildene i sekundet, målt av Windows sin egen hendelseslogg
  $csv=Join-Path $ut 'fps.csv';Remove-Item $csv -ErrorAction SilentlyContinue
  $foran=[Vin]::GetForegroundWindow() -eq $h;$k=Kjor $pm "--process_id $spid --timed $sek --terminate_after_timed --output_file `"$csv`" --no_console_stats --no_track_gpu --no_track_input --no_track_display --stop_existing_session" (Join-Path $ut 'presentmon.log')
  if(-not $Prove -and -not($foran -and [Vin]::GetForegroundWindow() -eq $h)){Skriv '  Spillet var ikke foran hele tiden, så disse tallene er usikre.'}
  if($k -ne 0 -or -not(Test-Path $csv)){return $null}
  $L=@((Import-Csv $csv|Group-Object SwapChainAddress|Sort-Object Count -Descending|Select-Object -First 1).Group|Where-Object{$_.MsBetweenPresents -match '^[\d.]+$'});if($L.Count -lt 20){return $null}
  $m=[double[]]@($L|ForEach-Object{[double]::Parse($_.MsBetweenPresents,[Globalization.CultureInfo]::InvariantCulture)}|Sort-Object)
  $snitt=1000/(($m|Measure-Object -Average).Average);$tregest=$m[[math]::Floor($m.Count*.99)]
  [pscustomobject]@{fps=[math]::Round($snitt,1);lav=[math]::Round(1000/$tregest,1)}}
function Dom($fil,$p,$sek){
  if(-not $p.WaitForExit(($sek+20)*1000)){$p.Kill();Skriv '  Opptaket stoppet ikke av seg selv.'}
  $t=(Get-Content "$fil.log" -Raw);if($p.ExitCode -ne 0 -or -not(Test-Path $fil) -or (Get-Item $fil).Length -lt 1000){Skriv "  Opptaket feilet med kode 0x$('{0:X}' -f $p.ExitCode): $(($t -split "`n"|Select-Object -Last 4) -join ' ')";return $false}
  $b=[regex]::Matches($t,'frame=\s*(\d+)');$n=if($b.Count){[int]$b[$b.Count-1].Groups[1].Value}else{0};$mb=(Get-Item $fil).Length/1MB
  # Et helt svart bilde betyr at spillet ikke lot seg ta opp.
  $l=Join-Path $ut 'svart.log';[void](Kjor $ff "-hide_banner -i `"$fil`" -vf blackdetect=d=1:pix_th=0.05 -an -f null -" $l);$sv=0;foreach($q in [regex]::Matches((Get-Content $l -Raw),'black_duration:([\d.]+)')){$sv+=[double]::Parse($q.Groups[1].Value,[Globalization.CultureInfo]::InvariantCulture)};Remove-Item $l
  Skriv ("  Opptak: {0} bilder på {1} s, {2:n1} MB, {3:n1} GB i timen, {4:n0} s svart" -f $n,$sek,$mb,($mb/$sek*3600/1024),$sv);return $true}

if($Bare){
  $sek=20;$spor=@([pscustomobject]@{navn='Game';hva='Spillet';l=(New-Object Lyd ([int]$spid),(Join-Path $ut 'lyd-spill.wav'))})
  if($disc){$spor+=[pscustomobject]@{navn='Discord';hva='Discord';l=(New-Object Lyd $disc,(Join-Path $ut 'lyd-discord.wav'))}}
  if($mik){$spor+=[pscustomobject]@{navn='Microphone';hva='Mikrofonen';l=(New-Object Lyd 0,(Join-Path $ut 'lyd-mikrofon.wav'))}}
  Start-Sleep 1;$v0=[int64]([DateTime]::UtcNow.Ticks-621355968000000000)/10
  $fil=Join-Path $ut 'bilde.mp4';$p=Opptak $fil $sek;$ok=Dom $fil $p $sek;foreach($x in $spor){$x.l.Slutt()}
  # Første bilde skriver klokka i loggen. Da kan lyden legges på riktig sted.
  $m=[regex]::Match((Get-Content "$fil.log" -Raw),'(?m)^\[[^\]]*setpts[^\]]*\]\s*([\d.]{12,})');if($m.Success){$v0=[double]::Parse($m.Groups[1].Value,[Globalization.CultureInfo]::InvariantCulture)}else{Skriv '  Fant ikke tiden for første bilde, så lyd og bilde kan være litt forskjøvet.'}
  $god=@();foreach($x in $spor){$l=$x.l
    if($l.Feil){Skriv "  Lyd, $($x.hva): feilet, $($l.Feil)";continue}
    $db=if($l.Topp){[math]::Round(20*[math]::Log10($l.Topp/32768),0)}else{$null}
    Skriv "  Lyd, $($x.hva): $([math]::Round($l.Bilder/48000,1)) s, $(if($null -eq $db){'helt stille'}else{"sterkeste lyd $db dB"}), startet $([math]::Round(($v0-$l.Start)/1000)) ms før bildet";$god+=$x}
  if($ok -and $god){
    # Først alt blandet, for vanlige spillere hører bare det første sporet. Så hvert spor for seg.
    $inn="-i `"$fil`"";$flt='';$blanding='';$kart='';$navnene='-metadata:s:a:0 handler_name="All" -metadata:s:a:0 title="All"';$n=0
    foreach($x in $god){$n++;$d=($v0-$x.l.Start)/1e6;$t=([math]::Abs($d)).ToString('0.000000',[Globalization.CultureInfo]::InvariantCulture);$inn+=if($d -ge 0){" -ss $t -i `"$($x.l.Fil)`""}else{" -itsoffset $t -i `"$($x.l.Fil)`""}
      $flt+="[$($n):a]asplit=2[m$n][s$n];";$blanding+="[m$n]";$kart+=" -map [s$n]";$navnene+=" -metadata:s:a:$n handler_name=`"$($x.navn)`" -metadata:s:a:$n title=`"$($x.navn)`""}
    $flt+="$($blanding)amix=inputs=$($n):normalize=0:duration=longest[alt]";$ferdig=Join-Path $ut 'opptak.mp4'
    $r=Kjor $ff "-hide_banner -y $inn -filter_complex `"$flt`" -map 0:v -map [alt]$kart -c:v copy -c:a aac -b:a 160k -t $sek -movflags +faststart $navnene `"$ferdig`"" "$ferdig.log"
    if($r -eq 0){Skriv "  Lyd og bilde er satt sammen, med $($n+1) lydspor";Remove-Item $fil;foreach($x in $god){Remove-Item $x.l.Fil}}else{Skriv "  Lyd og bilde feilet sammen: $((Get-Content "$ferdig.log"|Select-Object -Last 3) -join ' ')"}}
  Pip 3;Skriv $(if($ok){'Ferdig. Spill av opptak.mp4: hører du spillet, og passer lyden med bildet?'}else{'Ferdig, men opptaket virket ikke.'})
}else{
  $uten=@();$med=@()
  for($i=1;$i -le 4;$i++){
    if(-not [Vin]::IsWindow($h)){Skriv 'Spillet ble lukket, så testen stopper.';break}
    if($i%2){$x=Bilder $Sekunder;if($x){$uten+=$x;Skriv "Uten opptak: $($x.fps) FPS, de tregeste 1 %: $($x.lav)"}else{Skriv 'Fikk ikke målt FPS.'}}
    else{
      $fil=Join-Path $ut "opptak-$($i/2).mp4";$p=Opptak $fil ($Sekunder+6);$kp=$null
      if($i -eq 4 -and $Kamera){$kf=Join-Path $ut 'kamera.mp4';$kp=Start-Process $ff -ArgumentList "-hide_banner -y -f dshow -rtbufsize 200M -i video=`"$Kamera`" -t $Sekunder -vf format=nv12 -c:v $kode -b:v 3M `"$kf`"" -PassThru -WindowStyle Hidden -RedirectStandardError "$kf.log";[void]$kp.Handle}
      Start-Sleep 3;$x=Bilder $Sekunder
      if($x){$med+=$x;Skriv "Med opptak$(if($kp){' og kamera'}): $($x.fps) FPS, de tregeste 1 %: $($x.lav)"}else{Skriv 'Fikk ikke målt FPS.'}
      [void](Dom $fil $p ($Sekunder+6));if($kp){if(-not $kp.WaitForExit(20000)){$kp.Kill()};Skriv $(if($kp.ExitCode -eq 0){'  Kamera: virket, se kamera.mp4'}else{'  Kamera: feilet, se kamera.mp4.log'})}}
  }
  if($uten -and $med){$a=($uten|Measure-Object fps -Average).Average;$b=($med|Measure-Object fps -Average).Average;$c=($uten|Measure-Object lav -Average).Average;$d=($med|Measure-Object lav -Average).Average
    Skriv ("SAMLET: {0:n1} FPS uten, {1:n1} med. Endring {2:n1} %. De tregeste 1 %: {3:n1} uten, {4:n1} med." -f $a,$b,(($b/$a-1)*100),$c,$d)}
  if(-not $Prove){Remove-Item (Join-Path $ut 'fps.csv') -ErrorAction SilentlyContinue};Pip 3
}
Skriv "Alt ligger i: $ut"
if(-not $Prove){Read-Host 'Trykk Enter for å lukke'|Out-Null}
