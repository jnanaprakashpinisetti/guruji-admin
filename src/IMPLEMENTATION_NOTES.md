# Guruji Admin source update — implementation notes

## What was present in the uploaded archive

The supplied archive contained the `src/` directory only (243 ZIP entries). It did not include the project-root `package.json`, Vite configuration, `index.html`, lockfile, `.env`, `public/` directory, or the deployed Firebase Realtime Database Rules. The supplied source contains an Admin page, authentication provider, username login, role/permission helpers, generic QR tools, and a navigation configuration. Several business pages (including Employees and all Darshana pages) are explicit “under development” placeholders.

This package preserves every supplied source file and includes the changes below. It is a complete replacement for the uploaded `src/` directory, not a complete replacement for project-root files that were not supplied.

## Changes in this source update

- Added a one-time bootstrap path for the designated first Super Admin, controlled by `VITE_BOOTSTRAP_SUPER_ADMIN_EMAIL`.
- The bootstrap path uses the signed-in Firebase Auth UID, refuses to run for a different email, refuses to run after a Super Admin already exists, and reserves a one-time bootstrap claim in Realtime Database.
- Login explicitly refreshes the application profile after a successful bootstrap to avoid the Firebase Auth state callback racing the profile write.
- A missing user profile no longer immediately signs the Firebase user out. The user remains unauthorised and sees an actionable profile-link/bootstrap error; no private app route is granted.
- Ordinary user creation and role updates cannot assign `SUPER_ADMIN`. Only the one-time bootstrap path can create the initial Super Admin.
- Super Admin has no reporting superior; the Admin form disables the superior field for that role.
- Removed Access Starts from the Admin form. Access Expiry is date-only and is stored as the end of the selected local calendar day.
- Updated role ID prefixes to `SA`, `AD`, `M`, `EM`, `VO`, `GU`, retaining the existing role identifiers. IDs are not regenerated when editing.
- Added dynamic Admin summary counts based on loaded user records.
- Added the QR Tools route to navigation.
- Moved Dashboard into its own navigation group so the Guest dashboard route remains visible while other Guest modules remain hidden.
- Added a shared default avatar SVG fallback.
- Refined shared form styles to match the supplied dark/cyan form reference.

## First Super Admin setup

1. In Firebase Authentication, create or verify the Firebase Auth account for the intended first administrator.
2. Set `VITE_BOOTSTRAP_SUPER_ADMIN_EMAIL` to that exact email in the local environment and deployment environment.
3. Ensure the Realtime Database rules below are deployed before using bootstrap.
4. Sign in using that Firebase email and password. The app will create `Guruji-1982/Admin-Data/Admin/Users/{Firebase UID}` and the username index once.
5. Remove `VITE_BOOTSTRAP_SUPER_ADMIN_EMAIL` from the deployment environment after bootstrap, then redeploy/restart the app.

Do not use an email address alone as proof of Super Admin. The user must successfully authenticate with Firebase Authentication.

## Critical Firebase Spark limitations

### Username login
Firebase Email/Password Authentication accepts an email address, not a username. A browser-only username-to-email lookup requires the username index to be readable before authentication. If that index is publicly readable, it can expose usernames and associated email addresses to anyone who knows the Realtime Database URL. There is no secure private lookup from an unauthenticated browser on Spark without a trusted backend. For strong privacy, use email login until a trusted callable endpoint or equivalent backend is available. The current username lookup is retained for compatibility and must only be enabled after reviewing the exposure.

### Super Admin bootstrap rules
The application code is not a security boundary. The database rules must enforce the configured bootstrap email and the one-time claim. Adapt and test the following conditions in the existing rules; do not replace the entire deployed ruleset blindly:

- Allow a write to `Guruji-1982/Admin-Data/Admin/Bootstrap/superAdminUid` only when the path does not exist, `auth != null`, `auth.uid === newData.val()`, and `auth.token.email === '<BOOTSTRAP_EMAIL>'`.
- Allow the first `Users/{uid}` profile write only when `uid === auth.uid`, the bootstrap claim equals that UID, `auth.token.email === '<BOOTSTRAP_EMAIL>'`, and `newData.child('role').val() === 'SUPER_ADMIN'`.
- Allow the matching first username index write only for that same authenticated UID and email.
- After the claim exists, deny all further bootstrap writes.
- Do not grant ordinary users write access to `Users`, `Roles`, `AuditLogs`, `LoginLogs`, or permission fields.
- Do not allow users to change their own `role`, `status`, `staffId`, `permissionOverrides`, `superiorUid`, or expiry fields.
- Keep existing application rules for all other paths; this source archive did not include the deployed rules, so a safe full replacement cannot be generated from it.

Because the project currently performs account creation and audit writes from the browser, those operations are not tamper-proof. Realtime Database rules can restrict writes, but a trusted backend is required for secure account provisioning, privileged role changes, immutable audit evidence, authoritative public IP capture, and server-side geolocation enrichment.

## QR / Darshana boundary

The uploaded source has generic QR generation and camera scanning at `/tools/qr`. The Darshana page components in this archive are placeholders and do not expose a Darshana record model, create/update service, attendance policy, or ticket lifecycle. Therefore this update adds the QR menu entry but does not invent a QR-to-Darshana workflow that could corrupt future business rules. That integration should be implemented after the Darshana data model and validation rules are supplied.

## Staff form reference

The supplied screenshot shows a 12-step Staff form with Basic Info, Permanent Address, Present Address, Personal Info, Qualification & Skills, Health Details, three Emergency sections, Designation & Job, Bank & Pay, and Salary Profile. The uploaded source archive does not contain that form or a Staff page implementation; `EmployeesPage.jsx` is a development placeholder. Shared form styles have been aligned with the screenshot, but the missing 12-step business form cannot be honestly claimed as implemented from this source archive alone.

## Validation status

- ZIP integrity: checked after packaging.
- JavaScript/JSX parser and production Vite build: not run in this environment because the uploaded archive did not include project-root dependency metadata or installed project dependencies.
- Live Firebase Auth, database rules, account bootstrap and device/browser tests: require the user's Firebase project and must be verified after deployment.
