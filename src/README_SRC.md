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
