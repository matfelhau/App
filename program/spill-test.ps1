$ErrorActionPreference='Stop'; $feil=0; . "$PSScriptRoot\spill-liste.ps1"
function Ok($n,$c,$x=''){ if($c){Write-Host "::notice::ok $n $x"}else{$script:feil++;Write-Host "::error::FEIL $n $x"} }
$T=Join-Path $env:RUNNER_TEMP 'spill'; $a="$T\Steam"; $b="$T\Disk to\SteamLibrary"; $e="$T\epic"; foreach($d in "$a\steamapps\common\Hades II","$a\steamapps\common\Halvt","$b\steamapps\common\Blåbær™","$T\epicspill\Fortnite",$e){ New-Item -ItemType Directory -Force $d | Out-Null }
$u=New-Object Text.UTF8Encoding $false; function Skriv($f,$t){ [IO.File]::WriteAllText($f,$t,$u) }; $q={ param($s) $s.Replace('\','\\') }
Skriv "$a\steamapps\libraryfolders.vdf" "`"libraryfolders`"`n{`n`t`"0`"`n`t{`n`t`t`"path`"`t`t`"$(& $q $a)`"`n`t}`n`t`"1`"`n`t{`n`t`t`"path`"`t`t`"$(& $q $b)`"`n`t}`n`t`"2`"`n`t{`n`t`t`"path`"`t`t`"Q:\\borte`"`n`t}`n}"
function Acf($r,$id,$n,$d,$f){ Skriv "$r\steamapps\appmanifest_$id.acf" "`"AppState`"`n{`n`t`"appid`"`t`t`"$id`"`n`t`"name`"`t`t`"$n`"`n`t`"StateFlags`"`t`t`"$f`"`n`t`"installdir`"`t`t`"$d`"`n`t`"SizeOnDisk`"`t`t`"32212254720`"`n}" }
Acf $a 1145350 'Hades II' 'Hades II' 4; Acf $a 11 'Halvt' 'Halvt' 1026; Acf $a 12 'Slettet' 'Slettet' 4; Acf $a 228980 'Steamworks Common Redistributables' 'x' 4; Acf $a 13 'Oppdateres' 'Hades II' 6; Acf $b 14 'Blåbær™ \"X\"' 'Blåbær™' 4; Skriv "$a\steamapps\appmanifest_99.acf" 'rot'
$i=@{AppName='Fortnite';DisplayName='Fortnite';CatalogNamespace='fn';CatalogItemId='4fe75bbc5a674f4f9b356b5c90567da5';InstallLocation="$T/epicspill/Fortnite".Replace('\','/');InstallSize=64424509440;bIsIncompleteInstall=$false;AppCategories=@('public','games','applications');MainGameAppName='Fortnite'}
Skriv "$e\1.item" ($i|ConvertTo-Json); $i.AppName='Tillegg'; $i.DisplayName='Tillegg'; Skriv "$e\2.item" ($i|ConvertTo-Json); $i.MainGameAppName='';$i.AppCategories=@('engines');$i.AppName='UE_5'; Skriv "$e\3.item" ($i|ConvertTo-Json); $i.AppCategories=@('games');$i.AppName='ond&calc'; Skriv "$e\4.item" ($i|ConvertTo-Json); Skriv "$e\5.item" '{rot'
$h='HKCU:\Software\MayaProve\HYP'; New-Item "$h\1_0\hk4e_global" -Force | Out-Null; Set-ItemProperty "$h\1_0\hk4e_global" GameInstallPath "$T\epicspill"
$L=SpillListe $a $e @($h); $s=($L | ForEach-Object { "$($_.b)/$($_.n)/$($_.id)/$($_.gb)/$($_.s)" }) -join ' | '
Ok 'antall' ($L.Count -eq 7) $s; function F($n){ $L | Where-Object { $_.n -eq $n } }
Ok 'Steam' ((F 'Hades II').s -eq 'ok' -and (F 'Hades II').gb -eq 30); Ok 'halvveis nedlastet' ((F 'Halvt').s -eq 'venter'); Ok 'mappen er borte' ((F 'Slettet').s -eq 'borte'); Ok 'spill som oppdateres, kan startes' ((F 'Oppdateres').s -eq 'ok')
Ok 'annen disk, ae oe aa og TM' ((F 'Blåbær™ "X"').s -eq 'ok'); Ok 'Epic' ((F 'Fortnite').id -eq 'fn:4fe75bbc5a674f4f9b356b5c90567da5:Fortnite'); Ok 'tillegg, verktoey og rare navn er ikke med' (-not ($L | Where-Object { $_.n -eq 'Tillegg' })); Ok 'HoYoPlay' ((F 'Genshin Impact').id -eq 'hk4e_global')
Ok 'ingen butikker' ((SpillListe '' 'Q:\x' @('HKCU:\Software\Finnesikke')).Count -eq 0); $w=[Diagnostics.Stopwatch]::StartNew(); [void](SpillListe $a $e @($h)); Ok 'raskt' ($w.ElapsedMilliseconds -lt 1000) "$($w.ElapsedMilliseconds) ms"
exit $feil
