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
Section
  ; Lukker en åpen utgave, men bare den som ligger i denne mappen heter dette.
  nsExec::Exec 'taskkill /IM "Alt mulig.exe" /T /F'
  Pop $0
  Sleep 1200
  SetOutPath "$INSTDIR"
  File /r "ut\win-unpacked\*.*"
  Delete "$INSTDIR\Avinstaller.exe"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  ; Snarveiene fra den gamle utgaven
  Delete "$DESKTOP\Alt mulig.lnk"
  Delete "$SMPROGRAMS\Alt mulig.lnk"
  CreateShortCut "$DESKTOP\MAYA.lnk" "$INSTDIR\Alt mulig.exe"
  CreateShortCut "$SMPROGRAMS\MAYA.lnk" "$INSTDIR\Alt mulig.exe"
  WriteRegStr HKCU "${UN}" "DisplayName" "MAYA"
  WriteRegStr HKCU "${UN}" "DisplayIcon" "$INSTDIR\Alt mulig.exe"
  WriteRegStr HKCU "${UN}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  IfSilent +2
  Exec '"$INSTDIR\Alt mulig.exe"'
SectionEnd
Section "Uninstall"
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
SectionEnd
