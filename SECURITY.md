# Security policy

## Reporting a vulnerability

Do not report security vulnerabilities in public issues or pull requests. Use the **Report a vulnerability** option on this repository's GitHub Security page to send a private report. If that option is unavailable, contact the repository owner privately through GitHub.

Include affected versions, prerequisites, impact, and a reproducible description. Do not attach real personal documents or confidential PDFs.

Reports are reviewed privately. Coordinate disclosure and releases with the repository owner after a fix is available.

## Security model

PDF Combiner processes documents locally and does not upload them. The Electron renderer uses context isolation, sandboxing, disabled Node integration, restrictive content security policy, checked IPC sender/frame identity, blocked navigation and network requests, and denied permission requests. Imported PDFs are untrusted input.
