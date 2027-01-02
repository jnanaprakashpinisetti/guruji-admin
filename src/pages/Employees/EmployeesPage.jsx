import React, { useEffect, useMemo, useState } from "react";
import {
  PageContainer,
  PageHeader,
  Button,
  DataTable,
  Input,
  Modal,
  FormField,
  Textarea,
  Alert,
} from "../../components/componentRegistry";
import { useAuth } from "../../hooks/useAuth";
import { usePermissions } from "../../hooks/usePermissions";
import { ROLES } from "../../authorization/roles";
import {
  archiveEmployee,
  saveEmployee,
  subscribeToEmployees,
} from "../../services/employees/employeeService";
import { listManagedUsers } from "../../services/users/userManagementService";
import EmployeeForm from "./Components/EmployeeForm";
import EmployeeInfoModal from "./EmployeeInfoModal";
import { formatDateTime } from "../../utils/dateFormat";

export default function EmployeesPage() {
  const { user } = useAuth();
  const { can } = usePermissions();
  const admin = [ROLES.ADMIN, ROLES.SUPER_ADMIN].includes(user?.role);
  const [rows, setRows] = useState([]),
    [loading, setLoading] = useState(true),
    [query, setQuery] = useState("");
  const [employeeFilters, setEmployeeFilters] = useState({
    department: "",
    role: "",
    gender: "",
  });
  const [formOpen, setFormOpen] = useState(false),
    [editing, setEditing] = useState(null),
    [selected, setSelected] = useState(null);
  const [users, setUsers] = useState([]),
    [saving, setSaving] = useState(false),
    [error, setError] = useState("");
  const [deleting, setDeleting] = useState(null),
    [reason, setReason] = useState("");
  useEffect(
    () =>
      subscribeToEmployees(
        (data) => {
          setRows(data);
          setLoading(false);
        },
        (e) => {
          setError(e.message);
          setLoading(false);
        }
      ),
    []
  );
  // Load supervisor profiles from the same Admin > Users source used by AdminPage.
  // Keep this independent of employee records so staffId/displayName are available.
  useEffect(() => {
    let active = true;
    listManagedUsers()
      .then((data) => {
        if (!active) return;
        const now = Date.now();
        setUsers(
          (Array.isArray(data) ? data : []).filter(
            (u) =>
              String(u.status || "active").toLowerCase() === "active" &&
              (!u.accessExpiresAt || Number(u.accessExpiresAt) > now)
          )
        );
      })
      .catch((e) => {
        if (active)
          setError(
            e.message || "Unable to load Admin user details for supervisors."
          );
      });
    return () => {
      active = false;
    };
  }, []);
  const departments = useMemo(
    () => [...new Set(rows.map((x) => x.department).filter(Boolean))].sort(),
    [rows]
  );
  const roles = useMemo(
    () => [...new Set(rows.map((x) => x.role).filter(Boolean))].sort(),
    [rows]
  );
  const filtered = useMemo(
    () =>
      rows.filter(
        (x) =>
          `${x.employeeId} ${x.firstName} ${x.lastName} ${x.department} ${x.role} ${x.supervisorName}`
            .toLowerCase()
            .includes(query.toLowerCase()) &&
          (!employeeFilters.department ||
            x.department === employeeFilters.department) &&
          (!employeeFilters.role || x.role === employeeFilters.role) &&
          (!employeeFilters.gender || x.gender === employeeFilters.gender)
      ),
    [rows, query, employeeFilters]
  );
  const openEdit = (employee) => {
    setSelected(null);
    setEditing(employee);
    setFormOpen(true);
  };
  const save = async (values) => {
    setSaving(true);
    setError("");
    try {
      await saveEmployee(values, user, editing?.id || "");
      setFormOpen(false);
      setEditing(null);
      setSelected(null);
    } catch (e) {
      setError(e.message || "Unable to save employee.");
      throw e;
    } finally {
      setSaving(false);
    }
  };
  const remove = async () => {
    try {
      await archiveEmployee(deleting, reason, user);
      setDeleting(null);
      setReason("");
      setSelected(null);
    } catch (e) {
      setError(e.message);
    }
  };
  const columns = [
    {
      key: "photo",
      header: "Photo",
      sort: false,
      render: (_, r) =>
        r.photo?.url ? (
          <img className="employee-table-photo" src={r.photo.url} alt="" />
        ) : (
          <span className="employee-table-photo employee-table-photo--empty">
            <i className="bi bi-person" />
          </span>
        ),
    },
    {
      key: "employeeId",
      header: "ID",
      render: (_, r) => (
        <>
          <strong>{r.employeeId}</strong>
          <small className="d-block text-muted">
            {r.createdBy?.name || "—"}
          </small>
        </>
      ),
    },
    {
      key: "name",
      header: "Name",
      sortValue: (r) => `${r.firstName} ${r.lastName}`,
      render: (_, r) => (
        <>
          <strong>{[r.firstName, r.lastName].filter(Boolean).join(" ")}</strong>
          <small className="d-block text-muted">
            {formatDateTime(r.createdAtMs)}
          </small>
        </>
      ),
    },
    { key: "gender", header: "Gender", render: (_, r) => r.gender || "—" },
    { key: "department", header: "Department" },
    {
      key: "supervisor",
      header: "Supervisor",
      render: (_, r) => (
        <>
          {r.supervisorId || "—"}
          <small className="d-block text-muted">{r.supervisorName || ""}</small>
        </>
      ),
    },
    {
      key: "actions",
      header: "Action",
      sort: false,
      render: (_, r) => (
        <div className="employee-row-actions">
          <button type="button" title="View" onClick={() => setSelected(r)}>
            <i className="bi bi-eye" />
          </button>
          {admin && (
            <>
              <button type="button" title="Edit" onClick={() => openEdit(r)}>
                <i className="bi bi-pencil" />
              </button>
              <button
                type="button"
                title="Delete"
                onClick={() => {
                  setDeleting(r);
                  setReason("");
                }}
              >
                <i className="bi bi-trash" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];
  return (
    <PageContainer className="employees-page">
      <PageHeader
        title="Employees"
        subtitle="Manage employee profiles, records and employment details."
      />
       {admin && (
        <div className="employees-add-action">
          <Button
            variant="action"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <i className="bi bi-plus-lg me-2" />
            Add Employee
          </Button>
        </div>
      )}
      {error && <Alert variant="danger">{error}</Alert>}
      <div className="employees-toolbar">
        
        <div className="employees-toolbar__filters">
            <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search employee ID, name, department..."
        />
          <select
            className="form-select"
            value={employeeFilters.department}
            onChange={(e) =>
              setEmployeeFilters((f) => ({ ...f, department: e.target.value }))
            }
          >
            <option value="">All Departments</option>
            {departments.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
          <select
            className="form-select"
            value={employeeFilters.role}
            onChange={(e) =>
              setEmployeeFilters((f) => ({ ...f, role: e.target.value }))
            }
          >
            <option value="">All Roles</option>
            {roles.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
          <select
            className="form-select"
            value={employeeFilters.gender}
            onChange={(e) =>
              setEmployeeFilters((f) => ({ ...f, gender: e.target.value }))
            }
          >
            <option value="">All Genders</option>
            {["Male", "Female", "Other"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <Button
            variant="secondary"
            className="admin-reset-button"
            onClick={() => {
              setQuery("");
              setEmployeeFilters({ department: "", role: "", gender: "" });
            }}
          >
            Reset
          </Button>
        </div>
      </div>
     
      <DataTable
        columns={columns}
        data={filtered}
        loading={loading}
        rowKey="id"
        sortable={false}
        onRowClick={setSelected}
        emptyTitle="No employees found"
        emptyDescription="Add an employee to begin managing staff records."
      />
      <Modal
        open={formOpen}
        onClose={() => !saving && setFormOpen(false)}
        title={editing ? "Edit Employee" : "Create Employee"}
        size="xl"
        className="employee-form-modal"
      >
        <EmployeeForm
          key={editing?.id || "new"}
          initial={editing || {}}
          users={users}
          onSubmit={save}
          onCancel={() => setFormOpen(false)}
          submitting={saving}
          mode={editing ? "edit" : "create"}
        />
      </Modal>
      <EmployeeInfoModal
        employee={selected}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        allowEdit={admin}
        onEdit={openEdit}
      />
      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title={`Move ${deleting?.employeeId || "employee"} to Existing`}
        className="admin-modal-white"
      >
        <p>
          This employee will be moved to the Existing list and removed from
          active employees.
        </p>
        <FormField label="Reason for removal" required>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="Enter reason..."
          />
        </FormField>
        <div className="d-flex justify-content-end gap-2 mt-3">
          <Button variant="secondary" onClick={() => setDeleting(null)}>
            Cancel
          </Button>
          <Button color="danger" disabled={!reason.trim()} onClick={remove}>
            Confirm Delete
          </Button>
        </div>
      </Modal>
    </PageContainer>
  );
}
