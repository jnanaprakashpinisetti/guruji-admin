# Quality Assurance Report

Date: 16 December 2026

## Executed checks

| Check | Result | Evidence / notes |
|---|---|---|
| Uploaded source ZIP extraction | PASS | 246 archive entries extracted and integrated. |
| Complete project assembly | PASS | Root Vite/Firebase configuration, package files, public assets and full `src` tree retained. |
| Relative import path scan | PASS | No missing relative imports found in source files. |
| JavaScript syntax | PASS | All `.js` files passed `node --check`. |
| JSX/JS parser pass | PASS (syntax only) | TypeScript compiler parsed all `.jsx` and `.js` files with `--noEmit`; zero TS1xxx syntax diagnostics. |
| JSON configuration validation | PASS | `package.json`, `package-lock.json`, `firebase.json`, and database rules JSON parsed successfully. |
| Dependency installation | BLOCKED | `npm ci --ignore-scripts --no-audit --no-fund` timed out in this environment. Node runtime is 22.16.0; locked Firebase packages declare Node >=24.12.0. |
| Production Vite build | NOT RUN | Vite executable was not installed because dependency installation timed out. |
| ESLint | NOT RUN | Dependencies were incomplete; no reliable lint run was possible. |
| Live Firebase Auth / RTDB | NOT RUN | No live Firebase credentials or database access supplied for this execution. |
| Camera scan / mobile share | NOT RUN | Requires a browser with camera permissions and a physical/mobile device. |

## Important remaining external verification
1. Install Node.js 24.12+ and run `npm ci`.
2. Run `npm run lint` and `npm run build`; fix any environment-specific findings before deployment.
3. Back up the live Realtime Database and current rules before merging `database.rules.admin-template.json`.
4. Test the rule matrix in Firebase Emulator or a staging database; do not publish the template as the entire ruleset.
5. Verify Super Admin bootstrap/login with the actual Auth UID and deployed rules.
6. Confirm the Darshana data model and business rule before implementing automatic record-linked QR issuance.

No live Firebase operation or production build is claimed as passed in this report.
