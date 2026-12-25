# Firebase Realtime Database Changes and Rules

## Existing root and paths
The current source centralizes the root as `Guruji-1982/Admin-Data/Admin` in `src/config/databasePaths.js`.

| Path | Purpose |
|---|---|
| `Users/{firebaseUid}` | One user profile per Firebase Auth UID |
| `Roles/{roleId}` | Role permission templates |
| `Indexes/usernames/{username}` | Username-to-UID/email lookup |
| `AuditLogs/{pushId}` | Append-only application audit events |
| `LoginLogs/{pushId}` | Login/device telemetry |
| `Bootstrap/superAdminUid` | One-time bootstrap claim |
| `Sequences/userIds/{prefix}` | Transaction-backed user ID counters |
| `Data/{collection}/{recordId}` | Generic business records, if used by modules |
| `Notifications/{uid}/{pushId}` | User notifications |
| `FileMetadata/{fileId}` | File metadata |

No data migration is run automatically by this delivery. Existing records are preserved.

## Added/updated profile metadata
- `lastLoginAt`, `lastLoginDevice`, `lastLoginBrowser` are written best-effort after successful login.
- `removedAt`, `removedBy`, `removalReason` are used for soft removal; the profile remains for references and history.
- Existing `createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `permissionOverrides`, `accessExpiresAt`, `superiorUid` are retained.
- `AuditLogs` events now include `actorId`, `action`, `entityType`, `entityId`, `details`, `before`, `after`, and `createdAt`.

## Rules template
`database.rules.admin-template.json` contains rules for identity, role templates, username index and audit logs. It is a merge template, not a full replacement for production rules. It intentionally grants no access to unspecified business collections. Deploying it as the entire ruleset would block the other application modules.

Before merging:
1. Export and back up the currently deployed Realtime Database rules and data.
2. Inspect every existing collection/path and identify which roles need read/write access.
3. Merge the identity/audit rules with the live module rules.
4. Test with Firebase Emulator or a non-production database.
5. Verify bootstrap, user listing, role writes, audit append-only behaviour and existing business workflows.
6. Publish only after the full rule matrix passes.

## Important limitations
- The uploaded ZIP does not include the currently deployed RTDB rules. A complete safe rule set for all existing business modules cannot be inferred from frontend page names alone.
- Firebase Realtime Database rules cannot securely enforce arbitrary dynamic role hierarchies without explicit rule expressions and a trusted role source.
- The username login currently requires a pre-authentication username lookup. Publicly readable username indexes can expose email addresses. Do not make the index public just to preserve username login; use email login until a trusted lookup endpoint is available.
- Soft removal blocks Guruji Admin access after profile hydration but does not disable the Firebase Auth identity. Auth disable/delete requires Firebase Admin SDK in a trusted backend.
- Browser timestamps are operational metadata, not trusted server timestamps. For tamper-resistant time and audit, use trusted server-side writes.
