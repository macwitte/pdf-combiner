const catalogs = {
  en: {
    appName:'PDF Combiner', appTitle:'PDF Combiner', language:'Language', help:'Help',
    heading:'Merge PDF files', intro:'Add files, arrange them in order, and check the result before saving.',
    files:'Files', noFiles:'No files yet', drop:'Drop PDF files here', pickFiles:'Choose files', order:'Order',
    listAria:'Order of PDF files', splitterAria:'File list width', splitterTitle:'Drag or use arrow keys to resize',
    preview:'Preview', previewShows:'Combined PDF preview', previewCreate:'Create preview',
    previewEmptyTitle:'Your PDF will appear here', previewNeedTwo:'Add at least two PDF files.',
    previewClickCreate:'Click “Create preview”.', save:'Save PDF', pagesEdit:'Edit pages', cancel:'Cancel',
    atStart:'At start', atEnd:'At end', removeOriginal:'Remove original pages', insertBlank:'Insert blank pages',
    keepOne:'At least one original page must remain. The source file is not changed.', apply:'Apply',
    shortHelp:'Quick guide', close:'Close', page:'page', pages:'pages', file:'file', filesPlural:'files',
    summaryFiles:'{count} {files}', summary:'{files} · {pages}', totalPages:'In result: {pages}', metaOriginal:'{pages} · originally {original}',
    metaSize:'{pages} · {size}', editFile:'Edit pages: {name}', moveUp:'Move {name} up',
    moveDown:'Move {name} down', remove:'Remove {name}', previewDocument:'Combined PDF',
    previewLoadError:'The PDF preview could not be loaded.', invalidPageFields:'Enter a valid whole number in each field.',
    keepOriginal:'At least one original page must remain.', previewUpdated:'Pages updated. Create the preview again.',
    previewCreating:'Creating preview…', previewReady:'Preview ready.', saveDialogOpen:'Save dialog opened…',
    saved:'“{name}” was saved to “{directory}”.', jumpStatus:'File begins on page {page}.',
    pageLoading:'Loading page {page}…', moved:'{name} is now at position {position}.', removed:'{name} removed.',
    addedOne:'Added {count} file.', addedMany:'Added {count} files.', checking:'Checking PDF files…',
    dragLocal:'Drop local PDF files from File Explorer.',
    guide:'<ol><li>Drop at least two PDFs from File Explorer or choose <b>Choose files</b>.</li><li>Reorder entries by dragging or using the arrows. The first file comes first in the result.</li><li>Choose <b>Edit pages</b> to remove original pages or insert blank pages at either end.</li><li>Choose <b>Create preview</b>. Click a filename to jump to the beginning of that file. Recreate the preview after changing the list or page edits.</li><li>Choose <b>Save PDF</b> and select a filename and folder in the Windows dialog.</li></ol><p class="help-detail">Choose English or German from the language selector in the top bar. Your choice is remembered.</p><p class="help-detail">The app remembers the last import and save folders separately across restarts.</p><p class="help-detail">Drag the divider or focus it and use the arrow keys. Hover over or tab to a filename to read its full name. Press F11 to toggle full screen.</p><p class="help-detail">Page and OCR text are preserved. Supported form fields are flattened into page content. Encrypted PDFs, XFA forms and PDFs with signature fields are rejected. Bookmarks, document attachments and internal destinations are not merged.</p>',
    errorWorker:'PDF processing failed unexpectedly.', errorIpc:'This action is not permitted.', errorAction:'The action failed.',
    errorInvalidFiles:'No local files were provided.', errorNotPdf:'Please choose a PDF file.',
    errorDuplicate:'This file is already in the list.', errorInaccessible:'The file is not accessible.',
    errorFileRead:'The file could not be read.', errorInvalidHeader:'The file does not have a valid PDF header.',
    errorEncrypted:'The PDF is encrypted. Add an unprotected copy.',
    errorUnsupported:'The PDF is damaged or uses an unsupported format.', errorNoPages:'The PDF contains no pages.',
    errorXfa:'XFA forms are not supported.', errorSignature:'The PDF contains a signature field. Use a copy without signature fields.',
    errorFlatten:'The form fields could not be preserved reliably.', errorNeedTwo:'Choose at least two PDF files from the list.',
    errorChanged:'The file changed. Remove it and add it again.', errorPages:'Enter whole page numbers between 0 and {limit}.',
    errorKeepOne:'At least one original page must remain in the file.',
    errorTargetSource:'Choose a destination different from all source files.',
    errorTargetLink:'The destination refers to a source file.',
    errorSave:'The destination could not be saved. Check the folder and write permissions.',
    errorMissingFile:'The file is no longer in the list.',
    errorDestinationPdf:'Choose a file name with the .pdf extension.', errorNoPreview:'Create a preview first.',
    errorStartup:'The application could not start.', dialogPick:'Choose PDF files',
    dialogSave:'Save combined PDF', pdfFiles:'PDF files', pdfFile:'PDF file',
    overwrite:'This PDF already exists. Replace it?', cancelReplace:'Cancel', replace:'Replace',
    importRememberError:'Could not save the import folder for the next start.',
    saveRememberError:'Could not save the folder for the next start.'
  },
  de: {
    appName:'PDF Kombinieren', appTitle:'PDF-Dateien zusammenfügen', language:'Sprache', help:'Anleitung',
    heading:'PDF-Dateien zusammenfügen',
    intro:'Füge Dateien hinzu, bringe sie in die richtige Reihenfolge und prüfe das Ergebnis vor dem Speichern.',
    files:'Dateien', noFiles:'Noch keine Dateien', drop:'PDF-Dateien hier ablegen',
    pickFiles:'Dateien auswählen', order:'Reihenfolge', listAria:'Reihenfolge der PDF-Dateien',
    splitterAria:'Breite der Dateiliste', splitterTitle:'Zum Ändern ziehen oder Pfeiltasten verwenden',
    preview:'Vorschau', previewShows:'Vorschau der zusammengefügten PDF',
    previewCreate:'Vorschau erstellen', previewEmptyTitle:'Deine PDF erscheint hier',
    previewNeedTwo:'Füge mindestens zwei PDF-Dateien hinzu.',
    previewClickCreate:'Klicke auf „Vorschau erstellen“.', save:'PDF speichern',
    pagesEdit:'Seiten bearbeiten', cancel:'Abbrechen', atStart:'Am Anfang', atEnd:'Am Ende',
    removeOriginal:'Originalseiten entfernen', insertBlank:'Leerseiten einfügen',
    keepOne:'Mindestens eine Originalseite muss bleiben. Die Quelldatei bleibt unverändert.',
    apply:'Übernehmen', shortHelp:'Kurzanleitung', close:'Schließen', page:'Seite', pages:'Seiten',
    file:'Datei', filesPlural:'Dateien', summaryFiles:'{count} {files}', summary:'{files} · {pages}', totalPages:'Im Ergebnis: {pages}',
    metaOriginal:'{pages} · ursprünglich {original}', metaSize:'{pages} · {size}',
    editFile:'Seiten bearbeiten: {name}', moveUp:'{name} nach oben', moveDown:'{name} nach unten',
    remove:'{name} entfernen', previewDocument:'Zusammengefügte PDF',
    previewLoadError:'Die PDF-Vorschau konnte nicht geladen werden.',
    invalidPageFields:'Gib in jedem Feld eine gültige ganze Seitenzahl ein.',
    keepOriginal:'Mindestens eine Originalseite muss verbleiben.',
    previewUpdated:'Seiten aktualisiert. Erstelle die Vorschau erneut.',
    previewCreating:'Vorschau wird erstellt…', previewReady:'Vorschau bereit.',
    saveDialogOpen:'Speicherdialog geöffnet…', saved:'„{name}“ wurde in „{directory}“ gespeichert.',
    jumpStatus:'Beginn der Datei auf Seite {page}.', pageLoading:'Seite {page} wird geladen…',
    moved:'{name} steht jetzt an Position {position}.', removed:'{name} entfernt.',
    addedOne:'{count} Datei hinzugefügt.', addedMany:'{count} Dateien hinzugefügt.',
    checking:'PDF-Dateien werden geprüft…', dragLocal:'Bitte lokale PDF-Dateien aus dem Explorer ablegen.',
    guide:'<ol><li>Ziehe mindestens zwei PDFs aus dem Explorer in die Ablage oder wähle <b>Dateien auswählen</b>.</li><li>Sortiere Einträge per Ziehen oder über die Pfeilschaltflächen. Die oberste Datei steht im Ergebnis zuerst.</li><li>Wähle <b>Seiten bearbeiten</b>, um vorne oder hinten Originalseiten zu entfernen oder Leerseiten einzufügen.</li><li>Wähle <b>Vorschau erstellen</b>. Ein Klick auf einen Dateinamen springt zum Anfang dieser Datei. Erstelle die Vorschau nach Änderungen erneut.</li><li>Wähle <b>PDF speichern</b> und gib im Windows-Dialog Dateiname und Speicherordner an.</li></ol><p class="help-detail">Wähle oben Deutsch oder Englisch. Die App merkt sich deine Auswahl.</p><p class="help-detail">Die App merkt sich Importordner und Speicherordner getrennt, auch nach einem Neustart.</p><p class="help-detail">Ziehe den Trenner oder fokussiere ihn und verwende die Pfeiltasten. Zeige auf einen Dateinamen oder fokussiere ihn mit Tab, um den vollständigen Namen zu lesen. Mit F11 schaltest du den Vollbildmodus um.</p><p class="help-detail">Seiten- und OCR-Text bleiben erhalten. Unterstützte Formularfelder werden in den Seiteninhalt übernommen. Verschlüsselte PDFs, XFA-Formulare und PDFs mit Signaturfeldern werden abgewiesen. Lesezeichen, dokumentweite Anhänge und interne Sprungziele werden nicht zusammengeführt.</p>',
    guideDocument: [
      '# PDF Kombinieren',
      '',
      '## Zweck',
      'PDF Kombinieren fügt lokale PDF-Dateien zu einer einzelnen Datei zusammen. Die Verarbeitung bleibt auf dem Windows-PC. Es ist kein Konto und kein Cloud-Dienst erforderlich.',
      '',
      '## Sprache',
      'Wähle oben Deutsch oder Englisch. Die App merkt sich deine Auswahl. Die Kurzanleitung folgt der ausgewählten Sprache.',
      '',
      '## Dateien hinzufügen und sortieren',
      'Ziehe mindestens zwei PDF-Dateien aus dem Explorer in die Ablage oder wähle Dateien auswählen. Die App prüft die Dateien und zeigt Seitenzahl und Dateigröße an. Die oberste Datei in der Liste steht im Ergebnis zuerst.',
      'Sortiere Einträge per Ziehen oder über die Pfeilschaltflächen. Entferne einen Eintrag über das ×-Symbol. Ein Klick auf einen Dateinamen springt in der Vorschau zum Anfang dieses Abschnitts.',
      '',
      '## Seiten bearbeiten',
      'Über Seiten bearbeiten kannst du am Anfang oder Ende einer Datei Originalseiten entfernen und Leerseiten einfügen. Mindestens eine Originalseite muss erhalten bleiben. Die Originaldatei wird nicht verändert. Leerseiten übernehmen Seitengröße, Ausschnitt und Drehung der angrenzenden Originalseite.',
      '',
      '## Vorschau und Speichern',
      'Wähle Vorschau erstellen, um das zusammengefügte Ergebnis zu prüfen. Nach Änderungen an Reihenfolge oder Seiten muss die Vorschau neu erstellt werden. Über PDF speichern wählst du den Zielnamen und Speicherort.',
      'Die App merkt sich Importordner und Speicherordner getrennt. F11 schaltet den Vollbildmodus um. Der Trenner zwischen Dateiliste und Vorschau lässt sich ziehen oder mit den Pfeiltasten verschieben.',
      '',
      '## Unterstützte Dokumente',
      'Seiteninhalt und OCR-Text bleiben erhalten. Unterstützte AcroForms werden in Seiteninhalt umgewandelt. Verschlüsselte PDFs, XFA-Formulare und PDFs mit Signaturfeldern werden abgewiesen. Lesezeichen, dokumentweite Anhänge und interne Sprungziele werden nicht zusammengeführt.',
      '',
      '## Datenschutz und Sicherheit',
      'PDF-Dateien werden lokal verarbeitet und nicht hochgeladen. Die App blockiert Netzwerkzugriffe ihres Fensters und verwendet einen isolierten Renderer ohne Node.js-Zugriff. Öffne nur Dateien aus Quellen, denen du vertraust.'
    ].join('\n'),
    errorWorker:'Die PDF-Verarbeitung wurde unerwartet beendet.', errorIpc:'Dieser Zugriff ist nicht zulässig.', errorAction:'Die Aktion ist fehlgeschlagen.',
    errorInvalidFiles:'Es wurden keine lokalen Dateien übergeben.',
    errorNotPdf:'Bitte eine PDF-Datei auswählen.', errorDuplicate:'Die Datei steht bereits in der Liste.',
    errorInaccessible:'Die Datei ist nicht zugänglich.', errorFileRead:'Die Datei konnte nicht gelesen werden.',
    errorInvalidHeader:'Die Datei hat keinen gültigen PDF-Kopf.',
    errorEncrypted:'Die PDF ist verschlüsselt. Bitte eine ungeschützte Kopie hinzufügen.',
    errorUnsupported:'Die PDF ist beschädigt oder verwendet ein nicht unterstütztes Format.',
    errorNoPages:'Die PDF enthält keine Seiten.', errorXfa:'XFA-Formulare werden nicht unterstützt.',
    errorSignature:'Die PDF enthält ein Signaturfeld. Bitte eine Kopie ohne Signaturfelder verwenden.',
    errorFlatten:'Die Formularfelder konnten nicht zuverlässig übernommen werden.',
    errorNeedTwo:'Bitte mindestens zwei PDF-Dateien aus der Liste auswählen.',
    errorChanged:'Die Datei wurde geändert. Bitte entfernen und erneut hinzufügen.',
    errorPages:'Gib ganze Seitenzahlen zwischen 0 und {limit} ein.',
    errorKeepOne:'Mindestens eine Originalseite muss in der Datei verbleiben.',
    errorTargetSource:'Als Ziel bitte einen anderen Namen oder Ordner als für die Quelldateien wählen.',
    errorTargetLink:'Die Zieldatei verweist auf eine Quelldatei.',
    errorSave:'Die Zieldatei konnte nicht gespeichert werden. Bitte Ordner und Schreibrechte prüfen.',
    errorMissingFile:'Die Datei steht nicht mehr in der Liste.',
    errorDestinationPdf:'Bitte einen Dateinamen mit der Endung .pdf wählen.',
    errorNoPreview:'Bitte zuerst eine Vorschau erstellen.',
    errorStartup:'Die Anwendung konnte nicht gestartet werden.',
    dialogPick:'PDF-Dateien auswählen', dialogSave:'Zusammengefügte PDF speichern',
    pdfFiles:'PDF-Dateien', pdfFile:'PDF-Datei',
    overwrite:'Diese PDF-Datei existiert bereits. Soll sie ersetzt werden?',
    cancelReplace:'Abbrechen', replace:'Ersetzen',
    importRememberError:'Der Importordner konnte für den nächsten Start nicht gespeichert werden.',
    saveRememberError:'Der Speicherordner konnte für den nächsten Start nicht gespeichert werden.'
  }
};

function translate(locale, key, values = {}) {
  const language = catalogs[locale] ? locale : 'en';
  let result = catalogs[language][key] || catalogs.en[key] || key;
  for (const [name, value] of Object.entries(values)) result = result.replaceAll('{' + name + '}', String(value));
  return result;
}

if (typeof module !== 'undefined') {
  module.exports = { catalogs, translate };
} else {
  const savedLanguage = (() => {
    try {
      const value = localStorage.getItem('pdf-combiner-language');
      if (value === 'de' || value === 'en') return value;
    } catch {}
    return navigator.language?.toLowerCase().startsWith('de') ? 'de' : 'en';
  })();

  let locale = savedLanguage;
  const apply = (next) => {
    locale = next === 'de' ? 'de' : 'en';
    try { localStorage.setItem('pdf-combiner-language', locale); } catch {}
    document.documentElement.lang = locale;
    document.title = translate(locale, 'appTitle');
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      element.textContent = translate(locale, element.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-html]').forEach((element) => {
      element.innerHTML = translate(locale, element.dataset.i18nHtml);
    });
    document.querySelectorAll('[data-i18n-aria-label]').forEach((element) => {
      element.setAttribute('aria-label', translate(locale, element.dataset.i18nAriaLabel));
    });
    document.querySelectorAll('[data-i18n-title]').forEach((element) => {
      element.title = translate(locale, element.dataset.i18nTitle);
    });
    const select = document.getElementById('language');
    if (select) select.value = locale;
    document.dispatchEvent(new CustomEvent('app-language-changed', { detail: locale }));
  };

  window.pdfI18n = {
    t: (key, values) => translate(locale, key, values),
    apply,
    get locale() { return locale; }
  };
  document.addEventListener('DOMContentLoaded', () => apply(locale), { once: true });
}
