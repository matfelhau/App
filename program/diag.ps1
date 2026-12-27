$ErrorActionPreference="Continue"
(Get-CimInstance Win32_OperatingSystem).Caption
Get-Service *NPSM* | Format-Table Name,Status,StartType | Out-String
query session 2>$null | Out-String
"session: $((Get-Process -Id $PID).SessionId)"
Get-Service NPSMSvc* | Where-Object { $_.Name -match '_' } | ForEach-Object { try { Set-Service $_.Name -StartupType Manual -ErrorAction Stop; Start-Service $_.Name -ErrorAction Stop; "startet $($_.Name)" } catch { "$($_.Name): $_" } }
