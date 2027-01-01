const { app, BrowserWindow, dialog, ipcMain, Menu, session } = require('electron');
const { randomUUID } = require('node:crypto');
const { mkdtemp, realpath, rm, stat } = require('node:fs/promises');
const { rmSync } = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { Worker } = require('node:worker_threads');
const { setTimeout: delay } = require('node:timers/promises');
const { savePreview } = require('./save.cjs');
const { pageEdits } = require('./page-edits.cjs');
const { openDialogDirectories } = require('./dialog-directories.cjs');
const { translate: t } = require('./locales.js');

const indexPath = path.join(__dirname, 'index.html');
const indexUrl = pathToFileURL(indexPath).href;
const sources = new Map();
let window;
let scratch;
let preview;
let directories;
let locale = 'en';

function runPdfWorker(data) {
  const language = data.language || locale;
  return new Promise((resolve, reject) => {
    const worker = new Worker(path.join(__dirname, 'pdf-worker.cjs'), { workerData: data });
    worker.once('message', ({ result, error }) => error ? reject(new Error(error)) : resolve(result));
    worker.once('error', () => reject(new Error(t(language, 'errorWorker'))));
    worker.once('exit', () => {
      reject(new Error(t(language, 'errorWorker')));
    });
  });
}

function register(channel, action) {
  ipcMain.handle(channel, async (event, ...args) => {
    if (event.sender !== window?.webContents || event.senderFrame !== event.sender.mainFrame ||
        event.senderFrame.url !== indexUrl) {
      throw new Error(t(locale, 'errorIpc'));
    }
    try {
      return { ok: true, value: await action(...args) };
    } catch (error) {
      return { ok: false, message: error.message || t(locale, 'errorAction') };
    }
  });
}

function fileKey(filePath) {
  return process.platform === 'win32' ? filePath.toLowerCase() : filePath;
}

async function addFiles(filePaths) {
  if (!Array.isArray(filePaths)) throw new Error(t(locale, 'errorInvalidFiles'));
  const known = new Set([...sources.values()].map((source) => fileKey(source.path)));
  const pending = [];
  const errors = [];
  for (const candidate of filePaths) {
    if (typeof candidate !== 'string' || !path.isAbsolute(candidate)) continue;
    const name = path.basename(candidate);
    if (path.extname(candidate).toLowerCase() !== '.pdf') {
      errors.push(`${name}: ${t(locale, 'errorNotPdf')}`);
      continue;
    }
    try {
      const canonical = await realpath(candidate);
      const info = await stat(canonical);
      if (!info.isFile()) throw new Error();
      const key = fileKey(canonical);
      if (known.has(key)) {
        errors.push(`${name}: ${t(locale, 'errorDuplicate')}`);
        continue;
      }
      known.add(key);
      pending.push({ id: randomUUID(), path: canonical, name, size: info.size, directory: path.dirname(candidate) });
    } catch {
      errors.push(`${name}: ${t(locale, 'errorInaccessible')}`);
    }
  }

  const files = [];
  let importDirectory;
  if (pending.length) {
    const inspected = await runPdfWorker({ action: 'inspect', files: pending, language: locale });
    for (const { id, path: filePath, name, pages, size, digest, directory, error } of inspected) {
      if (error) {
        errors.push(`${name}: ${error}`);
        continue;
      }
      sources.set(id, { path: filePath, name, digest, pages });
      files.push({ id, name, pages, size });
      importDirectory ??= directory;
    }
  }
  if (importDirectory) {
    await directories.remember('import', importDirectory).catch(() => {
      errors.push(t(locale, 'importRememberError'));
    });
  }
  return { files, errors };
}

async function discardPreview() {
  const old = preview;
  preview = null;
  if (old) await rm(old.path, { force: true }).catch(() => {});
}

const pdfViewerUrl = 'chrome-extension://mhjfbmdgcfjbbpaeojofohoefgiehjai/index.html';

async function controlPreview(page, fragment) {
  const current = preview;
  if (!current || !Number.isSafeInteger(page) || page < 1 || page > current.pageCount ||
      (fragment !== undefined && !/^#[a-z0-9=&-]{1,150}$/i.test(fragment))) return false;
  const documentUrl = pathToFileURL(current.path).href;
  const expectedUrl = fragment ? documentUrl + fragment : documentUrl;
  const deadline = Date.now() + (fragment ? 12000 : 3500);

  while (preview === current && window && !window.isDestroyed()) {
    const frames = window.webContents.mainFrame.framesInSubtree;
    for (const frame of frames) {
      if (frame.url !== pdfViewerUrl) continue;
      try {
        // Electron ships a pinned Chromium PDF viewer. Keep its internal API behind this adapter.
        const result = await frame.executeJavaScript(`(() => {
          const viewer = document.querySelector('pdf-viewer');
          if (!viewer?.originalUrl) return 'loading';
          const url = ${fragment ? "viewer.originalUrl" : "viewer.originalUrl.split('#')[0]"};
          if (url !== ${JSON.stringify(expectedUrl)}) return 'unrelated';
          const viewport = viewer.viewport || viewer.viewport_;
          if (viewer.loadState_ === 'failed') return 'unsupported';
          if (viewer.loadState_ !== 'success' || !viewport?.getDocumentDimensions?.()) return 'loading';
          if (!${Boolean(fragment)}) {
            if (typeof viewport.goToPage !== 'function') return 'unsupported';
            viewport.goToPage(${page - 1});
          }
          return 'done';
        })()`);
        if (result === 'done') return true;
        if (result === 'unsupported') return false;
      } catch {
        // The viewer frame can be replaced or destroyed during navigation.
      }
    }
    if (Date.now() >= deadline) break;
    await delay(70);
  }
  return false;
}

function registerActions() {
  register('files:pick', async () => {
    const result = await dialog.showOpenDialog(window, {
      title: t(locale, 'dialogPick'),
      defaultPath: await directories.get('import'),
      properties: ['openFile', 'multiSelections', 'dontAddToRecent'],
      filters: [{ name: t(locale, 'pdfFiles'), extensions: ['pdf'] }]
    });
    return result.canceled ? { files: [], errors: [] } : addFiles(result.filePaths);
  });
  register('files:drop', addFiles);
  register('files:remove', (id) => sources.delete(id));
  register('files:edit-pages', async (id, input) => {
    const source = sources.get(id);
    if (!source) throw new Error(t(locale, 'errorMissingFile'));
    const edits = pageEdits(source.pages, input, locale);
    source.edits = edits;
    await discardPreview();
    return edits;
  });
  register('preview:discard', discardPreview);
  register('preview:create', async (ids) => {
    if (!Array.isArray(ids) || ids.length < 2 || new Set(ids).size !== ids.length ||
        ids.some((id) => !sources.has(id))) {
      throw new Error(t(locale, 'errorNeedTwo'));
    }
    await discardPreview();
    const ordered = ids.map((id) => sources.get(id));
    const destination = path.join(scratch, `pdf-preview-${randomUUID()}.pdf`);
    try {
      const { pageCount, starts } = await runPdfWorker({ action: 'merge', sources: ordered, destination, language: locale });
      preview = { path: destination, pageCount, paths: ordered.map((source) => source.path) };
      return { pageCount, starts, url: pathToFileURL(destination).href };
    } catch (error) {
      await rm(destination, { force: true }).catch(() => {});
      throw error;
    }
  });
  register('preview:scroll', (page) => controlPreview(page));
  register('preview:wait', (page, fragment) => controlPreview(page, fragment));
  register('preview:save', async () => {
    const current = preview;
    if (!current) throw new Error(t(locale, 'errorNoPreview'));
    const result = await dialog.showSaveDialog(window, {
      title: t(locale, 'dialogSave'),
      defaultPath: path.join((await directories.get('save')) || app.getPath('documents'), 'Zusammengefuegt.pdf'),
      properties: ['showOverwriteConfirmation', 'dontAddToRecent'],
      filters: [{ name: t(locale, 'pdfFile'), extensions: ['pdf'] }]
    });
    if (result.canceled || !result.filePath) return null;
    const extension = path.extname(result.filePath);
    if (extension && extension.toLowerCase() !== '.pdf') {
      throw new Error(t(locale, 'errorDestinationPdf'));
    }
    const destination = extension ? result.filePath : result.filePath + '.pdf';
    if (!extension && await stat(destination).then(() => true, (error) => {
      if (error.code === 'ENOENT') return false;
      throw error;
    })) {
      const confirmation = await dialog.showMessageBox(window, {
        type: 'warning',
        message: t(locale, 'overwrite'),
        detail: destination,
        buttons: [t(locale, 'cancelReplace'), t(locale, 'replace')],
        defaultId: 0,
        cancelId: 0
      });
      if (confirmation.response !== 1) return null;
    }
    await savePreview(current.path, destination, [...current.paths, ...[...sources.values()].map((source) => source.path)], locale);
    const directory = path.dirname(destination);
    let warning;
    await directories.remember('save', directory).catch(() => {
      warning = t(locale, 'saveRememberError');
    });
    return { name: path.basename(destination), directory, warning };
  });
  register('app:version', () => app.getVersion());
  register('app:set-language', (value) => {
    if (value !== 'de' && value !== 'en') throw new Error('Unsupported language.');
    locale = value;
    return locale;
  });
}

async function createWindow() {
  window = new BrowserWindow({
    title: 'PDF Kombinieren',
    width: 1220,
    height: 850,
    minWidth: 760,
    minHeight: 680,
    backgroundColor: '#f4f6f2',
    icon: path.join(__dirname, '../assets/app.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      plugins: true,
      spellcheck: false
    }
  });
  window.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown' || input.key !== 'F11' ||
        input.alt || input.control || input.meta || input.shift) return;
    event.preventDefault();
    if (!input.isAutoRepeat) window.setFullScreen(!window.isFullScreen());
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event) => event.preventDefault());
  window.webContents.on('will-attach-webview', (event) => event.preventDefault());
  await window.loadFile(indexPath);
}

app.whenReady().then(async () => {
  locale = app.getLocale().toLowerCase().startsWith('de') ? 'de' : 'en';
  directories = await openDialogDirectories(app.getPath('userData'));
  scratch = await mkdtemp(path.join(app.getPath('temp'), 'pdf-kombinieren-'));
  Menu.setApplicationMenu(null);
  session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
  session.defaultSession.setPermissionCheckHandler(() => false);
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*'] },
    (_details, callback) => callback({ cancel: true }));
  session.defaultSession.on('will-download', (event) => event.preventDefault());
  registerActions();
  await createWindow();
}).catch(() => {
  dialog.showErrorBox(t(locale, 'appName'), t(locale, 'errorStartup'));
  app.quit();
});

app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => {
  if (scratch) {
    try {
      rmSync(scratch, { recursive: true, force: true });
    } catch {
      // A closing PDF viewer may still hold a temporary file on Windows.
    }
  }
});
