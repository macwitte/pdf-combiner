const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.dirname(__dirname);
const appPackage = require('../package.json');
const electronDirectory = path.resolve(process.env.PDF_ELECTRON_DIST || path.join(root, 'node_modules/electron/dist'));
const compiler = process.env.PDF_ISCC || 'ISCC.exe';
const resourceEditor = process.env.PDF_RCEDIT;
const dist = path.join(root, 'dist');
const installerName = `PDF-Kombinieren-${appPackage.version}-x64-Setup.exe`;

function run(program, args) {
  const result = spawnSync(program, args, { cwd: root, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${program} meldet Exit-Code ${result.status}.`);
}

function stageRuntime(staging) {
  const version = fs.readFileSync(path.join(electronDirectory, 'version'), 'utf8').trim();
  if (version !== appPackage.devDependencies.electron) {
    throw new Error(`Electron ${appPackage.devDependencies.electron} wird für diesen Build benötigt.`);
  }

  const executable = fs.openSync(path.join(electronDirectory, 'electron.exe'), 'r');
  const header = Buffer.alloc(64);
  try {
    fs.readSync(executable, header, 0, header.length, 0);
    const peOffset = header.readUInt32LE(0x3c);
    fs.readSync(executable, header, 0, 6, peOffset);
  } finally {
    fs.closeSync(executable);
  }
  if (header.readUInt16LE(4) !== 0x8664) {
    throw new Error('Für diesen Installer wird ein Electron-Build für Windows x64 benötigt.');
  }

  fs.cpSync(electronDirectory, staging, { recursive: true });
  const appExecutable = path.join(staging, 'PDF-Kombinieren.exe');
  fs.renameSync(path.join(staging, 'electron.exe'), appExecutable);
  fs.rmSync(path.join(staging, 'resources/default_app.asar'), { force: true });
  const icon = path.join(root, 'assets/app.ico');
  if (resourceEditor) {
    run(resourceEditor, [
      appExecutable,
      '--set-icon', icon,
      '--set-file-version', appPackage.version,
      '--set-product-version', appPackage.version,
      '--set-version-string', 'ProductName', 'PDF Kombinieren',
      '--set-version-string', 'FileDescription', 'PDF Kombinieren',
      '--set-version-string', 'OriginalFilename', 'PDF-Kombinieren.exe'
    ]);
  }

  const appDirectory = path.join(staging, 'resources/app');
  fs.mkdirSync(appDirectory, { recursive: true });
  for (const entry of ['src', 'assets', 'package.json']) {
    fs.cpSync(path.join(root, entry), path.join(appDirectory, entry), { recursive: true });
  }

  // This self-contained distribution of pdf-lib includes its runtime dependencies.
  const pdfDirectory = path.dirname(require.resolve('pdf-lib/package.json'));
  const bundledLibrary = path.join(appDirectory, 'node_modules/pdf-lib');
  fs.mkdirSync(bundledLibrary, { recursive: true });
  fs.copyFileSync(path.join(pdfDirectory, 'dist/pdf-lib.min.js'), path.join(bundledLibrary, 'index.js'));
  fs.copyFileSync(path.join(pdfDirectory, 'LICENSE.md'), path.join(bundledLibrary, 'LICENSE.md'));
}

function build() {
  if (process.platform !== 'win32') throw new Error('Bitte den Windows-Installer unter Windows bauen.');
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'pdf-kombinieren-build-'));
  const staging = path.join(temporary, 'runtime');
  const output = path.join(temporary, 'output');
  try {
    stageRuntime(staging);
    fs.mkdirSync(output);
    run(compiler, [
      `/DAppVersion=${appPackage.version}`,
      `/DAppSource=${staging}`,
      `/O${output}`,
      path.join(root, 'installer/setup.iss')
    ]);
    fs.mkdirSync(dist, { recursive: true });
    const installer = path.join(dist, installerName);
    fs.copyFileSync(path.join(output, installerName), installer);
    const digest = createHash('sha256').update(fs.readFileSync(installer)).digest('hex');
    fs.writeFileSync(installer + '.sha256', `${digest}  ${installerName}\n`);
    console.log(`\n${installer}\nSHA-256 ${digest}`);
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
}

try {
  build();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
