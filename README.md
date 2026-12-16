# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


## Updated source delivery
See:
- `IMPLEMENTATION_NOTES.md` for implemented changes and verified limitations.
- `FIREBASE_DATABASE_CHANGES.md` for paths, migration notes and RTDB security guidance.
- `DEVELOPMENT_ROADMAP.md` for the next development phases.
- `QUALITY_ASSURANCE.md` for executed checks and outstanding verification.
- `database.rules.admin-template.json` for the admin/identity rules merge template (not a complete production rules replacement).

Use Node.js 24.12+ and npm 10.9+. Copy `.env.example` to `.env`, set the Firebase Web App values, then run `npm ci`, `npm run dev`, and `npm run build`.
