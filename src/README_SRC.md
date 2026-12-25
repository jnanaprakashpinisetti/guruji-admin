# Guruji Admin — complete src directory

This is a cleaned, consolidated source tree generated from the uploaded `src(3).zip`.

## Architecture decisions
- Reusable components use **one folder per component** with `index.jsx`.
- Component styles are **centralized** under `styles/components` to avoid duplicated per-component SCSS.
- Design tokens, Sass functions and responsive mixins are centralized under `styles/abstracts`.
- Layout-specific shell styles are centralized in `styles/layouts/_layout.scss`.
- Feature modules remain isolated under `features/<feature>`.
- Firebase configuration is environment-driven; no credentials are embedded.
- Authentication and theme use React Context. The prior Redux placeholders were empty, so no unused Redux implementation or dependency is assumed.
- Permission checks are UI helpers only. Enforce authorization in Firebase Security Rules / trusted Cloud Functions too.

## Required dependencies
This source expects the host project to have:
- react, react-dom
- react-router-dom
- firebase
- bootstrap
- bootstrap-icons
- sass

If missing, install:
`npm install react-router-dom firebase bootstrap bootstrap-icons`
`npm install -D sass`

## Environment
Create `.env` in the project root (never commit real secrets):
```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_DATABASE_URL=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```
Firebase configuration values are public client configuration, but database access must be protected by Firebase Security Rules and App Check where appropriate.

## Replace instructions
1. Back up your current `src` folder.
2. Extract this ZIP.
3. Replace the project `src` folder with the included `src` folder.
4. Ensure dependencies and `.env` values exist.
5. Run `npm run dev`.

## Important scope boundary
The uploaded archive contains many empty feature folders and empty files. This package fills the shared foundation and adds a minimal login/dashboard shell so the project has a coherent entry point. It does not implement the full business modules (donations, finance, beneficiaries, inventory, HR, etc.), nor does it configure production security rules, user provisioning, password reset action-code handling, audit policy or role administration workflows.


## Phase 1 — User and role administration
- Authentication screens are organized under `src/pages/auth/`.
- `src/pages/AdminPage.jsx` provides managed user creation, profile updates, status changes, password reset email requests, single-role assignment and role permission management.
- User profile records are stored at `Users/{uid}`. Role definitions are stored at `Roles/{roleId}`. Audit events are appended to `AuditLogs`.
- User creation uses a secondary Firebase app instance so creating an account does not sign out the administrator's current session.
- Each user has one role string. Permission overrides support `allow` and `deny` arrays; explicit denies take precedence in the UI permission helper.
- `src/components/common/ShareButton/ShareButton.jsx` supports native file sharing and WhatsApp text/link sharing. File attachments require native share support; otherwise the file is downloaded for manual attachment.
- The Not Found route imports `src/pages/misc/NotFoundPage.jsx`.

### Important security setup before production
The UI is not an authorization boundary. Configure Firebase Realtime Database Rules so only trusted administrators can create/update `Users` and `Roles`, and users cannot write their own role or permission fields. The first Super Admin must be provisioned manually through a trusted process/console. A profile `status: inactive` is only a UI flag until sign-in enforcement is added through trusted backend controls or appropriately designed security rules. Do not expose unrestricted writes to `AuditLogs`.


## Database root
All Realtime Database services are scoped to `Guruji-1982/Admin-Data/Admin`. See `DATABASE_STRUCTURE.md` for the normalized structure and initial Super Admin provisioning.

## Phase 2
Reusable form rendering/validation, sortable paginated tables, collection CRUD hooks, soft-delete/restore, and QR tools are documented in `PHASE2_IMPLEMENTATION.md`. QR tools are available at `/tools/qr` for administrator roles.


## Authentication and access updates (December 2026)
- Sign-in now waits for the Firebase Auth state and Realtime Database profile hydration before navigating to protected pages.
- Profile read/permission failures are shown on the login screen. Legacy single-role profiles can be migrated from `Users/{pushKey}` to `Users/{firebaseUid}` by verified email.
- Login accepts email or username. Username indexes are stored at `Indexes/usernames/{normalizedUsername}`.
- One `role` string is stored per account. Legacy profiles with exactly one entry in `roles` are normalized; multiple-role legacy profiles must be resolved manually.
- User IDs use role prefixes and transaction-backed counters, seeded from existing IDs to avoid restarting at `01`.
- Volunteer and Guest accounts require an expiry date and active sessions re-check the expiry.
- Guest access is limited to the dashboard in the current frontend policy.
- See `AUTH_SECURITY_SETUP.md` supplied alongside the source archive for the required `prakash@gmail.com` UID-linking steps and production security boundaries.
