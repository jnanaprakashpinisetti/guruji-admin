# Guruji Admin – Development Roadmap

This roadmap is based on the current React/Vite application, Firebase Authentication + Realtime Database, the existing sidebar modules, and the source limitations found in the uploaded ZIP.

## Phase 1 – Identity, access and administration (P0)
**Objectives:** establish a dependable identity and authorization foundation.

- Finalize Firebase Auth sign-in, bootstrap ownership, session hydration and inactive/expired account handling.
- Complete the live RTDB rules for `Users`, `Roles`, `Indexes`, `AuditLogs` and each business collection.
- Review all legacy user profiles and role aliases; migrate push-key profiles to UID keys only after backup.
- Verify role templates and per-user allow/deny overrides across navigation, route guards and action controls.
- Add trusted user provisioning/disable/delete if a billing-enabled backend becomes available; otherwise keep Spark-compatible soft removal.
- Components/services: `AuthProvider`, `firebaseAuth`, `userManagementService`, `ProtectedRoute`, `PermissionGate`, `AdminPage`.
- Dependencies: confirmed live RTDB schema and a copy of deployed rules.
- Tests: all role matrix combinations, expiry boundaries, bootstrap first-claim and duplicate-claim race, legacy profile migration, direct route access, denied RTDB writes.
- Deliverables: approved role matrix, deployed rules, migration report, authentication regression report.

## Phase 2 – Reusable UI foundation (P1)
**Objectives:** standardize interactions across all modules without changing business data contracts.

- Apply shared form fields, validation, confirmation, feedback and loading/empty states to every form.
- Standardize searchable/sortable/filterable/paginated tables.
- Add reusable confirmation and success/failure feedback patterns.
- Standardize avatar fallback, date formatting (DD/MM/YYYY), currency formatting and action buttons.
- Components: `FormField`, `Input`, `Select`, `DatePicker`, `Modal`, `ConfirmDialog`, `DataTable`, `Avatar`, `StatusBadge`.
- Dependencies: module-by-module audit of existing forms and actions.
- Tests: keyboard navigation, screen reader labels, invalid inputs, duplicate submission, small screens, failure/retry.
- Deliverables: component usage guide and migrated common form/table patterns.

## Phase 3 – Business workflows (P1/P2)
**Objectives:** complete the modules currently represented in navigation.

- Implement staff, employee, volunteer, devotee, Darshana, event, services, expenses, assets and operations workflows against confirmed schemas.
- Define data owners, required fields, validation, status transitions, edit/delete policies and audit requirements for each collection.
- Darshana: agree on ticket purpose (identity, entry, attendance or verification), expiry, reuse and cancellation rules; then add a stable random QR reference and transaction-safe validation.
- QR: connect QR references to actual records only after the Darshana schema is approved.
- Components/services: dedicated page folders, collection services, hooks, form/table components and module permission maps.
- Dependencies: signed-off business requirements and representative anonymized database records.
- Tests: create/read/update/archive, duplicate detection, permission matrix, concurrent writes and migration compatibility.
- Deliverables: completed module workflows, schema documents and user acceptance test scripts.

## Phase 4 – Reporting and communication (P2)
**Objectives:** make operational data usable outside the application.

- Dashboard metrics derived from live database records.
- Reports with date/department/status filters.
- CSV/Excel/PDF export and print layouts.
- Share approved summaries through browser share, downloadable files or approved communication integrations.
- Dependencies: stable data schemas, reporting definitions and data visibility policy.
- Tests: totals reconciled to source records, large exports, locale/date formatting, print pagination and permission restrictions.
- Deliverables: report catalogue, reconciled dashboard and export templates.

## Phase 5 – Security, audit and performance (P0/P1)
**Objectives:** protect data and reduce operational risk.

- Review RTDB rules using the real deployed tree; deny by default and grant the minimum necessary per collection.
- Move privileged account creation, Auth disable/delete, server timestamps and tamper-resistant audit to a trusted backend when plan/budget permits.
- Add pagination/query indexes, listener lifecycle review, bounded reads and offline/error recovery.
- Define backup/restore, retention and incident response.
- Dependencies: production rules, data classification and budget decision for trusted backend.
- Tests: adversarial rule tests with Firebase Emulator, load tests, backup restore drill and audit integrity checks.
- Deliverables: security review, performance baseline, backup runbook and incident playbook.

## Phase 6 – Production readiness (P1)
**Objectives:** release safely and maintain the system.

- Configure separate development/staging/production Firebase projects and environment variables.
- Validate Firebase Hosting output, SPA rewrites, cache policy and rollback procedure.
- Run browser/device matrix, accessibility review and user acceptance testing.
- Monitor errors, database usage and Auth issues within the chosen Spark-compatible toolset.
- Dependencies: completed Phases 1–5 and release owner approval.
- Tests: clean install, production build, smoke tests, cross-browser/mobile checks, rollback.
- Deliverables: release checklist, deployment guide, UAT sign-off and support handover.

**Priority key:** P0 = security or core access blocker; P1 = required before broad production use; P2 = valuable after stable core workflows.
