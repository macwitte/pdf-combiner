# PDF Combiner

A local-first PDF merge application for Windows 11, built with Electron. PDF files stay on the user's computer. The interface and in-app guide are available in English and German; the selected language is remembered.

## Screenshots

![PDF Combiner in English](docs/images/pdf-combiner-en.png)

![PDF Kombinieren in German](docs/images/pdf-combiner-de.png)

## Features

- Add PDF files by drag and drop or file picker, then reorder them.
- Remove original pages from either end of a file and insert blank pages.
- Preview the merged document before saving.
- Remember import and save folders separately.
- Preserve page content, text, OCR text, page size, crop and rotation where supported.
- Reject encrypted PDFs, XFA forms and PDFs with signature fields.

See the [user guide](docs/USER_GUIDE.md) for the full feature and format description. The quick guide in the app and the release PDF are available in both languages.

## Development

Requirements: Windows 11 x64, Node.js 22.12 or newer, npm, and Inno Setup 6.3 or newer.

```powershell
npm ci
npm test
npm run security:audit
npm start
```

Build the Windows installer:

```powershell
$env:PDF_ISCC = 'C:\Path\to\Inno Setup 6\ISCC.exe'
npm run build:win
```

The installer and its SHA-256 checksum are written to `dist/`. The `PDF_ELECTRON_DIST` environment variable can point to an existing Windows x64 Electron distribution of the exact pinned version.

## CI, security and releases

Pull requests and pushes to `main` run Windows tests, an npm advisory audit, the installer build, SBOM generation, license reporting, and PDF guide generation. Dependabot checks npm packages and GitHub Actions weekly.

A tag matching the package version, such as `v1.2.0`, runs the release workflow and publishes the installer, checksum, SPDX SBOM, third-party license report and texts, and the bilingual PDF guide as a GitHub Release.

Read [AGENTS.md](AGENTS.md), [SECURITY.md](SECURITY.md), and [docs/RELEASE_PROCESS.md](docs/RELEASE_PROCESS.md) for contributor and release guidance.

## License

This repository's original code is provided under the [MIT License](LICENSE). Third-party components remain subject to their own license terms; see the license files included with each release.
