# Release-Ablauf für Maintainer und KI-Agenten

## Änderungen vorbereiten

1. Prüfe Status, Branch und aktuelle Änderungen. Erhalte fremde Änderungen.
2. Lies `AGENTS.md`, `SECURITY.md` und dieses Dokument.
3. Verwende `npm ci`, ändere Abhängigkeiten nur zusammen mit `package-lock.json`
   und aktualisiere keine Pakete ohne konkreten Bedarf.
4. Reproduziere und behebe Sicherheitsmeldungen. Neue Findings blockieren den
   Release; dokumentiere jede begründete Ausnahme in der PR und hole vorher
   Zustimmung des Repository-Eigentümers ein.
5. Führe `npm test`, `npm audit --audit-level=moderate` und den Windows-Build
   aus. Prüfe die Ergebnisse und den erzeugten Installer.
6. Erhöhe für ein Release `version` in `package.json` und den passenden
   Eintrag in `package-lock.json` auf dieselbe SemVer-Version. Erzeuge
   keine Release-Tags für unfertige Änderungen.

## Push und Build

1. Committe nachvollziehbare Änderungen mit einer kurzen, aussagekräftigen
   Nachricht und pushe den freigegebenen Branch.
2. Pull Requests und Pushes auf `main` laufen durch CI. Behebe fehlgeschlagene
   Tests, Audit-Funde und Buildfehler.
3. Nach erfolgreicher CI pushe den Tag `v<package.json-version>`, zum Beispiel
   `v1.2.0`. Der Tag muss exakt zur Paketversion passen.
4. Der Tag-Workflow testet, auditiert, baut den Windows-x64-Installer und
   erzeugt SBOM, Lizenzinformationen und PDF-Benutzerdokumentation.
5. Der Workflow erstellt die GitHub Release-Seite mit Installer, SHA-256-Datei,
   SPDX-SBOM, Lizenzbericht, Lizenztexten und PDF-Handbuch.
6. Prüfe den fertigen Release und die angehängten Dateien. Melde dem Nutzer
   den Build- und Release-Link sowie Findings oder Einschränkungen.

## Release-Ausgaben

Die Dateien werden unter `dist/` erzeugt:

- `PDF-Kombinieren-<version>-x64-Setup.exe`
- `PDF-Kombinieren-<version>-x64-Setup.exe.sha256`
- `SBOM.spdx.json`
- `THIRD_PARTY_LICENSES.json`
- `licenses/` mit erkannten Lizenztexten sowie Electron/Chromium-Lizenzen
- `PDF-Kombinieren-Dokumentation.pdf`

Der Installer wird nicht automatisch signiert. Behaupte keine Signatur oder
Integritätsprüfung ohne sie tatsächlich auszuführen.
