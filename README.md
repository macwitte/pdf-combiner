# PDF Kombinieren

Deutschsprachige Electron-Anwendung für Windows 11. Sie verarbeitet die PDFs lokal.

## Bedienung

1. Mindestens zwei PDFs aus dem Explorer ins Fenster ziehen oder über **Dateien auswählen** öffnen.
2. Die Liste durch Ziehen der Zeilen oder mit den Pfeilschaltflächen sortieren. Die PDF oben beginnt das Ergebnis.
3. Über **Seiten** am Eintrag vorne oder hinten Originalseiten entfernen oder Leerseiten hinzufügen. Eine Originalseite muss verbleiben. Leerseiten übernehmen Seitengröße, Ausschnitt und Drehung der jeweils angrenzenden Originalseite. Bereits aufgedruckte Seitenzahlen bleiben unverändert.
4. **Vorschau erstellen** wählen. Ein Klick auf einen Dateinamen springt zum Beginn des zugehörigen Abschnitts, einschließlich davor eingefügter Leerseiten.
5. **PDF speichern** wählen und Dateinamen sowie Speicherort im Windows-Dialog angeben.

Mit **F11** wechselst du in den Vollbildmodus und zurück. Ziehe den Trenner zwischen Dateiliste und Vorschau oder fokussiere ihn und verwende die Pfeiltasten. Ein Doppelklick stellt die Standardbreite wieder her. Zeige auf einen Dateinamen oder fokussiere ihn mit der Tabulatortaste, um den vollständigen Namen einzublenden.

Über **Anleitung** ist dieselbe Hilfe in der Anwendung verfügbar.

Die Anwendung kopiert die PDF-Seiten mit ihren Inhaltsströmen und Ressourcen. Vorhandener Seiten- und OCR-Text bleibt erhalten. Unterstützte AcroForms werden als feste Seiteninhalte übernommen. Verschlüsselte Dateien, XFA-Formulare und PDFs mit Signaturfeldern werden abgewiesen. Auf Dokumentebene angelegte Lesezeichen, Anhänge und interne Sprungziele werden nicht zusammengeführt.

## Entwicklung und Release-Build

Voraussetzungen sind Node.js ab 22.12, npm, Windows 11 x64 und Inno Setup ab 6.3.

```powershell
npm ci
npm test
npm start
```

```powershell
$env:PDF_ISCC = 'C:\Pfad\zu\Inno Setup 6\ISCC.exe'
npm run build:win
```

Wenn `ISCC.exe` im Suchpfad liegt, kann `PDF_ISCC` entfallen. Optional kann `PDF_ELECTRON_DIST` auf eine vorhandene Windows-x64-Distribution derselben Electron-Version zeigen. Mit `PDF_RCEDIT` lässt sich der Pfad zu `rcedit-x64.exe` setzen, um das EXE-Symbol und die Versionsressourcen der Anwendung zu schreiben.

Der Build erzeugt unter `dist/` die Setup-EXE und eine SHA-256-Prüfsumme. Das Setup installiert standardmäßig pro Benutzer und legt einen Startmenüeintrag an. Deinstallieren lässt sich die Anwendung über die Windows-Einstellungen.
