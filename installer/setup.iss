[Setup]
AppId=PDF-Kombinieren-43F5203C-4CB4-4597-8B42-48F366A69AEE
AppName=PDF Kombinieren
AppVersion={#AppVersion}
AppVerName=PDF Kombinieren {#AppVersion}
VersionInfoVersion={#AppVersion}
VersionInfoDescription=PDF Kombinieren Setup
VersionInfoProductName=PDF Kombinieren
DefaultDirName={localappdata}\Programs\PDF Kombinieren
DefaultGroupName=PDF Kombinieren
UninstallDisplayIcon={app}\PDF-Kombinieren.exe
SetupIconFile=..\assets\app.ico
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0.22000
PrivilegesRequired=lowest
DisableProgramGroupPage=yes
OutputBaseFilename=PDF-Kombinieren-{#AppVersion}-x64-Setup
Compression=lzma2
SolidCompression=yes
WizardStyle=modern

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"
Name: "german"; MessagesFile: "compiler:Languages\German.isl"

[Tasks]
Name: "desktopicon"; Description: "Desktop-Verknüpfung erstellen"; Flags: unchecked

[Files]
Source: "{#AppSource}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{userprograms}\PDF Kombinieren"; Filename: "{app}\PDF-Kombinieren.exe"; IconFilename: "{app}\resources\app\assets\app.ico"
Name: "{userdesktop}\PDF Kombinieren"; Filename: "{app}\PDF-Kombinieren.exe"; IconFilename: "{app}\resources\app\assets\app.ico"; Tasks: desktopicon

[Run]
Filename: "{app}\PDF-Kombinieren.exe"; Description: "PDF Kombinieren starten"; Flags: nowait postinstall skipifsilent
