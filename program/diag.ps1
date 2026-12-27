$ErrorActionPreference="Continue"
(Get-CimInstance Win32_OperatingSystem).Caption
Get-Service *NPSM* | Format-Table Name,Status,StartType | Out-String
query session 2>$null | Out-String
"session: $((Get-Process -Id $PID).SessionId)"
Get-Service NPSMSvc* | Where-Object { $_.Name -match '_' } | ForEach-Object { try { Start-Service $_.Name -ErrorAction Stop; "startet $($_.Name)" } catch { "$($_.Name): $_" } }

Get-Service NPSMSvc* | Format-Table Name,Status,StartType | Out-String
Get-Process explorer,sihost,ShellExperienceHost,ShellHost -ErrorAction SilentlyContinue | Format-Table Name,Id,SessionId | Out-String
exit 0
