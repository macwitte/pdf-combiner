const { createHash } = require('node:crypto');
const { readFile, writeFile } = require('node:fs/promises');
const { EncryptedPDFError, PDFDict, PDFDocument, PDFName, PDFSignature } = require('pdf-lib');

const { pageEdits } = require('./page-edits.cjs');
const { translate: t } = require('./locales.js');
const name = PDFName.of;

function appendBlankPages(output, count, reference) {
  if (count === 0) return;
  const { width, height } = reference.getSize();
  const media = reference.getMediaBox();
  const crop = reference.getCropBox();
  const rotation = reference.getRotation();
  const userUnit = reference.node.lookup(name('UserUnit'));
  for (let i = 0; i < count; i++) {
    const page = output.addPage([width, height]);
    page.setMediaBox(media.x, media.y, media.width, media.height);
    page.setCropBox(crop.x, crop.y, crop.width, crop.height);
    page.setRotation(rotation);
    if (userUnit) page.node.set(name('UserUnit'), userUnit);
  }
}

async function loadSource(filePath, locale = 'de') {
  let bytes;
  try {
    bytes = await readFile(filePath);
  } catch {
    throw new Error(t(locale, 'errorFileRead'));
  }
  if (!/%PDF-\d\.\d/.test(bytes.subarray(0, 1024).toString('latin1'))) {
    throw new Error(t(locale, 'errorInvalidHeader'));
  }

  let document;
  try {
    document = await PDFDocument.load(bytes, { updateMetadata: false, throwOnInvalidObject: true });
  } catch (error) {
    if (error instanceof EncryptedPDFError) {
      throw new Error(t(locale, 'errorEncrypted'));
    }
    throw new Error(t(locale, 'errorUnsupported'));
  }
  const pages = document.getPageCount();
  if (!pages) throw new Error(t(locale, 'errorNoPages'));
  const digest = createHash('sha256').update(bytes).digest('hex');
  return { document, pages, digest };
}

function prepareForms(document) {
  const acroForm = document.catalog.lookupMaybe(name('AcroForm'), PDFDict);
  if (!acroForm) return;
  if (acroForm.has(name('XFA'))) {
    throw new Error(t(locale, 'errorXfa'));
  }
  const form = document.getForm();
  const fields = form.getFields();
  if (fields.some((field) => field instanceof PDFSignature)) {
    throw new Error(t(locale, 'errorSignature'));
  }
  if (fields.length === 0) return;
  try {
    form.flatten();
  } catch {
    throw new Error(t(locale, 'errorFlatten'));
  }
}

async function inspectPdf(filePath, locale = 'de') {
  const { document, pages, digest } = await loadSource(filePath, locale);
  prepareForms(document);
  return { pages, digest };
}

async function mergePdfs(sources, outputPath, locale = 'de') {
  if (sources.length < 2) throw new Error(t(locale, 'errorNeedTwo'));
  const output = await PDFDocument.create();
  let pageCount = 0;
  const starts = [];
  for (const source of sources) {
    try {
      const { document, pages, digest } = await loadSource(source.path, locale);
      if (digest !== source.digest) {
        throw new Error(t(locale, 'errorChanged'));
      }
      prepareForms(document);
      const edits = pageEdits(pages, source.edits, locale);
      const kept = document.getPageIndices().slice(edits.trimStart, pages - edits.trimEnd);
      const copied = await output.copyPages(document, kept);
      starts.push(pageCount + 1);
      appendBlankPages(output, edits.blankStart, copied[0]);
      for (const page of copied) output.addPage(page);
      appendBlankPages(output, edits.blankEnd, copied.at(-1));
      pageCount += edits.total;
    } catch (error) {
      throw new Error(`${source.name}: ${error.message}`);
    }
  }
  output.setProducer('PDF Kombinieren');
  const bytes = await output.save();
  await writeFile(outputPath, bytes, { flag: 'wx' });
  return { pageCount, starts };
}

module.exports = { inspectPdf, mergePdfs };
