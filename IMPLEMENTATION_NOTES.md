# Guruji Admin – Updated Project Notes

## Runtime requirements
- Node.js **24.12 or newer** and npm 10.9+ (the locked Firebase SDK dependency graph declares Node >=24.12).
- Install with `npm ci`; run with `npm run dev`; production build with `npm run build`.
- Vite now writes to `build/`, matching the Firebase Hosting `public: "build"` setting in `firebase.json`.

## Environment
1. Copy `.env.example` to `.env`.
2. Fill in the Firebase Web App configuration and Realtime Database URL from Firebase Console.
3. Set `VITE_BOOTSTRAP_SUPER_ADMIN_EMAIL=prakash@gmail.com` only if this is the intended first-owner account.
4. Do not commit `.env`. Firebase Web configuration is visible to browsers and is not a server secret. Secure the project with Authentication providers, Realtime Database Rules and API-key restrictions.
5. Never place service-account JSON, private keys, Admin SDK credentials or other privileged secrets in a Vite `VITE_*` variable.

## Super Admin bootstrap and legacy role repair
- The app uses the profile path `Guruji-1982/Admin/Users/{Firebase UID}`.
- The designated bootstrap email is checked against the verified Firebase Auth account email, not against a typed login value.
- On login, the designated account can claim the initial bootstrap if no other profile is already Super Admin. If its UID-keyed profile exists with a legacy `ADMINISTRATOR`/`ADMIN` role, the bootstrap repairs that same profile to `SUPER_ADMIN`, keeps its existing staff ID and personal fields, clears its superior, and makes its access permanent.
- A competing Super Admin prevents bootstrap. This is intentionally fail-closed.
- Super Admin is available in the role dropdown only to an authenticated Super Admin. Lower roles cannot assign it. A Super Admin does not need a reporting superior.
- Legacy role aliases are normalized centrally (`ADMINISTRATOR` -> `ADMIN`, `SUPERADMIN` -> `SUPER_ADMIN`, etc.).
- Bootstrap requires matching Realtime Database write rules. If Firebase returns `PERMISSION_DENIED`, the code cannot override that: configure rules for the exact bootstrap condition before first login.

## Important Firebase security note
This archive did not contain deployed Realtime Database Rules. The application cannot safely manufacture a complete production rule set without the complete live database schema and access requirements for every business module. Do not replace existing live rules with a generic restrictive rules file: doing so could disable Donations, Darshana, Staff, Expenses and other modules.

At minimum, the live RTDB rules must:
- Require authentication for private application data.
- Permit the designated bootstrap email to write only its own initial `Users/{auth.uid}` profile and bootstrap claim while no claim exists.
- Permit role/permission/user administration writes only to an already-authorized Super Admin.
- Prevent a user from changing their own `role`, `status`, `permissionOverrides`, `superiorUid` or audit history.
- Keep audit logs append-only for authorized writers.
- Permit username-index reads needed by username login without permitting public writes. Consider the privacy implication that username lookup returns an email; a callable backend is the stronger solution, but Cloud Functions require a billing-enabled Firebase plan.

**Spark-plan limitation:** browser-only Firebase Auth account provisioning with a secondary app is convenient but is not a tamper-resistant privileged operation. For a production-grade system, create users and assign roles through a trusted server using Firebase Admin SDK/custom claims. That normally requires Cloud Functions or another backend and a billing-enabled plan. On Spark, restrict who can access the admin UI and enforce strict RTDB rules; do not treat frontend checks as a security boundary.

## QR and Darshana status
- QR Tools page and QR generation/scanning components are present and linked from the sidebar at `/tools/qr`.
- The Darshana page files in this source archive are currently development-state placeholders. There is no established persisted Darshana record schema or create/edit workflow to safely attach unique QR references to. Automatic Darshana QR issuance and validation therefore require that workflow/schema to be implemented first; no fake QR-to-record behavior has been added.

## Verification
The uploaded archive contains a prebuilt `build/index.html`, but dependencies could not be installed in the available build environment: the lockfile's Firebase packages require Node >=24.12 and the available runtime was Node 22.16. `npm ci` timed out and `npm run build` could not run because Vite was not installed. Run the commands above under Node 24.12+ before deployment.
