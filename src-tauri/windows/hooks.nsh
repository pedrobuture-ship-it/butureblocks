; Troca de nome: o C-Buture virou ButureBlocks. Se o app antigo estiver instalado (por este usuário),
; o instalador novo o desinstala em silêncio antes de instalar. Os dados (progresso, compilador baixado)
; ficam na pasta do identificador do app, que não mudou, e o desinstalador silencioso não os apaga.
!macro NSIS_HOOK_PREINSTALL
  ReadRegStr $R0 HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\C-Buture" "UninstallString"
  StrCmp $R0 "" butureblocks_no_old
    ReadRegStr $R1 HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\C-Buture" "InstallLocation"
    ExecWait '$R0 /S _?=$R1'
    Delete "$R1\uninstall.exe"
    RMDir "$R1"
  butureblocks_no_old:
!macroend
