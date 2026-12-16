# Guruji Admin — Phase 1 setup

## Included in this update
1. Fixed `NotFoundPage` import: `AppRoutes.jsx` now imports `../pages/misc/NotFoundPage`.
2. Moved authentication screens to `src/pages/auth/` and updated their imports:
   - `Login.jsx`
   - `ForgotPassword.jsx`
   - `ResetPassword.jsx`
3. Implemented the first Administration module:
   - Create Firebase Authentication users without signing out the current administrator (secondary Firebase app).
   - Store one profile per Firebase UID at `Guruji-1982/Admin/Users/{uid}`.
   - Assign exactly one role to each user.
   - Edit profile name, role assignments and active/inactive profile status.
   - Send Firebase password-reset emails.
   - View and edit built-in role permissions under `Guruji-1982/Admin/Roles/{roleId}`.
   - Append client-side activity events to `Guruji-1982/Admin/AuditLogs`.
4. Added reusable HTML/PDF/JPG export and share controls:
   - `ShareButton` can export a selected DOM element as HTML, PDF or JPG.
   - Native device sharing can pass the file to WhatsApp when the browser/device supports file sharing.
   - Otherwise the file is downloaded for manual attachment.
   - WhatsApp message sharing supports text and URLs only; `wa.me` cannot attach a local file.

## Required environment
Keep your existing `.env` file and Firebase project configuration. The app expects:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_DATABASE_URL`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET` (optional for this phase)
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

Do not upload `.env` or private credentials into source control.

## Initial Super Admin
The first Super Admin must be provisioned through a trusted/manual process:
1. Create the account in Firebase Authentication.
2. Copy its Firebase Authentication UID.
3. In Realtime Database, create `Guruji-1982/Admin/Users/{uid}` with fields such as:
   - `uid`: same UID
   - `email`: administrator email
   - `displayName`: administrator name
   - `role`: `"SUPER_ADMIN"`
   - `status`: `"active"`
   - `permissionOverrides`: `{ "allow": [], "deny": [] }`
   - `createdAt`: current Unix milliseconds

Do not allow ordinary client-side users to assign themselves `SUPER_ADMIN`.

## Security warning — do not skip
The React permission checks only control the interface. They do not secure Firebase data. Before production, configure Realtime Database Security Rules to:
- Require authentication for private data.
- Permit user/role administration only to a trusted Super Admin.
- Prevent users from changing their own `roles`, `permissionOverrides`, or account status.
- Prevent ordinary clients from modifying `Roles` and `Guruji-1982/Admin/AuditLogs`.
- Scope access to the relevant data paths and actions.

The `inactive` status currently records a profile state in RTDB; it does not disable the Firebase Authentication account. Enforcing account suspension requires trusted server-side administration (for example, the Firebase Admin SDK in a secured backend/Cloud Function). Browser-generated audit events are useful operational logs but are not tamper-proof. Do not store passwords, ID tokens or refresh tokens in profile or audit records.

## Data shape
- `Guruji-1982/Admin/Users/{uid}` — one profile per Firebase Auth UID.
- `Guruji-1982/Admin/Roles/{roleId}` — role labels and permission arrays.
- `AuditLogs/{pushId}` — append-only-by-convention activity entries.

Each profile has one `role` string. Permission overrides use `allow` and `deny`; an explicit deny wins in the frontend permission helper. Legacy records with exactly one role in a `roles` array are normalized during sign-in; records with multiple roles must be corrected manually.

## Replacing source
Replace your project's entire existing `src` folder with the `src` folder in this archive. Keep your root `package.json`, `.env`, `index.html`, `vite.config.*`, and other project-root files. Use the accompanying updated package file only to reconcile dependencies; do not overwrite your project configuration blindly.


## Current root path and initial administrator
All Realtime Database paths now live below `Guruji-1982/Admin`. No email address is automatically granted Super Admin access. For the initial owner account, create the profile under `Guruji-1982/Admin/Users/{FirebaseAuthUID}` with `role: "SUPER_ADMIN"`. Follow `DATABASE_STRUCTURE.md` and the accompanying `AUTH_SECURITY_SETUP.md` for the exact steps and security warning.
