# Phase 2 — Reusable Form, Table and Data Foundation

This update adds a reusable schema-driven `FormBuilder`, shared `validateForm` utility, sortable/paginated `DataTable`, `useCollection` CRUD hook, and a common collection service.

Example:

```jsx
const fields = [
  { name: "fullName", label: "Full name", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "department", label: "Department", type: "select", options: departmentOptions },
];

const errors = validateForm(values, fields);
<FormBuilder fields={fields} values={values} errors={errors} onChange={setValues} />
```

Example data hook:

```jsx
const { records, loading, error, search, setSearch, create, update, archive, restore } =
  useCollection("Devotees", { searchFields: ["fullName", "mobile", "email"] });
```

Records are stored at `Guruji-1982/Admin/Data/{collection}/{pushId}` with `createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `schemaVersion`, `status`, and `deletedAt` metadata. Archive is soft-delete; permanent deletion is a separate explicit service method.

## QR tools

- `src/components/common/QrCodeGenerator/QrCodeGenerator.jsx`
- `src/components/common/QrCodeScanner/QrCodeScanner.jsx`
- `src/pages/QrToolsPage.jsx` at `/tools/qr`

QR generation uses the already-installed `qrcode` package. Scanning uses `html5-qrcode` and requires camera permission plus HTTPS or localhost. QR contents should not contain passwords, tokens, or sensitive personal information.
