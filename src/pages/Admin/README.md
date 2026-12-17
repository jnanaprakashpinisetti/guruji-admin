# Admin page

`AdminPage.jsx` is the route entry and currently retains the existing Admin workflow to avoid changing its state and Firebase behaviour during the folder migration.

Suggested extraction boundaries for the next safe refactor:
- `components/AdminStatistics.jsx`: statistics cards and active filters.
- `components/AdminUserTable.jsx`: search, filters, sorting and user rows.
- `components/AdminUserForm.jsx`: create/edit form.
- `components/AdminUserDetailsModal.jsx`: account and personal details/actions.
- `components/AdminUserHistory.jsx`: audit timeline.
- `components/AdminRolePermissions.jsx`: role permission templates.
- `components/AdminIndividualPermissionsModal.jsx`: per-user allow/deny overrides.

Firebase operations should remain in `src/services/users/userManagementService.js`; do not duplicate database logic in UI components.
