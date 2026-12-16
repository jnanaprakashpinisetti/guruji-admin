import React, { useCallback, useEffect, useMemo, useState } from "react";
import { PERMISSIONS, PERMISSION_GROUPS } from "../authorization/permissions";
import { ROLES, ROLE_LABELS } from "../authorization/roles";
import { DEFAULT_ROLE_PERMISSIONS } from "../authorization/permissionService";
import { useAuth } from "../hooks/useAuth";
import { usePermissions } from "../hooks/usePermissions";
import { listManagedUsers, createManagedUser, updateManagedUser, sendManagedUserReset, listRoleDefinitions, saveRoleDefinition, writeUserAudit } from "../services/users/userManagementService";
import { PageContainer, PageHeader, Button, Modal, FormField, Input, Select, StatusBadge, DataTable, Alert } from "../components/componentRegistry";

const ROLE_OPTIONS = Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }));
const emptyForm = { displayName: "", email: "", password: "", roles: [ROLES.EMPLOYEE], status: "active" };

export default function AdminPage() {
  const { user } = useAuth();
  const access = usePermissions();
  const [tab, setTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [roleDefinitions, setRoleDefinitions] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const isSuperAdmin = access.roles.includes(ROLES.SUPER_ADMIN);
  const canManageUsers = isSuperAdmin || access.can(PERMISSIONS.USERS_CREATE) || access.can(PERMISSIONS.USERS_UPDATE);
  const canManageRoles = isSuperAdmin || access.can(PERMISSIONS.ROLES_MANAGE);
  const canViewUsers = isSuperAdmin || access.can(PERMISSIONS.USERS_VIEW);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [userRows, roles] = await Promise.all([listManagedUsers(), listRoleDefinitions()]);
      setUsers(userRows); setRoleDefinitions(roles || {});
    } catch (e) { setError(e.message || "Unable to load administration data."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const filteredUsers = useMemo(() => users.filter((row) =>
    `${row.displayName || ""} ${row.email || ""} ${(row.roles || []).join(" ")}`.toLowerCase().includes(search.toLowerCase())
  ), [users, search]);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (row) => {
    setEditing(row);
    setForm({ displayName: row.displayName || "", email: row.email || "", password: "", roles: row.roles || (row.role ? [row.role] : []), status: row.status || "active" });
    setModalOpen(true);
  };
  const saveUser = async (event) => {
    event.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      if (!form.roles.length) throw new Error("Assign at least one role.");
      if (editing) {
        await updateManagedUser(editing.uid, { displayName: form.displayName.trim(), roles: form.roles, status: form.status }, user.uid);
        await writeUserAudit("USER_UPDATED", editing.uid, { roles: form.roles, status: form.status });
        setNotice("User profile updated.");
      } else {
        if (form.password.length < 6) throw new Error("Password must contain at least 6 characters.");
        const created = await createManagedUser({ ...form, createdBy: user.uid });
        await writeUserAudit("USER_CREATED", created.uid, { roles: created.roles });
        setNotice("User account created successfully.");
      }
      setModalOpen(false); await load();
    } catch (e) { setError(e.message || "Unable to save user."); }
    finally { setSaving(false); }
  };
  const resetPassword = async (row) => {
    try { await sendManagedUserReset(row.email); setNotice(`Password reset email sent to ${row.email}.`); }
    catch (e) { setError(e.message || "Unable to send reset email."); }
  };
  const changeRolePermission = async (roleId, permission, checked) => {
    const current = roleDefinitions[roleId]?.permissions || DEFAULT_ROLE_PERMISSIONS[roleId] || [];
    const next = checked ? [...new Set([...current, permission])] : current.filter((p) => p !== permission);
    try {
      await saveRoleDefinition(roleId, { label: ROLE_LABELS[roleId], permissions: next, system: true }, user.uid);
      setRoleDefinitions((prev) => ({ ...prev, [roleId]: { ...(prev[roleId] || {}), label: ROLE_LABELS[roleId], permissions: next, system: true } }));
      setNotice(`${ROLE_LABELS[roleId]} permissions updated.`);
    } catch (e) { setError(e.message || "Unable to save role permissions."); }
  };

  const columns = [
    { key: "displayName", header: "Name", render: (_, row) => <div><strong>{row.displayName || "—"}</strong><div className="small text-muted">{row.email}</div></div> },
    { key: "roles", header: "Assigned roles", render: (_, row) => <div className="d-flex flex-wrap gap-1">{(row.roles || (row.role ? [row.role] : [])).map((r) => <span className="admin-badge admin-badge--info" key={r}>{ROLE_LABELS[r] || r}</span>)}</div> },
    { key: "status", header: "Status", render: (value) => <StatusBadge status={value || "active"} /> },
    { key: "createdAt", header: "Created", render: (value) => value ? new Date(value).toLocaleDateString() : "—" },
    { key: "actions", header: "Actions", render: (_, row) => <div className="d-flex gap-2"><Button size="sm" variant="secondary" onClick={() => openEdit(row)}>Edit</Button><Button size="sm" variant="ghost" onClick={() => resetPassword(row)}>Reset password</Button></div> },
  ];

  return <PageContainer>
    <PageHeader title="Administration" subtitle="Manage user accounts, roles and access permissions." actions={canManageUsers ? <Button onClick={openCreate}><i className="bi bi-person-plus me-2" />Add user</Button> : null} />
    {!canViewUsers && <Alert variant="warning">You do not have permission to view user administration.</Alert>}
    {canViewUsers && <>{error && <Alert variant="danger">{error}</Alert>}
    {notice && <Alert variant="success">{notice}</Alert>}
    <div className="d-flex gap-2 mb-3 flex-wrap">
      <Button variant={tab === "users" ? "primary" : "secondary"} onClick={() => setTab("users")}>Users ({users.length})</Button>
      {canManageRoles && <Button variant={tab === "roles" ? "primary" : "secondary"} onClick={() => setTab("roles")}>Roles & permissions</Button>}
    </div>
    {tab === "users" ? <>
      <div className="mb-3" style={{ maxWidth: 360 }}><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email or role…" /></div>
      <DataTable columns={columns} data={filteredUsers} rowKey="uid" loading={loading} emptyTitle="No users found" emptyDescription="Create the first managed account to get started." />
      <p className="small text-muted mt-3">User accounts are created in Firebase Authentication. Profile and role data are stored once under <code>Guruji-1982/Admin/Users/{'{uid}'}</code>.</p>
    </> : <section className="admin-card p-3">
      <h2 className="h5">Built-in role permissions</h2>
      <p className="small text-muted">Changes are saved to the <code>Guruji-1982/Admin/Roles</code> node and apply to users assigned to that role. Super Admin retains full access.</p>
      {Object.entries(ROLE_LABELS).filter(([roleId]) => roleId !== ROLES.SUPER_ADMIN).map(([roleId, label]) => {
        const selected = roleDefinitions[roleId]?.permissions || DEFAULT_ROLE_PERMISSIONS[roleId] || [];
        return <details className="border rounded p-3 mb-2" key={roleId}>
          <summary className="fw-semibold">{label} <span className="small text-muted">({selected.length} permissions)</span></summary>
          {PERMISSION_GROUPS.map((group) => <div className="mt-3" key={group.label}>
            <div className="small fw-semibold mb-2">{group.label}</div>
            <div className="row g-2">{group.permissions.map((permission) => <label className="col-md-6 small d-flex align-items-center gap-2" key={permission}>
              <input type="checkbox" checked={selected.includes(permission)} onChange={(e) => changeRolePermission(roleId, permission, e.target.checked)} />{permission}
            </label>)}</div>
          </div>)}
        </details>;
      })}
    </section>}
    <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit user" : "Create user"} size="lg"
      footer={<><Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button><Button type="submit" form="managed-user-form" loading={saving}>{editing ? "Save changes" : "Create account"}</Button></>}>
      <form id="managed-user-form" onSubmit={saveUser} className="row g-3">
        <div className="col-md-6"><FormField label="Full name" required><Input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} required placeholder="Enter full name" /></FormField></div>
        <div className="col-md-6"><FormField label="Email address" required><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required disabled={Boolean(editing)} placeholder="name@example.com" /></FormField></div>
        {!editing && <div className="col-md-6"><FormField label="Temporary password" required hint="At least 6 characters. Ask the user to change it after first login."><Input type="password" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></FormField></div>}
        <div className="col-md-6"><FormField label="Account status"><Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} options={[{ value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} /></FormField></div>
        <div className="col-12"><FormField label="Roles" required hint="Multiple roles are supported. Permissions are combined across assigned roles.">
          <div className="row g-2">{ROLE_OPTIONS.map((option) => <label className="col-sm-6 col-lg-4 d-flex align-items-center gap-2" key={option.value}>
            <input type="checkbox" checked={form.roles.includes(option.value)} disabled={option.value === ROLES.SUPER_ADMIN && !isSuperAdmin} onChange={(e) => setForm((prev) => ({ ...prev, roles: e.target.checked ? [...prev.roles, option.value] : prev.roles.filter((r) => r !== option.value) }))} />
            {option.label}
          </label>)}</div>
        </FormField></div>
      </form>
    </Modal></>}
  </PageContainer>;
}
