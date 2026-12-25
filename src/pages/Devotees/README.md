# Devotees and shared donations

- `DevoteesPage.jsx` is the devotee directory and uses the shared global Accordion, Modal, Button, Input, Select, Avatar and DataTable components.
- `components/DevoteeForm.jsx` creates and edits the profile record.
- `components/DevoteeTable.jsx` lists the newest profiles first.
- `components/DevoteeInfoModal.jsx` hosts Basic Details, Donations, Darshana, Staying's, Wishes and Comments tabs.
- `services/devotees/devoteeService.js` is the single Realtime Database service used by Devotees, Donations and Donor History.
- `utils/imageCompression.js` compresses profile and receipt images to less than 75 KB before upload.

The database path is `Guruji-1982/Admin-Data/Devotees/{DOV-ID}`. PAN values are written separately under `Guruji-1982/Admin-Data/DevoteesPrivate/` and must be protected by Realtime Database rules. UI permission checks do not replace Firebase Security Rules. Configure server-enforced rules before production use.

## Firebase notes

- Donation list queries use `Admin-Data/DonationIndex` ordered by `createdAtMs`; every new donation writes its index key and the canonical nested donation record in one multi-location update. Merge the index rule fragment so this query has its required `.indexOn`.
- `database.rules.devotees-fragment.json` is a role-level rules fragment for the new sibling paths. Merge it carefully with the existing root rules; do not replace the whole live ruleset with a fragment.
- The four-day Donations view is queried from the index; Donor History queries the full index. This is a UI/data-query boundary, not a substitute for Firebase authorization. The database rules must remain the enforcement layer.
- Existing donations already stored in the old `Admin/Donations` collection are not automatically migrated. Back up and migrate those records if they must appear in the shared devotee-based history.
