const { chromium } = require('playwright');
const path = require('node:path');

(async () => {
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
  if (!browser) throw new Error('Electron hat den Debug-Endpunkt nicht geöffnet.');
  try {
    const pages = browser.contexts().flatMap((context) => context.pages());
    const page = pages.find((candidate) => candidate.url().startsWith('file://'));
    if (!page) throw new Error('Das App-Fenster wurde nicht gefunden.');
    await page.waitForLoadState('domcontentloaded');
    await page.screenshot({ path: path.resolve(process.argv[2]), fullPage: false });
    console.log('App-Screenshot gespeichert.');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
