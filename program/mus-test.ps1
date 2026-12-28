# Maaler musa riktig, og fordeler den paa programmet som var foran? Bruker koden fra maaleskriptet slik den ligger i appen.
$ErrorActionPreference='Stop'; $t=(Get-Content "$PSScriptRoot\src\bundle.json" -Raw | ConvertFrom-Json).files.'maling.txt'
$kode=[regex]::Match($t,"\`$mus='([^']+)'").Groups[1].Value; $hjelper=[regex]::Match($t,"function Kode\(.+?\[char\]34\) \}").Value; if(-not $kode -or -not $hjelper){ Write-Host '::error::FEIL fant ikke koden for musa'; exit 1 }
Invoke-Expression $hjelper; Add-Type -Namespace AltMulig -Name Mus -MemberDefinition (Kode $kode)
Add-Type -Namespace Proeve -Name Peker -MemberDefinition '[DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y); [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h); [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();'
$lag='using System.Windows.Forms; public class P { [System.STAThread] public static void Main(){ Form f=new Form(); f.Width=500; f.Height=400; f.TopMost=true; f.Shown+=delegate{ f.Activate(); }; Application.Run(f); } }'
foreach($n in 'musen','museto','muspill'){ Add-Type -OutputAssembly "$PWD\$n.exe" -OutputType WindowsApplication -ReferencedAssemblies System.Windows.Forms -TypeDefinition $lag.Replace('class P','class P'+$n) }
function Gaa($n,$steg){ $p=Start-Process "$PWD\$n.exe" -PassThru; Start-Sleep 4; [void][Proeve.Peker]::SetForegroundWindow($p.MainWindowHandle); Start-Sleep 2; [void][Proeve.Peker]::SetCursorPos(100,100); Start-Sleep 1; for($i=1;$i -le $steg;$i++){ [void][Proeve.Peker]::SetCursorPos(100+10*$i,100); Start-Sleep -Milliseconds 120 }; Start-Sleep 1; Stop-Process -Id $p.Id -Force; Start-Sleep 1 }
[AltMulig.Mus]::Fri('|musen|museto|'); Start-Sleep 1; [void][AltMulig.Mus]::Take()
Gaa 'musen' 30; Gaa 'muspill' 40; Gaa 'museto' 20
$sum=[int][AltMulig.Mus]::Take(); $del=[AltMulig.Mus]::Del; $en=[int][regex]::Match($del,'musen:(\d+)').Groups[1].Value; $to=[int][regex]::Match($del,'museto:(\d+)').Groups[1].Value
if($en -ge 290 -and $to -ge 190 -and $del -notmatch 'muspill' -and [Math]::Abs($sum-$en-$to) -le 2){ Write-Host "::notice::ok musa: $del i alt $sum" }else{ Write-Host "::error::FEIL musa: $del i alt $sum"; exit 1 }
