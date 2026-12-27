# Guruji Admin — Realtime Database Structure

All Guruji Admin application data is stored below this root:

`Guruji-1982/Admin-Data/Admin`

The application services in this source version automatically prepend this root. Do not add the root again when calling `readData`, `writeData`, `createData`, or `useCollection`.

## Standard structure

```text
Guruji-1982/
Admin-Data/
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

The first Super Admin must be linked to a Firebase Authentication UID by a trusted/manual process. The application does not grant privileges based on an email address alone.

To complete the actual database role assignment:

1. Open Firebase Console → Authentication → Users.
2. Find `prakash@gmail.com` and copy the Firebase Authentication UID.
3. Open Realtime Database and navigate to `Guruji-1982` → `Admin-Data` → `Admin` → `Users`.
4. Create a child whose key is exactly that UID.
5. Add this profile (replace the UID and display name):

```json
{
  "uid": "PASTE_FIREBASE_AUTH_UID",
  "email": "prakash@gmail.com",
  "displayName": "Prakash",
  "role": "SUPER_ADMIN",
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

If the first account was previously stored at `/Users/{uid}`, copy that profile to `/Guruji-1982/Admin-Data/Admin/Users/{uid}`. Do not delete the old record until you have verified sign-in and Admin access from the new path. Business records are not automatically migrated; this version writes new application data only below the new root.

## Security

Do not deploy broad `.read: true` or `.write: true` rules. Require authentication for private data and restrict user/role administration to a trusted Super Admin. Give public website users access only to the published `PublicContent` projection. Browser-side audit logs are operational logs, not tamper-proof evidence.

## Devotees, donations and Darshana records (shared source of truth)

The Devotees, Donations and Donor History screens use the same collection:

```text
Guruji-1982/
└── Admin-Data/
    ├── Devotees/
    │   └── DOV-001/
    │       ├── devoteeId, firstName, lastName, cell, whatsapp, email, dob
    │       ├── state, district, mandal, city, photoUrl, photoPath
    │       ├── donations/{DON-...}/
    │       ├── Visits/{DAR-...}/
    │       ├── stays/{...}/
    │       ├── wishes/{...}/
    │       ├── comments/{...}/
    │       ├── flags/vip
    │       ├── profileHistory/{PH-NN} (profile field changes and VIP enable/disable audit, with actor, timestamp and comments)
    │       ├── DevoteesPrivate/{DON-NN}
    │       ├── DonationIndex/{DON-IN-NN}  (devoteeId, donationId, createdAtMs; query index only)
    │
    └── Sequences/Devotees/lastId
```

The implementation intentionally uses the exact path `Guruji-1982/Admin-Data/Devotees` from the supplied requirements rather than the existing `Guruji-1982/Admin-Data/Admin` application prefix. Profile images and donation receipt images are uploaded below `Admin-Data/Devotees/{devoteeId}/` in Firebase Storage. The Donor History page reads the same records as Donations; it does not maintain a second donation collection. `DonationIndex` stores only keys and timestamps to query recent donations efficiently; the actual donation details remain under `Devotees/{DOV-ID}/donations/{DON-ID}`. Add `.indexOn: ["createdAtMs"]` to the DonationIndex rules (also reflected in `database.rules.audit-index.fragment.json`).


## Sequential child record IDs

Devotee child records are stored only under their owning devotee. Their keys use the
`DOV-001-<RecordType>-NN` pattern (for example `DOV-001-Donation-01` and
`DOV-001-Darshana-01`). Each devotee has a `Sequences/{RecordType}` counter updated
with a Realtime Database transaction to avoid duplicate IDs when multiple users add
records concurrently. The global devotee ID counter remains at
`Guruji-1982/Admin-Data/Sequences/Devotees/lastId`.


## Employees and Existing Employees

```text
Guruji-1982/
└── Admin-Data/
    ├── EmployeesData/
    │   └── EMP-01/
    │       ├── employeeId, department, role, joiningDate
    │       ├── supervisorId, supervisorName
    │       ├── firstName, lastName, gender, dob, mobile1, mobile2, aadhar
    │       ├── permanentAddress, presentAddress, maritalStatus
    │       ├── qualification, primarySkill, healthIssues
    │       ├── emergency1, emergency2, emergency3
    │       ├── bank, basicSalary, allowance, about
    │       ├── photo, idProof, createdBy, updatedBy
    │       └── status
    ├── ExistingEmployeesData/
    │   └── EMP-01/ (archived employee snapshot, reason, archivedBy, archivedAtMs)
    └── Sequences/Employees/lastId
```

Employee IDs are generated transactionally as `EMP-01`, `EMP-02`, and so on. Deleting an active employee moves the full record to `ExistingEmployeesData/{employeeId}` with a required reason; it does not permanently erase the employee history.
