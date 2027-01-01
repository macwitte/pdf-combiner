# PDF Kombinieren

Deutschsprachige Electron-Anwendung für Windows 11. Sie verarbeitet die PDFs lokal.

## Bedienung

1. Mindestens zwei PDFs aus dem Explorer ins Fenster ziehen oder über **Dateien auswählen** öffnen.
2. Die Liste durch Ziehen der Zeilen oder mit den Pfeilschaltflächen sortieren. Die PDF oben beginnt das Ergebnis.
3. Über **Seiten** am Eintrag vorne oder hinten Originalseiten entfernen oder Leerseiten hinzufügen. Eine Originalseite muss verbleiben. Leerseiten übernehmen Seitengröße, Ausschnitt und Drehung der jeweils angrenzenden Originalseite. Bereits aufgedruckte Seitenzahlen bleiben unverändert.
4. **Vorschau erstellen** wählen. Ein Klick auf einen Dateinamen springt zum Beginn dieser Datei im Ergebnis, einschließlich vorangestellter Leerseiten.
5. **PDF speichern** wählen und Dateinamen sowie Speicherort im Windows-Dialog angeben.

Mit **F11** wechselst du in den Vollbildmodus und zurück. Ziehe den Trenner zwischen Dateiliste und Vorschau oder fokussiere ihn und verwende die Pfeiltasten. Ein Doppelklick stellt die Standardbreite wieder her. Zeige auf einen Dateinamen oder fokussiere ihn mit der Tabulatortaste, um den vollständigen Namen einzublenden.

Über **Anleitung** ist dieselbe Hilfe in der Anwendung verfügbar.

Die Anwendung kopiert die PDF-Seiten mit ihren Inhaltsströmen und Ressourcen. Vorhandener Seiten- und OCR-Text bleibt erhalten. Unterstützte AcroForms werden als feste Seiteninhalte übernommen. Verschlüsselte Dateien, XFA-Formulare und PDFs mit Signaturfeldern werden abgewiesen. Auf Dokumentebene angelegte Lesezeichen, Anhänge und interne Sprungziele werden nicht zusammengeführt.

## Entwicklung

Voraussetzungen sind Node.js ab 22.12, npm, Windows 11 x64 und Inno Setup ab 6.3.

```powershell
npm ci
npm test
npm run security:audit
npm start
```

Der Windows-Installer wird mit Inno Setup erstellt:

```powershell
$env:PDF_ISCC = 'C:\Pfad\zu\Inno Setup 6\ISCC.exe'
npm run build:win
```

Wenn `ISCC.exe` im Suchpfad liegt, kann `PDF_ISCC` entfallen. Optional kann `PDF_ELECTRON_DIST` auf eine vorhandene Windows-x64-Distribution derselben Electron-Version zeigen. Mit `PDF_RCEDIT` lässt sich der Pfad zu `rcedit-x64.exe` setzen, um EXE-Symbol und Versionsressourcen einzubetten.

## CI, Security und Releases

Pull Requests und Änderungen auf `main` werden auf Windows gebaut, getestet und mit `npm audit` geprüft. Dependabot prüft npm-Abhängigkeiten und GitHub Actions wöchentlich.

Ein Release-Tag `v<version>` startet den vollständigen Release-Prozess. Die Paketversion muss exakt zum Tag passen. Der Workflow erstellt Windows-Installer, SHA-256-Prüfsumme, SPDX-SBOM, Lizenzbericht samt Lizenztexten und das PDF-Benutzerhandbuch und hängt diese Dateien an ein GitHub Release.

Siehe [AGENTS.md](AGENTS.md), [SECURITY.md](SECURITY.md) und [docs/RELEASE_PROCESS.md](docs/RELEASE_PROCESS.md) für Arbeits- und Sicherheitsregeln. Das Handbuch liegt als Markdown in [docs/USER_GUIDE.md](docs/USER_GUIDE.md); der Release-Workflow erzeugt daraus die PDF-Datei.
