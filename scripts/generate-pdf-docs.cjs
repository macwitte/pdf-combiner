const fs = require('node:fs/promises');
const path = require('node:path');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const { catalogs } = require('../src/locales.js');

const root = path.dirname(__dirname);
const source = path.join(root, 'docs', 'USER_GUIDE.md');
const output = path.join(root, 'dist', 'PDF-Kombinieren-Dokumentation.pdf');
const pageWidth = 595.28;
const pageHeight = 841.89;
const left = 54;
const right = 54;
const top = 58;
const bottom = 54;

function plainText(value) {
  return value
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1');
}

function wrap(text, font, size, width) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(candidate, size) > width) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

async function main() {
  const markdown = await fs.readFile(source, 'utf8');
  const pdf = await PDFDocument.create();
  pdf.setTitle('PDF Kombinieren - Benutzerhandbuch');
  pdf.setAuthor('PDF Kombinieren');
  pdf.setSubject('Bedienung, unterstützte PDF-Formate und Datenschutz');
  pdf.setCreator('PDF Kombinieren release documentation generator');

  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const pages = [];
  let page;
  let y;

  function addPage() {
    page = pdf.addPage([pageWidth, pageHeight]);
    pages.push(page);
    page.drawText('PDF Kombinieren', {
      x: left, y: pageHeight - 33, size: 9, font: bold, color: rgb(0.13, 0.36, 0.26)
    });
    page.drawLine({
      start: { x: left, y: pageHeight - 42 },
      end: { x: pageWidth - right, y: pageHeight - 42 },
      thickness: 0.7,
      color: rgb(0.84, 0.88, 0.85)
    });
    y = pageHeight - top;
  }

  function drawParagraph(text, { size = 10.5, font = regular, color = rgb(0.12, 0.16, 0.13), gap = 5, indent = 0 } = {}) {
    const maxWidth = pageWidth - left - right - indent;
    const lines = wrap(text, font, size, maxWidth);
    const lineHeight = size * 1.42;
    for (const line of lines) {
      if (y - lineHeight < bottom) addPage();
      page.drawText(line, { x: left + indent, y: y - size, size, font, color });
      y -= lineHeight;
    }
    y -= gap;
  }

  addPage();
  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) {
      y -= 3;
      continue;
    }
    if (line.startsWith('# ')) {
      drawParagraph(plainText(line.slice(2)), {
        size: 22, font: bold, color: rgb(0.10, 0.27, 0.19), gap: 12
      });
    } else if (line.startsWith('## ')) {
      drawParagraph(plainText(line.slice(3)), {
        size: 14, font: bold, color: rgb(0.13, 0.36, 0.26), gap: 6
      });
    } else {
      const bullet = line.match(/^[-*] (.*)$/);
      drawParagraph(plainText(bullet ? `-  ${bullet[1]}` : line), {
        size: 10.5, indent: bullet ? 8 : 0, gap: 4
      });
    }
    }
  }

  pages.forEach((current, index) => {
    current.drawLine({
      start: { x: left, y: 38 },
      end: { x: pageWidth - right, y: 38 },
      thickness: 0.7,
      color: rgb(0.84, 0.88, 0.85)
    });
    current.drawText(`Seite ${index + 1} von ${pages.length}`, {
      x: pageWidth - right - 70,
      y: 23,
      size: 8,
      font: regular,
      color: rgb(0.33, 0.40, 0.35)
    });
  });

  await fs.mkdir(path.dirname(output), { recursive: true });
  await fs.writeFile(output, await pdf.save());
  console.log(`Bilingual PDF guide created: ${output}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
