# Guruji Admin — Realtime Database Structure

All Guruji Admin application data is stored below this root:

`Guruji-1982/Admin`

The application services in this source version automatically prepend this root. Do not add the root again when calling `readData`, `writeData`, `createData`, or `useCollection`.

## Standard structure

```text
Guruji-1982/
  Admin/
    Users/{firebaseUid}
    Roles/{roleId}
    Data/{collectionName}/{recordId}
    AuditLogs/{pushId}
    Notifications/{firebaseUid}/{pushId}
    Indexes/{indexName}/{normalizedValue}
    FileMetadata/{fileId}
    PublicContent/{contentType}/{contentId}
```

- `Users/{uid}` is the single user profile keyed by Firebase Authentication UID.
- `Roles/{roleId}` stores role definitions and permission arrays.
- `Data/{collection}/{id}` stores each business record once. Other records should reference IDs, not duplicate full records.
- `AuditLogs` stores operational audit events.
- `PublicContent` is a deliberately separate projection for content approved for public website access. Do not expose the private `Data` tree to the public website.
- `Indexes` contains lookup/uniqueness indexes, not duplicate business records.

## Bootstrap the first Super Admin

The app recognizes the exact signed-in email `prakash@gmail.com` as the initial Super Admin for the administration UI while the first profile is being provisioned. This is a temporary UI bootstrap convenience only; it is NOT a security boundary and does not grant Firebase database privileges by itself.

To complete the actual database role assignment:

1. Open Firebase Console → Authentication → Users.
2. Find `prakash@gmail.com` and copy the Firebase Authentication UID.
3. Open Realtime Database and navigate to `Guruji-1982` → `Admin` → `Users`.
4. Create a child whose key is exactly that UID.
5. Add this profile (replace the UID and display name):

```json
{
  "uid": "PASTE_FIREBASE_AUTH_UID",
  "email": "prakash@gmail.com",
  "displayName": "Prakash",
  "roles": ["SUPER_ADMIN"],
  "isSuperAdmin": true,
  "status": "active",
  "permissionOverrides": {
    "allow": [],
    "deny": []
  },
  "schemaVersion": 1,
  "createdAt": 1797379200000
}
```

6. Refresh or sign out and sign back in. The Admin page and role-aware navigation should be available.

Never let ordinary users write their own `roles`, `isSuperAdmin`, `permissionOverrides`, or `status`. Protect these fields with Realtime Database Security Rules. For stronger assurance, use Firebase Admin SDK / custom claims from a trusted backend to provision or revoke Super Admin access. Client-side checks are not authorization.

## Migrating the first profile from the old root

If the first account was previously stored at `/Users/{uid}`, copy that profile to `/Guruji-1982/Admin/Users/{uid}`. Do not delete the old record until you have verified sign-in and Admin access from the new path. Business records are not automatically migrated; this version writes new application data only below the new root.

## Security

Do not deploy broad `.read: true` or `.write: true` rules. Require authentication for private data and restrict user/role administration to a trusted Super Admin. Give public website users access only to the published `PublicContent` projection. Browser-side audit logs are operational logs, not tamper-proof evidence.
