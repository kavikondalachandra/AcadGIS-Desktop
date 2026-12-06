; Inno Setup 6 Script for AcadGIS-Desktop
; License: Apache-2.0
; Redesign Idea – K.S.Chandra, 2026 (kavikondalaschandra@gmail.com)

#define MyAppName "AcadGIS-Desktop"
#define MyAppVersion "3.0.0"
#define MyAppPublisher "AcadGIS-Desktop (K.S.Chandra & AcadGIS Contributors)"
#define MyAppURL "https://github.com/kavikondalachandra/AcadGIS-Desktop"
#define MyAppExeName "AcadGIS-Desktop.exe"

[Setup]
AppId={{8D6E4A1C-9B24-4D87-A7E5-92B0C1E44E30}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
AppPublisherURL={#MyAppURL}
AppSupportURL=https://github.com/riponcm/AcadGIS
AppUpdatesURL={#MyAppURL}
DefaultDirName={autopf}\{#MyAppName}
DefaultGroupName={#MyAppName}
AllowNoIcons=yes
LicenseFile=LICENSE
OutputDir=dist_installer
OutputBaseFilename=AcadGIS-Desktop-Setup-3.0.0
SetupIconFile=brand\png\app.ico
Compression=lzma2/normal
SolidCompression=yes
WizardStyle=modern
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
Source: "dist\AcadGIS-Desktop\{#MyAppExeName}"; DestDir: "{app}"; Flags: ignoreversion
Source: "dist\AcadGIS-Desktop\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; IconFilename: "{app}\brand\png\app.ico"
Name: "{group}\Uninstall {#MyAppName}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; Tasks: desktopicon; IconFilename: "{app}\brand\png\app.ico"

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "{cm:LaunchProgram,{#StringChange(MyAppName, '&', '&&')}}"; Flags: nowait postinstall skipifsilent
