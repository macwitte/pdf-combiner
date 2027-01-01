# Release process for maintainers and coding agents

## Prepare changes

1. Inspect the branch, working tree and current changes. Preserve unrelated work.
2. Read `AGENTS.md`, `SECURITY.md` and this document before changing release or security behavior.
3. Use `npm ci`. Change dependencies only when needed and update `package-lock.json` in the same commit.
4. Reproduce and fix security findings. Findings block a release. Do not suppress or accept a finding silently. Document a justified exception and obtain the repository owner's approval first.
5. Run `npm test`, `npm run security:audit`, and the Windows installer build. Inspect the outputs and test the installer.
6. For a release, set the same SemVer version in `package.json` and `package-lock.json`. Do not tag unfinished changes.

## Push, build and release

1. Commit scoped changes with a clear message and push the approved branch.
2. Pull requests and pushes to `main` run the Windows CI workflow. Fix failed tests, audit findings and build errors.
3. After CI succeeds, push the tag `v<package.json-version>`, for example `v1.2.0`. The tag must match the package version exactly.
4. The tag workflow tests and audits the code, builds the Windows x64 installer, and generates the SBOM, license report, license texts and bilingual PDF user guide.
5. The workflow publishes a GitHub Release containing the installer, checksum, SPDX SBOM, license information and PDF guide.
6. Verify the release page and all attached files. Report the build and release links, validation results, resolved findings and any remaining blockers.

## Release outputs

The workflow creates these files under `dist/`:

- `PDF-Kombinieren-<version>-x64-Setup.exe`
- `PDF-Kombinieren-<version>-x64-Setup.exe.sha256`
- `SBOM.spdx.json`
- `THIRD_PARTY_LICENSES.json`
- `licenses/` with detected license texts and Electron/Chromium notices
- `PDF-Kombinieren-Dokumentation.pdf` in English and German

The installer is not code-signed. Do not claim a signature or integrity check unless it was actually performed.
