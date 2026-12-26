import React, { useCallback, useEffect, useMemo, useState } from "react";
import { PERMISSIONS, PERMISSION_GROUPS } from "../../authorization/permissions";
import { ROLES, ROLE_LABELS, ROLE_LEVELS, normalizeRoleId } from "../../authorization/roles";
import { DEFAULT_ROLE_PERMISSIONS } from "../../authorization/permissionService";
import defaultUserPhoto from "../../assets/user_icon.svg";
import { useAuth } from "../../hooks/useAuth";
import { usePermissions } from "../../hooks/usePermissions";
import {
  listManagedUsers,
  createManagedUser,
  updateManagedUser,
  sendManagedUserReset,
  listRoleDefinitions,
  saveRoleDefinition,
  writeUserAudit,
  listUserAudit,
  removeManagedUser,
} from "../../services/users/userManagementService";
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
  SuccessModal,
} from "../../components/componentRegistry";
import { formatDate, formatDateTime } from "../../utils/dateFormat";

const ROLE_OPTIONS = Object.entries(ROLE_LABELS)
  .map(([value, label]) => ({ value, label }));
const ROLE_DESCRIPTIONS = {
  [ROLES.SUPER_ADMIN]: "Full application ownership and security administration.",
  [ROLES.ADMIN]: "Manage assigned users and day-to-day administration.",
  [ROLES.MANAGER]: "Manage operational teams and assigned business workflows.",
  [ROLES.EMPLOYEE]: "Access assigned employee and operational functions.",
  [ROLES.VOLUNTEER]: "Access assigned volunteer and service functions.",
  [ROLES.GUEST]: "Limited view-only access to explicitly permitted areas.",
};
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
  const [successOpen, setSuccessOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blankForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [detailsUser, setDetailsUser] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [permissionEditorOpen, setPermissionEditorOpen] = useState(false);
  const [userPermissionOverrides, setUserPermissionOverrides] = useState({ allow: [], deny: [] });

  const isSuperAdmin = access.role === ROLES.SUPER_ADMIN;
  const canManageAccounts = isSuperAdmin || access.role === ROLES.ADMIN;
  const availableRoleOptions = ROLE_OPTIONS.filter((option) =>
    isSuperAdmin
      ? true
      : option.value !== ROLES.SUPER_ADMIN &&
        ROLE_LEVELS[option.value] < (ROLE_LEVELS[access.role] || 0)
  );
  const canManageUsers =
    isSuperAdmin ||
    access.can(PERMISSIONS.USERS_CREATE) ||
    access.can(PERMISSIONS.USERS_UPDATE);
  const canManageRoles = isSuperAdmin;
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
        } ${row.role || ""}`.toLowerCase().includes(search.toLowerCase()) &&
        (!roleFilter || normalizeRoleId(row.role) === roleFilter) &&
        (!statusFilter || (row.accessExpiresAt && Date.now() >= row.accessExpiresAt ? "expired" : String(row.status || "active").toLowerCase()) === statusFilter)
      ),
    [users, search, roleFilter, statusFilter]
  );
  const openCreate = () => {
    setEditing(null);
    setForm(blankForm);
    setFormErrors({});
    setModalOpen(true);
  };
  const openEdit = (row) => {
    setEditing(row);
    setFormErrors({});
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
  const requestSaveUser = (event) => {
    event.preventDefault();
    const errors = {};
    if (!form.displayName.trim()) errors.displayName = "Full name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = "Enter a valid email address.";
    if (!/^[a-z0-9._-]{3,30}$/.test(form.username)) errors.username = "Use 3–30 letters, numbers, dots, underscores or hyphens.";
    if (!editing && String(form.password || "").length < 6) errors.password = "Password must contain at least 6 characters.";
    if (form.role !== ROLES.SUPER_ADMIN && !form.superiorId.trim()) errors.superiorId = "Reporting superior is required.";
    if ([ROLES.VOLUNTEER, ROLES.GUEST].includes(form.role) && !form.accessExpiresAt) errors.accessExpiresAt = "Expiry date is required for this role.";
    setFormErrors(errors);
    if (Object.keys(errors).length) return;
    setConfirmAction({ type: "save-user" });
  };
  const requestSavePermissions = () => setConfirmAction({ type: "save-permissions" });
  const closeUserForm = () => setConfirmAction({ type: "discard-user" });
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
          targetUid: editing.uid,
          before: { displayName: editing.displayName, role: editing.role, status: editing.status, accessExpiresAt: editing.accessExpiresAt, superiorUid: editing.superiorUid },
          after: changes,
        });
        setNotice("User profile updated.");
      } else {
        const created = await createManagedUser({
          ...form,
          ...changes,
          createdBy: user.uid,
        });
        await writeUserAudit("USER_CREATED", created.uid, {
          targetUid: created.uid,
          after: { role: created.role, staffId: created.staffId, displayName: created.displayName, email: created.email, status: created.status, accessExpiresAt: created.accessExpiresAt },
        });
        setNotice(`Account created. User ID: ${created.staffId}`);
      }
      setModalOpen(false);
      setSuccessMessage(editing ? "User profile updated successfully." : "User account created successfully.");
      setSuccessOpen(true);
      await load();
    } catch (e) {
      setError(e.message || "Unable to save user.");
    } finally {
      setSaving(false);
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
      await writeUserAudit("ROLE_PERMISSIONS_UPDATED", roleId, { roleId, permissions: next });
      setNotice(`${ROLE_LABELS[roleId]} permissions updated.`);
      setSuccessMessage(`${ROLE_LABELS[roleId]} permissions updated successfully.`);
      setSuccessOpen(true);
    } catch (e) {
      setError(e.message || "Unable to save role permissions.");
    }
  };

  const openDetails = async (row) => {
    setDetailsUser(row);
    setUserPermissionOverrides({ allow: row.permissionOverrides?.allow || [], deny: row.permissionOverrides?.deny || [] });
    setHistory([]);
    if (!canManageRoles && access.role !== ROLES.ADMIN) {
      setHistory([]);
      setHistoryLoading(false);
      return;
    }
    setHistoryLoading(true);
    try {
      const rows = await listUserAudit(row.uid);
      setHistory(rows);
    } catch (e) {
      setError(e.message || "Unable to load user history.");
    } finally {
      setHistoryLoading(false);
    }
  };
  const performConfirmedAction = async () => {
    if (!confirmAction) return;
    const action = confirmAction;
    if (action.type === "save-user") {
      setConfirmAction(null);
      await saveUser({ preventDefault() {} });
      return;
    }
    if (action.type === "save-permissions") {
      setConfirmAction(null);
      await saveIndividualPermissions();
      return;
    }
    if (action.type === "discard-user") {
      setConfirmAction(null);
      setModalOpen(false);
      return;
    }
    setSaving(true);
    try {
      if (action.type === "reset") {
        await sendManagedUserReset(action.row.email);
        await writeUserAudit("PASSWORD_RESET_REQUESTED", action.row.uid, { targetUid: action.row.uid, email: action.row.email });
        setNotice(`Password reset email sent to ${action.row.email}.`);
      } else if (action.type === "toggle") {
        await updateManagedUser(action.row.uid, {
          status: String(action.row.status || "active").toLowerCase() === "active" ? "inactive" : "active",
        }, user.uid);
        await writeUserAudit(String(action.row.status || "active").toLowerCase() === "active" ? "USER_DEACTIVATED" : "USER_ACTIVATED", action.row.uid, { targetUid: action.row.uid });
        setNotice(String(action.row.status || "active").toLowerCase() === "active" ? "User deactivated." : "User activated.");
      } else if (action.type === "remove") {
        await removeManagedUser(action.row.uid, "Removed by administrator");
        setNotice("User profile marked as removed. Firebase Authentication sign-in must also be disabled through a trusted Admin SDK process.");
        setDetailsUser(null);
      }
      setConfirmAction(null);
      await load();
    } catch (e) {
      setError(e.message || "The requested action could not be completed.");
    } finally {
      setSaving(false);
    }
  };

  const saveIndividualPermissions = async () => {
    if (!detailsUser) return;
    setSaving(true);
    try {
      await updateManagedUser(detailsUser.uid, { permissionOverrides: userPermissionOverrides }, user.uid);
      await writeUserAudit("USER_PERMISSIONS_UPDATED", detailsUser.uid, { targetUid: detailsUser.uid, permissionOverrides: userPermissionOverrides });
      setDetailsUser((current) => ({ ...current, permissionOverrides: userPermissionOverrides }));
      setPermissionEditorOpen(false);
      setNotice("Individual permissions updated.");
      setSuccessMessage("Individual permissions updated successfully.");
      setSuccessOpen(true);
      await load();
    } catch (e) {
      setError(e.message || "Unable to update individual permissions.");
    } finally { setSaving(false); }
  };

  const columns = [
    {
      key: "photoURL",
      header: "Photo",
      sort: false,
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
      sortValue: (row) => row.displayName || row.email || "",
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
      sortValue: (row) => normalizeRoleId(row.role) || "",
      render: (v, row) => (
        <span className="admin-badge admin-badge--info">
          {ROLE_LABELS[normalizeRoleId(v || row.roles?.[0])] || v || "Unassigned"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortValue: (row) => row.accessExpiresAt && Date.now() > row.accessExpiresAt ? "expired" : row.status || "active",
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
      sortValue: (row) => row.accessExpiresAt || 0,
      render: (v) => (v ? formatDate(v) : "No expiry"),
    },
    {
      key: "actions",
      header: "Actions",
      sort: false,
      render: (_, row) => (
        <div className="d-flex gap-2 flex-wrap" onClick={(event) => event.stopPropagation()}>
          <Button size="sm" variant="secondary" onClick={() => openEdit(row)} title="Edit user" aria-label="Edit user"><i className="bi bi-pencil" /></Button>
          <Button size="sm" variant="ghost" onClick={() => setConfirmAction({type:"reset",row})} title="Send password reset" aria-label="Send password reset"><i className="bi bi-key" /></Button>
          {canManageAccounts && normalizeRoleId(row.role) !== ROLES.SUPER_ADMIN && ROLE_LEVELS[normalizeRoleId(row.role)] < ROLE_LEVELS[access.role] && <>
            <Button size="sm" variant="ghost" onClick={() => setConfirmAction({type:"toggle",row})} title="Activate or deactivate" aria-label="Activate or deactivate"><i className="bi bi-person-check" /></Button>
            <Button size="sm" variant="danger" onClick={() => setConfirmAction({type:"remove",row})} title="Remove user" aria-label="Remove user"><i className="bi bi-person-x" /></Button>
          </>}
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
              ["Active", users.filter((u) => String(u.status || "active").toLowerCase() === "active" && !(u.accessExpiresAt && Date.now() >= u.accessExpiresAt)).length, "bi-person-check"],
              ["Inactive", users.filter((u) => String(u.status || "").toLowerCase() === "inactive").length, "bi-person-x"],
              ["Super Admin", users.filter((u) => normalizeRoleId(u.role) === ROLES.SUPER_ADMIN).length, "bi-shield-lock"],
              ["Admins", users.filter((u) => normalizeRoleId(u.role) === ROLES.ADMIN).length, "bi-shield"],
              ["Employees", users.filter((u) => normalizeRoleId(u.role) === ROLES.EMPLOYEE).length, "bi-person-badge"],
              ["Managers", users.filter((u) => normalizeRoleId(u.role) === ROLES.MANAGER).length, "bi-person-gear"],
              ["Volunteers", users.filter((u) => normalizeRoleId(u.role) === ROLES.VOLUNTEER).length, "bi-heart"],
              ["Guests", users.filter((u) => normalizeRoleId(u.role) === ROLES.GUEST).length, "bi-person"],
              ["Expired", users.filter((u) => u.accessExpiresAt && Date.now() >= u.accessExpiresAt).length, "bi-hourglass-bottom"],
            ].map(([label, count, icon]) => (
              <div className="col-6 col-md-4 col-xl" key={label}>
                <button type="button" className="admin-card p-2 h-100 w-100 text-start" onClick={() => {
                  setTab("users");
                  const roleByLabel = { "Super Admin": ROLES.SUPER_ADMIN, Admins: ROLES.ADMIN, Employees: ROLES.EMPLOYEE, Managers: ROLES.MANAGER, Volunteers: ROLES.VOLUNTEER, Guests: ROLES.GUEST };
                  setRoleFilter(roleByLabel[label] || "");
                  setStatusFilter(label === "Active" ? "active" : label === "Inactive" ? "inactive" : label === "Expired" ? "expired" : "");
                  if (label === "Total Users") setSearch("");
                }}>
                  <div className="d-flex align-items-center justify-content-between">
                    <span className="small text-muted">{label}</span>
                    <i className={`bi ${icon} text-info`} aria-hidden="true" />
                  </div>
                  <div className="h3 mb-0 mt-2 text-info opacity-50">{count}</div>
                </button>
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
              <div className="d-flex gap-2 flex-wrap mb-3">
                <div style={{ maxWidth: 420, flex: "1 1 260px" }}>
                  <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email, username or user ID…" />
                </div>
                <Button variant="secondary" onClick={() => {setSearch("");setRoleFilter("");setStatusFilter("");}}>Reset filters</Button>
              </div>
              <DataTable
                columns={columns}
                data={filteredUsers}
                rowKey="uid"
                onRowClick={openDetails}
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
                Permissions are generated for every existing navigation module and action. Super Admin retains full access and cannot be restricted here. Role templates are applied at sign-in; refresh the session after changing a template.
              </p>
              {Object.entries(ROLE_LABELS)
                .filter(([id]) => id !== ROLES.SUPER_ADMIN)
                .map(([id, label]) => {
                  const selected =
                    roleDefinitions[id]?.permissions ||
                    DEFAULT_ROLE_PERMISSIONS[id] ||
                    [];
                  return (
                    <details className="admin-card p-3 mb-3" key={id}>
                      <summary className="fw-semibold d-flex justify-content-between gap-3">
                        <span>{label} <span className="small text-muted">· Level {ROLE_LEVELS[id]}</span></span>
                        <span className="small text-muted">{users.filter((entry) => normalizeRoleId(entry.role) === id).length} users · {selected.length} permissions</span>
                      </summary>
                      <p className="small text-muted mt-2 mb-0">{ROLE_DESCRIPTIONS[id]} <StatusBadge status="active">Active system role</StatusBadge></p>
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
                                  disabled={false}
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
        onClose={closeUserForm}
        title={editing ? "Edit user" : "Create user"}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={closeUserForm}>
              Cancel
            </Button>
            <Button type="submit" form="managed-user-form" loading={saving}>
              {editing ? "Save changes" : "Create account"}
            </Button>
          </>
        }
      >
        <form id="managed-user-form" onSubmit={requestSaveUser} className="row g-3">
          <div className="col-md-6">
            <FormField label="Full name" required error={formErrors.displayName}>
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
            <FormField label="Email address" required error={formErrors.email}>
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
              error={formErrors.username}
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
                error={formErrors.password}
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
              error={formErrors.superiorId}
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
              error={formErrors.accessExpiresAt}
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
      <Modal open={Boolean(detailsUser)} onClose={() => setDetailsUser(null)} title="User details & activity" size="full">
        {detailsUser && <div className="row g-3">
          <div className="col-12 d-flex align-items-center gap-3">
            <img src={detailsUser.photoURL || detailsUser.photoUrl || detailsUser.profilePhoto || defaultUserPhoto} onError={(e)=>{e.currentTarget.onerror=null;e.currentTarget.src=defaultUserPhoto;}} alt="" className="rounded-circle" width="64" height="64" />
            <div><h3 className="h5 mb-1">{detailsUser.displayName || "Unnamed user"}</h3><div className="small text-muted">{detailsUser.staffId || "No ID"} · {detailsUser.email}</div></div>
          </div>
          <div className="col-md-6"><div className="admin-card p-3 h-100"><h4 className="h6">Account information</h4>
            <dl className="row small mb-0">
              <dt className="col-5">Role</dt><dd className="col-7">{ROLE_LABELS[normalizeRoleId(detailsUser.role)] || detailsUser.role || "—"}</dd>
              <dt className="col-5">Status</dt><dd className="col-7">{detailsUser.status || "active"}</dd>
              <dt className="col-5">Created</dt><dd className="col-7">{detailsUser.createdAt ? formatDateTime(detailsUser.createdAt) : "—"}</dd>
              <dt className="col-5">Expiry</dt><dd className="col-7">{detailsUser.accessExpiresAt ? formatDate(detailsUser.accessExpiresAt) : "No expiry"}</dd>
              <dt className="col-5">Last login</dt><dd className="col-7">{detailsUser.lastLoginAt ? formatDateTime(detailsUser.lastLoginAt) : "Not recorded"}</dd>
              <dt className="col-5">Created by</dt><dd className="col-7">{detailsUser.createdBy || "—"}</dd>
              <dt className="col-5">Superior</dt><dd className="col-7">{detailsUser.superiorUid || "—"}</dd>
            </dl></div></div>
          <div className="col-md-6"><div className="admin-card p-3 h-100"><h4 className="h6">Personal information</h4>
            <dl className="row small mb-0"><dt className="col-5">Mobile</dt><dd className="col-7">{detailsUser.mobile || detailsUser.phone || "—"}</dd><dt className="col-5">Address</dt><dd className="col-7">{detailsUser.address || "—"}</dd><dt className="col-5">Updated</dt><dd className="col-7">{detailsUser.updatedAt ? formatDateTime(detailsUser.updatedAt) : "—"}</dd><dt className="col-5">Updated by</dt><dd className="col-7">{detailsUser.updatedBy || "—"}</dd></dl></div></div>
          <div className="col-12"><h4 className="h6">Activity history</h4>
            {!canManageRoles && access.role !== ROLES.ADMIN ? <p className="small text-muted">You do not have permission to view activity history.</p> : historyLoading ? <p className="small text-muted">Loading history…</p> : history.length ? <ol className="admin-user-timeline">{history.map((item)=><li key={item.id}><strong>{String(item.action || "Activity").replaceAll("_"," ")}</strong><div className="small text-muted">{item.actorId || "Unknown actor"} · {item.createdAt ? formatDateTime(item.createdAt) : "—"}</div><pre className="small text-muted text-wrap mb-0">{JSON.stringify(item.details || {}, null, 2)}</pre></li>)}</ol> : <p className="small text-muted">No audit events are recorded for this account yet.</p>}
          </div>
          <div className="col-12 d-flex gap-2 flex-wrap">
            <Button variant="primary" onClick={()=>{setDetailsUser(null);openEdit(detailsUser);}}>Edit user</Button>
            {(isSuperAdmin || access.role === ROLES.ADMIN) && <Button variant="action" onClick={()=>setPermissionEditorOpen(true)}>Manage permissions</Button>}
            <Button variant="info" onClick={()=>setConfirmAction({type:"reset",row:detailsUser})}>Send password reset</Button>
            {canManageAccounts && normalizeRoleId(detailsUser.role) !== ROLES.SUPER_ADMIN && ROLE_LEVELS[normalizeRoleId(detailsUser.role)] < ROLE_LEVELS[access.role] && <Button variant={detailsUser.status === "active" ? "warning" : "success"} onClick={()=>setConfirmAction({type:"toggle",row:detailsUser})}>{detailsUser.status === "active" ? "Deactivate" : "Activate"}</Button>} {canManageAccounts && normalizeRoleId(detailsUser.role) !== ROLES.SUPER_ADMIN && <Button variant="danger" onClick={()=>setConfirmAction({type:"remove",row:detailsUser})}>Remove user</Button>}
          </div>
        </div>}
      </Modal>
      <Modal open={permissionEditorOpen} onClose={()=>setPermissionEditorOpen(false)} title="Manage individual permissions" size="full" footer={<><Button variant="secondary" onClick={()=>setPermissionEditorOpen(false)}>Cancel</Button><Button loading={saving} onClick={requestSavePermissions}>Save permissions</Button></>}>
        <p className="small text-muted">Allow grants a permission beyond the role template. Deny explicitly removes it. Super Admin always retains full access.</p>
        {PERMISSION_GROUPS.map((group) => <section className="mb-3" key={group.label}><h3 className="h6">{group.label}</h3><div className="row g-2">{group.permissions.map((permission) => <div className="col-12 col-md-6 col-xl-4 admin-permission-cell" key={permission}><div className="small fw-semibold text-break">{permission}</div><div className="d-flex gap-3 mt-2 small"><label className="text-success"><input type="checkbox" checked={userPermissionOverrides.allow.includes(permission)} onChange={(e)=>setUserPermissionOverrides((old)=>({allow:e.target.checked?[...new Set([...old.allow,permission])]:old.allow.filter((v)=>v!==permission),deny:old.deny.filter((v)=>v!==permission)}))}/> Allow</label><label className="text-danger"><input type="checkbox" checked={userPermissionOverrides.deny.includes(permission)} onChange={(e)=>setUserPermissionOverrides((old)=>({deny:e.target.checked?[...new Set([...old.deny,permission])]:old.deny.filter((v)=>v!==permission),allow:old.allow.filter((v)=>v!==permission)}))}/> Deny</label></div></div>)}</div></section>)}
      </Modal>
      <SuccessModal open={successOpen} title="Saved Successfully" message={successMessage} onClose={()=>setSuccessOpen(false)}/>
      <Modal open={Boolean(confirmAction)} onClose={()=>setConfirmAction(null)} title={["save-user", "save-permissions", "discard-user"].includes(confirmAction?.type) ? "Confirm action" : "Confirm account action"} footer={<><Button variant="secondary" onClick={()=>setConfirmAction(null)}>Cancel</Button><Button variant={confirmAction?.type === "remove" ? "danger" : "primary"} loading={saving} onClick={performConfirmedAction}>Confirm</Button></>}>
        {confirmAction && (confirmAction.type === "save-user" ? <p>Confirm that you want to {editing ? "save changes to" : "create"} this user account?</p> : confirmAction.type === "save-permissions" ? <p>Confirm that you want to save these individual permission changes?</p> : confirmAction.type === "discard-user" ? <p>Discard the current form and lose unsaved changes?</p> : <p>Are you sure you want to {confirmAction.type === "remove" ? "remove" : confirmAction.type === "reset" ? "send a password reset email to" : String(confirmAction.row.status || "active").toLowerCase() === "active" ? "deactivate" : "activate"} <strong>{confirmAction.type === "reset" ? confirmAction.row.email : confirmAction.row.displayName || confirmAction.row.email}</strong>?</p>)}
      </Modal>
    </PageContainer>
  );
}
