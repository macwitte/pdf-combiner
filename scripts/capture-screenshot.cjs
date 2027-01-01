const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

(async () => {
  const output = path.resolve(process.argv[2] || 'app-screenshot.png');
  const locale = process.argv[3] === 'de' ? 'de' : 'en';
  const endpoint = 'http://127.0.0.1:9222';
  let browser;
  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      browser = await chromium.connectOverCDP(endpoint, { timeout: 1000 });
      break;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
  if (!browser) throw new Error('Electron did not open its debug endpoint.');
  try {
    const pages = browser.contexts().flatMap((context) => context.pages());
    const page = pages.find((candidate) => candidate.url().startsWith('file://'));
    if (!page) throw new Error('The app window was not found.');
    await page.waitForFunction(() => Boolean(window.pdfI18n && window.pdfApp));
    await page.evaluate(async (language) => {
      window.pdfI18n.apply(language);
      await window.pdfApp.setLanguage(language);
    }, locale);
    await fs.mkdir(path.dirname(output), { recursive: true });
    await page.screenshot({ path: output, fullPage: false });
    console.log(`Captured ${locale} app screenshot: ${output}`);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
