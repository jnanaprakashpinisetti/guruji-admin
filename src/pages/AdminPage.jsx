import React, { useCallback, useEffect, useMemo, useState } from "react";
import { PERMISSIONS, PERMISSION_GROUPS } from "../authorization/permissions";
import { ROLES, ROLE_LABELS, normalizeRoleId } from "../authorization/roles";
import { DEFAULT_ROLE_PERMISSIONS } from "../authorization/permissionService";
import defaultUserPhoto from "../assets/user_icon.svg";
import { useAuth } from "../hooks/useAuth";
import { usePermissions } from "../hooks/usePermissions";
import {
  listManagedUsers,
  createManagedUser,
  updateManagedUser,
  sendManagedUserReset,
  listRoleDefinitions,
  saveRoleDefinition,
  writeUserAudit,
} from "../services/users/userManagementService";
import {
  PageContainer,
  PageHeader,
  Button,
  Modal,
  FormField,
  Input,
  Select,
  StatusBadge,
  DataTable,
  Alert,
} from "../components/componentRegistry";

const ROLE_LEVEL = {
  [ROLES.SUPER_ADMIN]: 100,
  [ROLES.ADMIN]: 80,
  [ROLES.MANAGER]: 60,
  [ROLES.EMPLOYEE]: 40,
  [ROLES.VOLUNTEER]: 20,
  [ROLES.GUEST]: 10,
};
const ROLE_OPTIONS = Object.entries(ROLE_LABELS)
  .map(([value, label]) => ({ value, label }));
const blankForm = {
  displayName: "",
  email: "",
  username: "",
  password: "",
  role: ROLES.EMPLOYEE,
  status: "active",
  superiorId: "",
  accessExpiresAt: "",
};
const toLocalDateInput = (timestamp) =>
  timestamp
    ? new Date(timestamp - new Date(timestamp).getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 10)
    : "";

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
  const [form, setForm] = useState(blankForm);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const isSuperAdmin = access.role === ROLES.SUPER_ADMIN;
  const availableRoleOptions = ROLE_OPTIONS.filter((option) =>
    isSuperAdmin
      ? true
      : option.value !== ROLES.SUPER_ADMIN &&
        ROLE_LEVEL[option.value] < (ROLE_LEVEL[access.role] || 0)
  );
  const canManageUsers =
    isSuperAdmin ||
    access.can(PERMISSIONS.USERS_CREATE) ||
    access.can(PERMISSIONS.USERS_UPDATE);
  const canManageRoles = isSuperAdmin || access.can(PERMISSIONS.ROLES_MANAGE);
  const canViewUsers = isSuperAdmin || access.can(PERMISSIONS.USERS_VIEW);
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [rows, roles] = await Promise.all([
        listManagedUsers(),
        listRoleDefinitions(),
      ]);
      setUsers(rows);
      setRoleDefinitions(roles || {});
    } catch (e) {
      setError(e.message || "Unable to load administration data.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const filteredUsers = useMemo(
    () =>
      users.filter((row) =>
        `${row.displayName || ""} ${row.email || ""} ${row.username || ""} ${
          row.staffId || ""
        } ${row.role || ""}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [users, search]
  );
  const openCreate = () => {
    setEditing(null);
    setForm(blankForm);
    setModalOpen(true);
  };
  const openEdit = (row) => {
    setEditing(row);
    setForm({
      ...blankForm,
      displayName: row.displayName || "",
      email: row.email || "",
      username: row.username || "",
      role: normalizeRoleId(row.role || row.roles?.[0]) || ROLES.EMPLOYEE,
      status: row.status || "active",
      superiorId: users.find((u) => u.uid === row.superiorUid)?.staffId || "",
      accessExpiresAt: toLocalDateInput(row.accessExpiresAt),
    });
    setModalOpen(true);
  };
  const saveUser = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      if (
        [ROLES.VOLUNTEER, ROLES.GUEST].includes(form.role) &&
        !form.accessExpiresAt
      )
        throw new Error(
          "Volunteer and Guest accounts must have an access expiry date."
        );
      if (form.accessExpiresAt) {
        const selectedDay = new Date(`${form.accessExpiresAt}T00:00:00`);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (!Number.isFinite(selectedDay.getTime()) || selectedDay < today) {
          throw new Error("Access expiry cannot be a previous date.");
        }
      }
      if (form.role !== ROLES.SUPER_ADMIN && !form.superiorId.trim()) {
        throw new Error("Enter the reporting superior's User ID.");
      }
      const superior = form.role === ROLES.SUPER_ADMIN ? null : (form.superiorId.trim()
        ? users.find(
            (u) =>
              String(u.staffId || "").toLowerCase() ===
                form.superiorId.trim().toLowerCase() && u.status === "active"
          )
        : null);
      if (form.role !== ROLES.SUPER_ADMIN && form.superiorId.trim() && !superior)
        throw new Error("No active user found with that Superior ID.");
      const changes = {
        displayName: form.displayName.trim(),
        role: form.role,
        status: form.status,
        superiorUid: superior?.uid || null,
        accessExpiresAt: form.accessExpiresAt
          ? new Date(`${form.accessExpiresAt}T23:59:59.999`).getTime()
          : null,
      };
      if (editing) {
        await updateManagedUser(editing.uid, changes, user.uid);
        await writeUserAudit("USER_UPDATED", editing.uid, {
          role: form.role,
          status: form.status,
        });
        setNotice("User profile updated.");
      } else {
        const created = await createManagedUser({
          ...form,
          ...changes,
          createdBy: user.uid,
        });
        await writeUserAudit("USER_CREATED", created.uid, {
          role: created.role,
          staffId: created.staffId,
        });
        setNotice(`Account created. User ID: ${created.staffId}`);
      }
      setModalOpen(false);
      await load();
    } catch (e) {
      setError(e.message || "Unable to save user.");
    } finally {
      setSaving(false);
    }
  };
  const resetPassword = async (row) => {
    try {
      await sendManagedUserReset(row.email);
      setNotice(`Password reset email sent to ${row.email}.`);
    } catch (e) {
      setError(e.message || "Unable to send reset email.");
    }
  };
  const changeRolePermission = async (roleId, permission, checked) => {
    const current =
      roleDefinitions[roleId]?.permissions ||
      DEFAULT_ROLE_PERMISSIONS[roleId] ||
      [];
    const next = checked
      ? [...new Set([...current, permission])]
      : current.filter((p) => p !== permission);
    try {
      await saveRoleDefinition(
        roleId,
        { label: ROLE_LABELS[roleId], permissions: next, system: true },
        user.uid
      );
      setRoleDefinitions((prev) => ({
        ...prev,
        [roleId]: {
          ...(prev[roleId] || {}),
          label: ROLE_LABELS[roleId],
          permissions: next,
          system: true,
        },
      }));
      setNotice(`${ROLE_LABELS[roleId]} permissions updated.`);
    } catch (e) {
      setError(e.message || "Unable to save role permissions.");
    }
  };

  const columns = [
    {
      key: "photoURL",
      header: "Photo",
      render: (_, row) => (
        <img
          src={row.photoURL || row.photoUrl || row.profilePhoto || row.employeePhoto || defaultUserPhoto}
          alt={row.displayName ? `${row.displayName} profile` : "User profile"}
          className="rounded-circle"
          width="40"
          height="40"
          loading="lazy"
          onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = defaultUserPhoto; }}
        />
      ),
    },
    {
      key: "staffId",
      header: "User ID",
      render: (v) => <strong>{v || "—"}</strong>,
    },
    {
      key: "displayName",
      header: "User",
      render: (_, row) => (
        <div>
          <strong>{row.displayName || "—"}</strong>
          <div className="small text-muted">{row.email}</div>
          <div className="small text-muted">
            @{row.username || "no username"}
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      render: (v, row) => (
        <span className="admin-badge admin-badge--info">
          {ROLE_LABELS[normalizeRoleId(v || row.roles?.[0])] || v || "Unassigned"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (v, row) => (
        <StatusBadge
          status={
            row.accessExpiresAt && Date.now() > row.accessExpiresAt
              ? "expired"
              : v || "active"
          }
        />
      ),
    },
    {
      key: "accessExpiresAt",
      header: "Access expires",
      render: (v) => (v ? new Date(v).toLocaleDateString("en-GB") : "No expiry"),
    },
    {
      key: "actions",
      header: "Actions",
      render: (_, row) => (
        <div className="d-flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => openEdit(row)}>
            Edit
          </Button>
          <Button size="sm" variant="ghost" onClick={() => resetPassword(row)}>
            Reset password
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        title="Administration"
        subtitle="Manage accounts, single-role access, reporting lines and account validity."
        className = "blue"
        actions={
          canManageUsers ? (
            <Button variant = "action" onClick={openCreate}>
              <i className="bi bi-person-plus" />
              Add User
            </Button>
          ) : null
        }
      />
      {error && <Alert variant="danger">{error}</Alert>}
      {notice && <Alert variant="success">{notice}</Alert>}
      {!canViewUsers ? (
        <Alert variant="warning">
          You do not have permission to view user administration.
        </Alert>
      ) : (
        <>
          <div className="row g-3 mb-4">
            {[
              ["Total Users", users.length, "bi-people"],
              ["Active", users.filter((u) => (u.status || "active") === "active" && !(u.accessExpiresAt && Date.now() >= u.accessExpiresAt)).length, "bi-person-check"],
              ["Inactive", users.filter((u) => (u.status || "active") !== "active").length, "bi-person-x"],
              ["Expired", users.filter((u) => u.accessExpiresAt && Date.now() >= u.accessExpiresAt).length, "bi-hourglass-bottom"],
              ["Super Admin", users.filter((u) => u.role === ROLES.SUPER_ADMIN).length, "bi-shield-lock"],
            ].map(([label, count, icon]) => (
              <div className="col-6 col-md-4 col-xl" key={label}>
                <div className="admin-card p-3 h-100">
                  <div className="d-flex align-items-center justify-content-between">
                    <span className="small text-muted">{label}</span>
                    <i className={`bi ${icon} text-info`} aria-hidden="true" />
                  </div>
                  <div className="h3 mb-0 mt-2">{count}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="d-flex gap-2 mb-3 flex-wrap">
            <Button
              variant={tab === "users" ? "primary" : "secondary"}
              onClick={() => setTab("users")}
            >
              Users ({users.length})
            </Button>
            {canManageRoles && (
              <Button
                variant={tab === "roles" ? "primary" : "secondary"}
                onClick={() => setTab("roles")}
              >
                Roles & permissions
              </Button>
            )}
          </div>
          {tab === "users" ? (
            <>
              <div className="mb-3" style={{ maxWidth: 420 }}>
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, email, username or user ID…"
                />
              </div>
              <DataTable
                columns={columns}
                data={filteredUsers}
                rowKey="uid"
                loading={loading}
                emptyTitle="No users found"
                emptyDescription="Create the first managed account to get started."
              />
              <p className="small text-muted mt-3">
                Passwords are managed by Firebase Authentication and are never
                stored in Realtime Database.
              </p>
            </>
          ) : (
            <section className="admin-card p-3">
              <h2 className="h5">Built-in role permissions</h2>
              <p className="small text-muted">
                Guest is view-only. Super Admin retains full access and cannot
                be restricted here.
              </p>
              {Object.entries(ROLE_LABELS)
                .filter(([id]) => id !== ROLES.SUPER_ADMIN)
                .map(([id, label]) => {
                  const selected =
                    roleDefinitions[id]?.permissions ||
                    DEFAULT_ROLE_PERMISSIONS[id] ||
                    [];
                  return (
                    <details className="border rounded p-3 mb-2" key={id}>
                      <summary className="fw-semibold">
                        {label}{" "}
                        <span className="small text-muted">
                          ({selected.length} permissions)
                        </span>
                      </summary>
                      {PERMISSION_GROUPS.map((group) => (
                        <div className="mt-3" key={group.label}>
                          <div className="small fw-semibold mb-2">
                            {group.label}
                          </div>
                          <div className="row g-2">
                            {group.permissions.map((permission) => (
                              <label
                                className="col-md-6 small d-flex align-items-center gap-2"
                                key={permission}
                              >
                                <input
                                  type="checkbox"
                                  checked={selected.includes(permission)}
                                  disabled={id === ROLES.GUEST}
                                  onChange={(e) =>
                                    changeRolePermission(
                                      id,
                                      permission,
                                      e.target.checked
                                    )
                                  }
                                />
                                {permission}
                              </label>
                            ))}
                          </div>
                        </div>
                      ))}
                    </details>
                  );
                })}
            </section>
          )}
        </>
      )}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit user" : "Create user"}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="managed-user-form" loading={saving}>
              {editing ? "Save changes" : "Create account"}
            </Button>
          </>
        }
      >
        <form id="managed-user-form" onSubmit={saveUser} className="row g-3">
          <div className="col-md-6">
            <FormField label="Full name" required>
              <Input
                value={form.displayName}
                onChange={(e) =>
                  setForm({ ...form, displayName: e.target.value })
                }
                required
                placeholder="Enter full name"
              />
            </FormField>
          </div>
          <div className="col-md-6">
            <FormField label="Email address" required>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                disabled={Boolean(editing)}
                placeholder="name@example.com"
              />
            </FormField>
          </div>
          <div className="col-md-6">
            <FormField
              label="Username"
              required
              hint="3–30 letters, numbers, dots, underscores or hyphens."
            >
              <Input
                value={form.username}
                onChange={(e) =>
                  setForm({ ...form, username: e.target.value.toLowerCase() })
                }
                required
                disabled={Boolean(editing)}
                placeholder="e.g. jnana.prakash"
              />
            </FormField>
          </div>
          {!editing && (
            <div className="col-md-6">
              <FormField
                label="Temporary password"
                required
                hint="At least 6 characters. Share securely and ask the user to change it."
              >
                <Input
                  type="password"
                  minLength={6}
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  required
                />
              </FormField>
            </div>
          )}
          <div className="col-md-6">
            <FormField label="Role (one role only)" required>
              <Select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                options={availableRoleOptions}
              />
            </FormField>
          </div>
          <div className="col-md-6">
            <FormField label="Account status">
              <Select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                options={[
                  { value: "active", label: "Active" },
                  { value: "inactive", label: "Inactive" },
                ]}
              />
            </FormField>
          </div>
          <div className="col-md-6">
            <FormField
              label="Superior ID / Reporting to"
              required={form.role !== ROLES.SUPER_ADMIN}
              hint={form.role === ROLES.SUPER_ADMIN ? "Super Admin is the top-level role and has no superior." : "Enter an active supervisor's unique ID."}
            >
              <Input
                disabled={form.role === ROLES.SUPER_ADMIN}
                value={form.superiorId}
                onChange={(e) =>
                  setForm({ ...form, superiorId: e.target.value.toUpperCase() })
                }
                placeholder="e.g. M-01"
              />
            </FormField>
          </div>
<div className="col-md-6">
            <FormField
              label="Access expires"
              hint={
                [ROLES.VOLUNTEER, ROLES.GUEST].includes(form.role)
                  ? "Required for Volunteer and Guest accounts."
                  : "Optional for permanent staff accounts."
              }
            >
              <Input
                type="date"
                min={new Date().toLocaleDateString("en-CA")}
                value={form.accessExpiresAt}
                onChange={(e) =>
                  setForm({ ...form, accessExpiresAt: e.target.value })
                }
              />
            </FormField>
          </div>
          {form.superiorId.trim() &&
            (() => {
              const superior = users.find(
                (u) =>
                  String(u.staffId || "").toLowerCase() ===
                    form.superiorId.trim().toLowerCase() &&
                  u.uid !== editing?.uid
              );
              return (
                <div className="col-12">
                  <div className="admin-card p-3 d-flex align-items-center gap-3 small">
                    {superior?.photoURL || superior?.photo ? (
                      <img
                        src={superior.photoURL || superior.photo}
                        alt=""
                        width="44"
                        height="44"
                        className="rounded-circle"
                        style={{ objectFit: "cover" }}
                      />
                    ) : (
                      <span
                        className="rounded-circle d-inline-flex align-items-center justify-content-center"
                        style={{
                          width: 44,
                          height: 44,
                          background: "var(--admin-surface-2, #29313b)",
                        }}
                      >
                        <i className="bi bi-person" />
                      </span>
                    )}
                    <span>
                      {superior ? (
                        <>
                          Reporting to:{" "}
                          <strong>
                            {superior.displayName || superior.name}
                          </strong>
                          <br />
                          {ROLE_LABELS[superior.role] || superior.role} ·{" "}
                          {superior.staffId}
                        </>
                      ) : (
                        <span className="text-warning">
                          No active user found for this Superior ID.
                        </span>
                      )}
                    </span>
                  </div>
                </div>
              );
            })()}
        </form>
      </Modal>
    </PageContainer>
  );
}
