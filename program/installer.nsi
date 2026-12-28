; Installasjonsfilen for MAYA (het Alt mulig før; mappene og programfilen beholder det gamle navnet). Bygg: makensis installer.nsi (etter electron-builder --dir)
Unicode true
Name "MAYA"
OutFile "ut\Alt-mulig-installer.exe"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\alt-mulig"
SetCompressor /SOLID lzma
Icon "ut\ikon.ico"
UninstallIcon "ut\ikon.ico"
ShowInstDetails nevershow
AutoCloseWindow true
!define UN "Software\Microsoft\Windows\CurrentVersion\Uninstall\AltMulig"
Page instfiles
UninstPage uninstConfirm
UninstPage instfiles
!include LogicLib.nsh
!include FileFunc.nsh
!include TextFunc.nsh
!system "node skall-bygg.js" = 0
!include /CHARSET=UTF8 "ut\skall.nsh"
!define RUN "Software\Microsoft\Windows\CurrentVersion\RunOnce"
!define EXE "Alt mulig.exe"
Var powershell
!ifdef SKALLTEST
  !define NAVN "!MAYA-test"
  !define DATA "$LOCALAPPDATA\MAYA-test\data"
  !define VENT 5
!else
  !define NAVN "!MAYA-rett"
  !define DATA "$LOCALAPPDATA\AltMulig"
  !define VENT 90
!endif
Var modus
Var skjult
Var redning
Var teller
Var brukt
Var tidsfrist

!macro Fil navn byte
  ClearErrors
  FileOpen $0 "$INSTDIR.ny\${navn}" r
  IfErrors ufullstendig
  FileSeek $0 0 END $1
  FileClose $0
  IfErrors ufullstendig
  StrCmp $1 "${byte}" +2
  Goto ufullstendig
!macroend

; Bruk bare prosesser fra akkurat denne mappen. Vent på at også underprosessene er ute.
Function vent
  System::Call 'kernel32::SetEnvironmentVariableW(w "MAYA_INSTALL_EXE", w "$INSTDIR\${EXE}")'
  nsExec::ExecToStack /TIMEOUT=35000 '"$powershell" -NoProfile -NonInteractive -Command "$$frist=[DateTime]::UtcNow.AddSeconds(30); do { if (!(Get-Process -Name $\'Alt mulig$\' -ErrorAction SilentlyContinue | Where-Object Path -eq $$env:MAYA_INSTALL_EXE)) {exit 0}; Start-Sleep -Milliseconds 250 } while ([DateTime]::UtcNow -lt $$frist); exit 1"'
  Pop $0
  Pop $1
FunctionEnd

Function start
  SetOutPath "$INSTDIR"
  Exec '"$INSTDIR\${EXE}" $skjult'
  SetOutPath "$TEMP"
FunctionEnd

Function godkjent
  StrCpy $1 ""
  ClearErrors
  FileOpen $0 "${DATA}\skall-ok.txt" r
  IfErrors ferdig
  FileRead $0 $1
  FileClose $0
  ${TrimNewLines} "$1" $1
ferdig:
FunctionEnd

; Kun i prøvebygget. Windows-prøven kan da avbryte på et bestemt trinn.
!macro punkt navn
!ifdef SKALLTEST
  IfFileExists "$INSTDIR.vent-${navn}" 0 +3
  CreateDirectory "$INSTDIR.stopp-${navn}"
  Sleep 20000
!endif
!macroend

; En fil i en utrangert reserve kan være låst. Ikke bruk den som reserve igjen.
Function velgBrukt
  StrCpy $brukt "$INSTDIR.brukt"
  StrCpy $2 0
  RMDir /r "$brukt"
proev:
  IfFileExists "$brukt\*.*" neste
  IfFileExists "$brukt" 0 klar
neste:
  IntOp $2 $2 + 1
  StrCpy $brukt "$INSTDIR.brukt.$2"
  Goto proev
klar:
  ClearErrors
FunctionEnd

Section
  ; 32-biters PowerShell ser ikke stien til en 64-biters MAYA.
  StrCpy $powershell "$WINDIR\Sysnative\WindowsPowerShell\v1.0\powershell.exe"
  IfFileExists "$powershell" +2
  StrCpy $powershell "$SYSDIR\WindowsPowerShell\v1.0\powershell.exe"
  ; Ikke la en /D-parameter flytte byttet eller oppryddingen til en annen mappe.
!ifdef SKALLTEST
  StrCpy $INSTDIR "$LOCALAPPDATA\MAYA-test\alt-mulig"
!else
  StrCpy $INSTDIR "$LOCALAPPDATA\Programs\alt-mulig"
!endif
  StrCpy $redning "$INSTDIR.rett-${MOTOR}.exe"
  StrCpy $skjult ""
  StrCpy $modus "vanlig"
  StrCpy $tidsfrist 0
  StrCpy $brukt ""
  ${GetParameters} $R0
  ClearErrors
  ${GetOptions} $R0 "/SKJULT" $0
  IfErrors +2
  StrCpy $skjult "--skjult"
  ClearErrors
  ${GetOptions} $R0 "--skjult" $0
  IfErrors +2
  StrCpy $skjult "--skjult"
  ClearErrors
  ${GetOptions} $R0 "/BYTT" $0
  IfErrors +2
  StrCpy $modus "bytt"
  ClearErrors
  ${GetOptions} $R0 "/RETT" $0
  IfErrors +2
  StrCpy $modus "rett"
  System::Call 'kernel32::CreateMutexW(p 0,i 0,w "Local\${NAVN}") p .r0 ?e'
  Pop $1
  StrCmp $0 0 feil
  StrCmp $1 183 feil
  SetOutPath "$TEMP"
  StrCmp $modus "rett" rett
  ReadRegStr $0 HKCU "${RUN}" "${NAVN}"
  StrCmp $0 "" +2
  Goto feil
  IfFileExists "$INSTDIR.gammel\*.*" feil
  StrCmp $modus "bytt" kontroller
  ClearErrors
  ${GetOptions} $R0 "/SJEKK" $0
  IfErrors +3
  StrCpy $modus "sjekk"
  Goto kontroller
  ClearErrors
  ${GetOptions} $R0 "/PAKKUT" $0
  IfErrors +2
  StrCpy $modus "pakk"

  RMDir /r "$INSTDIR.ny"
  IfFileExists "$INSTDIR.ny\*.*" feil
  ClearErrors
  SetOutPath "$INSTDIR.ny"
  IfErrors ufullstendig
  SetOverwrite on
  File /r "ut\win-unpacked\*.*"
  IfErrors ufullstendig
  !insertmacro punkt pakk
  WriteUninstaller "$INSTDIR.ny\Uninstall.exe"
  IfErrors ufullstendig
  FileOpen $0 "$INSTDIR.ny\klar.txt" w
  IfErrors ufullstendig
  FileWrite $0 "${MOTOR}"
  FileClose $0
  IfErrors ufullstendig

kontroller:
  SetOutPath "$TEMP"
  ClearErrors
  FileOpen $0 "$INSTDIR.ny\klar.txt" r
  IfErrors ufullstendig
  FileRead $0 $1
  FileClose $0
  StrCmp $1 "${MOTOR}" +2
  Goto ufullstendig
  IfFileExists "$INSTDIR.ny\Uninstall.exe" 0 ufullstendig
  !insertmacro Sjekkliste
  StrCmp $modus "pakk" slutt
  StrCmp $modus "sjekk" 0 plassKlar
  ; Mål ledig plass ved siden av programmet, ikke på disken til TEMP.
  IfFileExists "$INSTDIR\${EXE}" 0 feil
  ClearErrors
  FileOpen $0 "$EXEPATH" r
  IfErrors feil
  FileSeek $0 0 END $1
  FileClose $0
  IfErrors feil
  System::Call 'kernel32::GetDiskFreeSpaceExW(w "$INSTDIR", *l .r2, p 0, p 0) i .r0'
  StrCmp $0 0 feil
  ; Installatøren er høyst 1 GiB. La det stå igjen 16 MiB til data og markører.
  IntOp $1 $1 + 16777216
  System::Int64Op $2 > $1
  Pop $0
  StrCmp $0 1 slutt feil
plassKlar:
  IfFileExists "$INSTDIR\${EXE}" harprogram
  StrCmp $modus "bytt" feil
  ; En skadet mappe går gjennom samme sikrede bytte som en hel installasjon.
  IfFileExists "$INSTDIR\*.*" vent
  ClearErrors
  Rename "$INSTDIR.ny" "$INSTDIR"
  IfErrors feil vanlig
harprogram:
  StrCmp $modus "bytt" vent
  ; Be en allerede åpen MAYA lagre og lukke seg.
  System::Call 'kernel32::SetEnvironmentVariableW(w "MAYA_INSTALL_EXE", w "$INSTDIR\${EXE}")'
  nsExec::Exec '"$powershell" -NoProfile -NonInteractive -Command "if (!(Get-Process -Name $\'Alt mulig$\' -ErrorAction SilentlyContinue | Where-Object Path -eq $$env:MAYA_INSTALL_EXE)) {exit 1}"'
  Pop $0
  StrCmp $0 0 0 vent
  Exec '"$INSTDIR\${EXE}" --avslutt-for-installasjon --skjult'
vent:
  Call vent
  StrCmp $0 0 lukket
  IfSilent avbryt
  MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Close MAYA, then choose Retry to continue installing." IDRETRY vent
  Goto avbryt
lukket:
!ifdef SKALLTEST
  IfFileExists "$INSTDIR.full" feil
!endif
  ; Kopien er utenfor begge mappene og blir liggende til byttet er avsluttet.
  System::Call 'kernel32::CopyFileW(w "$EXEPATH", w "$redning", i 0) i .r0'
  StrCmp $0 0 feil
  ClearErrors
  WriteRegStr HKCU "${RUN}" "${NAVN}" '"$redning" /S /RETT $skjult'
  IfErrors feil
  System::Call 'advapi32::RegFlushKey(p 0x80000001) i .r0'
  StrCmp $0 0 +2
  Goto avbrutt
  !insertmacro punkt foer
  Delete "${DATA}\skall-ok.txt"
  IfFileExists "${DATA}\skall-ok.txt" avbrutt
  ClearErrors
  Rename "$INSTDIR" "$INSTDIR.gammel"
  IfErrors avbrutt
  !insertmacro punkt mellom
!ifdef SKALLTEST
  IfFileExists "$INSTDIR.stansbytt" gjenopprett
!endif
  ClearErrors
  Rename "$INSTDIR.ny" "$INSTDIR"
  IfErrors gjenopprett
  !insertmacro punkt ny
  StrCmp $modus "vanlig" vanlig
  Call start
  !insertmacro punkt kontroll
  StrCpy $teller ${VENT}
sjekk:
  Call godkjent
  StrCmp $1 "${MOTOR}" behold
  IntCmp $teller 0 utloept
  Sleep 1000
  IntOp $teller $teller - 1
  Goto sjekk

utloept:
  StrCpy $tidsfrist 1
  Goto tilbake

rett:
  IfFileExists "$INSTDIR.gammel\${EXE}" harreserve
  ReadRegStr $0 HKCU "${RUN}" "${NAVN}"
  StrCmp $0 "" rydd
  IfFileExists "$INSTDIR\${EXE}" god
  ; Strømbrudd mens en mappe uten programfil ble reparert.
  IfFileExists "$INSTDIR.gammel\*.*" 0 feil
  IfFileExists "$INSTDIR.ny\${EXE}" 0 feil
  ClearErrors
  Rename "$INSTDIR.ny" "$INSTDIR"
  IfErrors feil god
harreserve:
  IfFileExists "$INSTDIR\${EXE}" 0 gjenopprett
  Call godkjent
  StrCmp $1 "${MOTOR}" god
tilbake:
  ; Bare den nye utgaven, aldri andre program eller installasjonsprosessen.
  System::Call 'kernel32::SetEnvironmentVariableW(w "MAYA_INSTALL_EXE", w "$INSTDIR\${EXE}")'
  nsExec::Exec '"$powershell" -NoProfile -NonInteractive -Command "Get-Process -Name $\'Alt mulig$\' -ErrorAction SilentlyContinue | Where-Object Path -eq $$env:MAYA_INSTALL_EXE | Stop-Process -Force"'
  Pop $0
  Call vent
  StrCmp $0 0 +2
  Goto feil
  ClearErrors
  Rename "$INSTDIR" "$INSTDIR.ny"
  IfErrors feil
  !insertmacro punkt flyttet
gjenopprett:
  ClearErrors
  Rename "$INSTDIR.gammel" "$INSTDIR"
  IfErrors feil
  !insertmacro punkt tilbake
  ; En avbrutt flytting eller /RETT sier ikke at motoren er ubrukelig.
  StrCmp $tidsfrist 1 0 avbrutt
  FileOpen $0 "${DATA}\skall-feil.txt" w
  IfErrors avbrutt
  FileWrite $0 "${MOTOR}"
  FileClose $0
avbrutt:
  Call start
  StrCmp $modus "rett" rydd
  IfSilent +2
  MessageBox MB_OK|MB_ICONSTOP "MAYA could not be installed. Try again."
  SetErrorLevel 1
  Goto rydd
god:
  Call start
  Goto behold
vanlig:
!ifndef SKALLTEST
  Delete "$DESKTOP\Alt mulig.lnk"
  Delete "$SMPROGRAMS\Alt mulig.lnk"
  CreateShortCut "$DESKTOP\MAYA.lnk" "$INSTDIR\${EXE}"
  CreateShortCut "$SMPROGRAMS\MAYA.lnk" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${UN}" "DisplayName" "MAYA"
  WriteRegStr HKCU "${UN}" "DisplayIcon" "$INSTDIR\${EXE}"
  WriteRegStr HKCU "${UN}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
!endif
  IfSilent behold
  Call start
behold:
  ; Gjør valget endelig før vi fjerner én eneste fil i reserven.
  IfFileExists "$INSTDIR.gammel\*.*" 0 rydd
  Call velgBrukt
  Rename "$INSTDIR.gammel" "$brukt"
  IfErrors avbryt
  !insertmacro punkt reserve
rydd:
  RMDir /r "$INSTDIR.ny"
  DeleteRegValue HKCU "${RUN}" "${NAVN}"
  ReadRegStr $0 HKCU "${RUN}" "${NAVN}"
  StrCmp $0 "" 0 slutt
  StrCmp $brukt "" 0 +2
  StrCpy $brukt "$INSTDIR.brukt"
  RMDir /r "$brukt"
  Delete "$redning"
  ; Under /RETT er kopien selve programmet som kjører. Vent bare på dette ene filnavnet.
  StrCmp $modus "rett" 0 slutt
  StrCmp $EXEPATH "$redning" 0 slutt
  IfFileExists "$redning" 0 slutt
  System::Call 'kernel32::SetEnvironmentVariableW(w "MAYA_RETT_FIL", w "$redning")'
  Exec '"$powershell" -NoProfile -NonInteractive -WindowStyle Hidden -Command "for($$i=0;$$i -lt 40;$$i++){Start-Sleep -Milliseconds 250; if ((Get-ItemProperty -LiteralPath HKCU:\${RUN} -Name ${NAVN} -ErrorAction SilentlyContinue)){break}; try{[IO.File]::Delete($$env:MAYA_RETT_FIL);break}catch{}}"'
  Goto slutt
ufullstendig:
  SetOutPath "$TEMP"
  StrCmp $modus "sjekk" feil
  RMDir /r "$INSTDIR.ny"
feil:
  StrCmp $modus "bytt" 0 visFeil
  IfFileExists "$INSTDIR\${EXE}" 0 visFeil
  Call start
visFeil:
  IfSilent avbryt
  MessageBox MB_OK|MB_ICONSTOP "MAYA could not be installed. Try again."
avbryt:
  SetErrorLevel 1
slutt:
SectionEnd
Section "Uninstall"
!ifndef SKALLTEST
  ; Målte data i AppData\Local\AltMulig blir liggende.
  nsExec::Exec 'taskkill /IM "Alt mulig.exe" /T /F'
  Pop $0
  Sleep 1200
  Delete "$DESKTOP\Alt mulig.lnk"
  Delete "$SMPROGRAMS\Alt mulig.lnk"
  Delete "$DESKTOP\MAYA.lnk"
  Delete "$SMPROGRAMS\MAYA.lnk"
  RMDir /r "$LOCALAPPDATA\Programs\alt-mulig"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "no.altmulig.app"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "electron.app.Alt mulig"
  DeleteRegKey HKCU "${UN}"
!endif
SectionEnd
