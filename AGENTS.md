# Repository instructions for AI coding agents

## Project and workflow

- This repository is a local-first Windows 11 Electron app. Preserve the offline workflow and the existing .NET-free Node/Electron build unless the user asks for an architecture change.
- Read `README.md`, `SECURITY.md`, and `docs/RELEASE_PROCESS.md` before changing security or release behavior.
- Keep the existing compact structure: application code in `src/`, tests in `tests/`, build/release utilities in `scripts/`, and human documentation in `docs/`.
- Use the lockfile. After a dependency change, update `package-lock.json` in the same change and review the dependency/license impact.

## Electron security

- Keep `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, the restrictive CSP, navigation/window-open denials, disabled network access, and IPC sender/frame checks.
- Do not expose `ipcRenderer`, Node APIs, arbitrary filesystem operations, shell execution, or unrestricted IPC channels to the renderer.
- Validate IPC inputs in the main process. Do not trust UI validation.
- Treat imported PDFs as untrusted input. Never upload user documents, add telemetry, or open arbitrary external content.
- Add a security regression test for any fix that changes file validation, IPC, PDF processing, or save behavior.

## Validation

- Use `npm ci` for clean installs.
- Run `npm test`, `npm audit --audit-level=moderate`, and the Windows build for relevant code changes.
- Resolve security findings before release. Do not suppress or silently accept an audit result. Document a justified exception and obtain the repository owner's approval first.
- Check generated installers, SBOM, license report, license texts, and PDF documentation before calling a release complete.

## Commits, pushes, and releases

- Keep changes scoped to the user's request. Do not rewrite history or overwrite unrelated user work.
- For a requested release, follow `docs/RELEASE_PROCESS.md`: align package and lockfile versions, commit and push the approved branch, wait for CI, then push the matching `v<version>` tag.
- A release is complete only after the tag workflow succeeds and the GitHub Release contains the installer, checksum, SBOM, license information, and PDF guide.
- Report the exact commit/release links, validation results, resolved findings, and any remaining blockers. Do not claim a push, build, scan, or release succeeded without checking its result.
