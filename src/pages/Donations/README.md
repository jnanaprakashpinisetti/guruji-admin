# Donations module

## Implemented data locations

- Donor records: `Guruji-1982/Admin-Data/Admin/Donations/{DON-###}`
- Atomic ID counter: `Guruji-1982/Admin-Data/Admin/Sequences/Donations/lastId`
- Restricted PAN values: `Guruji-1982/Admin-Data/Admin/DonationsPrivate/{DON-###}/panNumber`

The PAN value is deliberately stored outside the readable donor-list record. Firebase Realtime Database security rules grant read access at a node and cannot safely hide one child field from clients that can read its parent. Keeping PAN in a sibling restricted path avoids exposing it to every user who can view the donor list. The donor record retains only `eightyG.requested` and `eightyG.panStored`.

## Firebase rules deployment

The supplied ZIP did not include the deployed Realtime Database rules. Do not replace the existing rules with a guessed full ruleset. Before production, merge rules that:

1. Require an authenticated user with the appropriate existing donation permissions to read/write `Donations`.
2. Permit the `Sequences/Donations/lastId` transaction only for authorised donor creators.
3. Restrict `DonationsPrivate` reads to the organisation's approved sensitive-data roles (currently the UI uses `donations.manage` as its reveal gate), and restrict writes to authorised donor creators.
4. Validate donor record shapes and amount/mobile formats as appropriate.
5. Restrict the Storage path only when Storage upload is introduced.

Client-side permission checks are not a security boundary. Test the merged rules in the Firebase Rules Simulator before deployment. Because RTDB rules cannot dynamically enforce the complete client-side permission matrix without a matching trusted rule design, review the actual role/profile schema before publishing.

## Photograph handling

Per the supplied Donations Page specification, Firebase Storage upload is deferred. The form and table use the existing bundled `src/assets/user_icon.svg` default profile image. No local-only image is saved as donor data, so the default remains stable after refresh.

## Location master data

`src/data/india-states-districts.json` contains the supplied India state/UT and district data. `src/data/locations.js` exposes reusable `INDIA_STATES`, `INDIA_STATES_DISTRICTS`, and `getDistrictsByState()` exports for future modules.
