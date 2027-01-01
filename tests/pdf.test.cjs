const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const { mkdtemp, readFile, rm, writeFile, link } = require('node:fs/promises');
const { test } = require('node:test');
const { decodePDFRawStream, PDFDocument, PDFName, PDFRawStream, StandardFonts, degrees } = require('pdf-lib');
const { inspectPdf, mergePdfs } = require('../src/pdf.cjs');
const { savePreview } = require('../src/save.cjs');

async function fixture(t) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'pdf-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return (name) => path.join(dir, name);
}

async function makePdf(file, labels, rotation = 0) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (const label of labels) {
    const page = doc.addPage([310, 420]);
    page.setRotation(degrees(rotation));
    page.drawText(label, { x: 28, y: 360, font, size: 18 });
  }
  await writeFile(file, await doc.save());
}

async function source(file) {
  return { path: file, name: path.basename(file), ...await inspectPdf(file) };
}

test('copies text streams, font resources, page sizes and order', async (t) => {
  const temp = await fixture(t);
  await makePdf(temp('eins.pdf'), ['Eins', 'Zwei']);
  await makePdf(temp('zwei.pdf'), ['Grüße'], 90);
  const merged = temp('vorschau.pdf');
  const result = await mergePdfs([await source(temp('zwei.pdf')), await source(temp('eins.pdf'))], merged);
  assert.equal(result.pageCount, 3);
  const document = await PDFDocument.load(await readFile(merged));
  assert.deepEqual(document.getPages().map((p) => p.getRotation().angle), [90, 0, 0]);
  for (const [i, text] of ['Grüße', 'Eins', 'Zwei'].entries()) {
    const page = document.getPage(i);
    assert.deepEqual(page.getSize(), { width: 310, height: 420 });
    const fontObject = page.node.Resources().lookup(PDFName.of('Font'));
    assert.equal(fontObject.keys().length, 1);
    const streams = page.node.Contents();
    const bytes = decodePDFRawStream(streams.lookup(0, PDFRawStream)).decode();
    const operators = Buffer.from(bytes).toString('ascii');
    assert.ok(operators.includes(`<${Buffer.from(text, 'latin1').toString('hex').toUpperCase()}> Tj`));
  }
});

test('rejects invalid PDFs and files changed after inspection', async (t) => {
  const temp = await fixture(t);
  await writeFile(temp('kaputt.pdf'), 'kein PDF');
  await assert.rejects(inspectPdf(temp('kaputt.pdf')), /gültigen PDF-Kopf/);
  await makePdf(temp('eins.pdf'), ['Eins']);
  await makePdf(temp('zwei.pdf'), ['Zwei']);
  const entries = [await source(temp('eins.pdf')), await source(temp('zwei.pdf'))];
  await makePdf(temp('zwei.pdf'), ['Andere Fassung']);
  await assert.rejects(mergePdfs(entries, temp('vorschau.pdf')), /zwei.pdf: Die Datei wurde geändert/);
  await assert.rejects(readFile(temp('vorschau.pdf')), { code: 'ENOENT' });
});

test('publishes the exact preview bytes and protects source files and hard links', async (t) => {
  const temp = await fixture(t);
  const preview = temp('vorschau.pdf');
  const input = temp('quelle.pdf');
  const target = temp('ziel.pdf');
  await makePdf(preview, ['Vorschau']);
  await makePdf(input, ['Quelle']);
  const original = await readFile(input);
  await writeFile(target, 'altes Ergebnis');
  await savePreview(preview, target, [input]);
  assert.deepEqual(await readFile(target), await readFile(preview));
  await assert.rejects(savePreview(preview, input, [input]), /Quelldatei/);
  const alias = temp('alias.pdf');
  await link(input, alias);
  await assert.rejects(savePreview(preview, alias, [input]), /Quelldatei/);
  assert.deepEqual(await readFile(input), original);
});

test('flattens supported filled forms before copying pages', async (t) => {
  const temp = await fixture(t);
  const doc = await PDFDocument.create();
  const page = doc.addPage();
  const text = doc.getForm().createTextField('name');
  text.addToPage(page, { x: 20, y: 100, width: 180, height: 20 });
  text.setText('Formularwert');
  await writeFile(temp('formular.pdf'), await doc.save());
  await makePdf(temp('zweite.pdf'), ['Zweite PDF']);
  await mergePdfs([await source(temp('formular.pdf')), await source(temp('zweite.pdf'))], temp('fertig.pdf'));
  const merged = await PDFDocument.load(await readFile(temp('fertig.pdf')));
  assert.equal(merged.getForm().getFields().length, 0);
  assert.ok(merged.getPage(0).node.Contents());
});

test('trims and pads both ends, preserves page geometry, and reports segment starts', async (t) => {
  const temp = await fixture(t);
  const draft = await PDFDocument.create();
  for (const [label, size] of [['Cut start', [100, 150]], ['Keep', [310, 420]], ['Cut end', [600, 500]]]) {
    const page = draft.addPage(size);
    page.drawText(label, { x: 10, y: 20 });
    if (label === 'Keep') {
      page.setCropBox(9, 11, 270, 390);
      page.setRotation(degrees(90));
    }
  }
  await writeFile(temp('first.pdf'), await draft.save());
  await makePdf(temp('second.pdf'), ['Next']);
  const first = await source(temp('first.pdf'));
  const second = await source(temp('second.pdf'));
  const bad = { ...first, edits: { trimStart: 2, trimEnd: 1 } };
  await assert.rejects(mergePdfs([bad, second], temp('bad.pdf')), /Mindestens eine Originalseite/);
  const edits = { trimStart: 1, trimEnd: 1, blankStart: 2, blankEnd: 1 };
  const merged = temp('merged.pdf');
  assert.deepEqual(await mergePdfs([{ ...first, edits }, second], merged), { pageCount: 5, starts: [1, 5] });
  const document = await PDFDocument.load(await readFile(merged));
  const pages = document.getPages();
  for (const i of [0, 1, 3]) {
    assert.equal(pages[i].node.Contents(), undefined);
    assert.deepEqual(pages[i].getCropBox(), pages[2].getCropBox());
    assert.equal(pages[i].getRotation().angle, 90);
  }
  assert.ok(pages[2].node.Contents());
  assert.ok(pages[4].node.Contents());
  assert.equal((await inspectPdf(temp('first.pdf'))).pages, 3);
});
