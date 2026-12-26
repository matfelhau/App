# Finner installerte spill bare ved aa lese butikkenes egne lister. Aapner ingen spillfiler og endrer ingenting.
# Hvert spill: b=butikk, n=navn, d=mappe, id=det butikken trenger for aa starte det, gb=stoerrelse, s=ok|venter|borte. Feiler en butikk, kommer de andre likevel.
function SpillListe([string]$steam,[string]$epic,[string[]]$hoyo){
 $ut=New-Object Collections.ArrayList; $les={ param($f) [IO.File]::ReadAllText($f) }
 $felt={ param($t,$k) $m=[regex]::Match($t,'(?im)^\s*"'+$k+'"\s+"((?:[^"\\]|\\.)*)"'); if($m.Success){ $m.Groups[1].Value -replace '\\(.)','$1' }else{ '' } }
 $stat={ param($d,$ferdig) if(-not (Test-Path -LiteralPath $d)){ 'borte' }elseif($ferdig){ 'ok' }else{ 'venter' } }
 try{ if($steam){ $m=@($steam); $v=Join-Path $steam 'steamapps\libraryfolders.vdf'
   if(Test-Path -LiteralPath $v){ $m+=@([regex]::Matches((& $les $v),'(?im)^\s*"path"\s+"((?:[^"\\]|\\.)*)"') | ForEach-Object { $_.Groups[1].Value -replace '\\(.)','$1' }) }
   foreach($r in @($m | ForEach-Object { $_.Replace('/','\').TrimEnd('\') } | Sort-Object -Unique)){ foreach($f in @(Get-ChildItem -LiteralPath (Join-Path $r 'steamapps') -Filter 'appmanifest_*.acf' -File -ErrorAction SilentlyContinue)){ try{
     $t=& $les $f.FullName; $id=& $felt $t 'appid'; $n=& $felt $t 'name'; if($id -notmatch '^\d+$' -or -not $n -or $id -eq '228980' -or $n -match '^(Proton|Steam Linux Runtime|Steamworks Common|SteamVR$)'){ continue }
     $d=Join-Path $r ('steamapps\common\'+(& $felt $t 'installdir')); [void]$ut.Add(@{b='Steam';n=$n;d=$d;id=$id;gb=[math]::Round([double]('0'+(& $felt $t 'SizeOnDisk'))/1GB,1);s=(& $stat $d (([int]('0'+(& $felt $t 'StateFlags')) -band 4) -ne 0))}) }catch{} } } } }catch{}
 try{ foreach($f in @(Get-ChildItem -LiteralPath $epic -Filter '*.item' -File -ErrorAction SilentlyContinue)){ try{
     $j=(& $les $f.FullName) | ConvertFrom-Json; if(-not $j.AppName -or -not $j.DisplayName -or $j.AppCategories -notcontains 'games' -or ($j.MainGameAppName -and $j.MainGameAppName -ne $j.AppName)){ continue }
     $d=([string]$j.InstallLocation).Replace('/','\'); $id=@($j.CatalogNamespace,$j.CatalogItemId,$j.AppName) -join ':'; if($id -notmatch '^[\w.-]+:[\w.-]+:[\w.-]+$'){ continue }
     [void]$ut.Add(@{b='Epic';n=[string]$j.DisplayName;d=$d;id=$id;gb=[math]::Round([double]$j.InstallSize/1GB,1);s=(& $stat $d (-not $j.bIsIncompleteInstall))}) }catch{} } }catch{}
 try{ $navn=@{hk4e='Genshin Impact';hkrpg='Honkai: Star Rail';nap='Zenless Zone Zero';bh3='Honkai Impact 3rd'}
   foreach($k in @(Get-ChildItem $hoyo -Recurse -ErrorAction SilentlyContinue)){ $d=[string]$k.GetValue('GameInstallPath'); if(-not $d){ continue }; $id=$k.PSChildName; $n=$navn[($id -split '_')[0]]; if($n){ [void]$ut.Add(@{b='HoYoPlay';n=$n;d=$d;id=$id;gb=0;s=(& $stat $d $true)}) } } }catch{}
 ,@($ut)
}
