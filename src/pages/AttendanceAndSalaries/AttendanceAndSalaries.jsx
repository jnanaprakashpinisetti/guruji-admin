import React, { useEffect, useMemo, useState } from "react";
import {
  PageContainer,
  PageHeader,
  Button,
  Input,
  Modal,
  Alert,
} from "../../components/componentRegistry";
import { useAuth } from "../../hooks/useAuth";
import { subscribeToEmployees } from "../../services/employees/employeeService";
import {
  attendanceMonthKey,
  saveAttendanceDay,
  clearAttendanceDay,
  subscribeEmployeeAttendance,
  listEmployeePayments,
  listEmployeeAttendance,
} from "../../services/employees/attendanceSalaryService";
import AttendanceCalendar from "./Components/AttendanceCalendar";

const TABS = ["Attendance", "Salaries", "Advances", "Leaves"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const monthIndex = (key) =>
  MONTHS.findIndex(
    (name) =>
      name.slice(0, 3).toUpperCase() ===
      String(key || "")
        .slice(3)
        .toUpperCase()
  );
const periodLabel = (key) => {
  const index = monthIndex(key);
  return index < 0
    ? key
    : `${MONTHS[index].slice(0, 3)} - ${String(key).slice(0, 2)}`;
};
const money = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN")}`;
const normalizedThrough = (value) => {
  const text = String(value || "")
    .toLowerCase()
    .replace(/[\s_-]/g, "");
  if (text.includes("upi")) return "upi";
  if (text.includes("cash")) return "cash";
  if (
    ["online", "bank", "bankaccount", "bancacc", "account", "netbanking"].some(
      (x) => text.includes(x)
    )
  )
    return "online";
  return "other";
};
const employeeName = (employee) =>
  [employee?.firstName, employee?.lastName].filter(Boolean).join(" ") || "—";
const actorText = (record) => {
  const actor = record.createdBy || record.updatedBy || record.givenBy;
  const name =
    typeof actor === "string"
      ? actor
      : actor?.displayName || actor?.name || actor?.email || "User";
  const timestamp = record.createdAtMs || record.updatedAtMs;
  return `${name}${
    timestamp ? ` · ${new Date(timestamp).toLocaleString("en-IN")}` : ""
  }`;
};

export default function AttendanceAndSalaries() {
  const { user } = useAuth();
  const now = new Date();
  const [tab, setTab] = useState("Attendance");
  const [employees, setEmployees] = useState([]);
  const [year, setYear] = useState(String(now.getFullYear()));
  const [month, setMonth] = useState(String(now.getMonth()));
  const [query, setQuery] = useState("");
  const [records, setRecords] = useState({});
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [attendanceMode, setAttendanceMode] = useState("present");
  const [error, setError] = useState("");
  const [payments, setPayments] = useState([]);
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [loadingSummary, setLoadingSummary] = useState(false);

  useEffect(
    () => subscribeToEmployees(setEmployees, (e) => setError(e.message)),
    []
  );
  const filteredEmployees = useMemo(
    () =>
      employees.filter((employee) =>
        `${employee.employeeId} ${employee.firstName} ${employee.lastName} ${employee.department}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [employees, query]
  );

  useEffect(() => {
    if (year === "All" || month === "All") {
      setRecords({});
      return undefined;
    }
    const unsubs = filteredEmployees.map((employee) =>
      subscribeEmployeeAttendance(
        employee.id,
        attendanceMonthKey(Number(year), Number(month)),
        (data) => setRecords((old) => ({ ...old, [employee.id]: data })),
        (e) => setError(e.message)
      )
    );
    return () => unsubs.forEach((unsubscribe) => unsubscribe());
  }, [filteredEmployees, year, month]);

  useEffect(() => {
    let active = true;
    if (tab === "Salaries" || tab === "Advances" || tab === "Leaves") {
      setLoadingSummary(true);
      const load =
        tab === "Leaves"
          ? Promise.all(
              filteredEmployees.map(async (employee) => ({
                employee,
                items: await listEmployeeAttendance(employee.id),
              }))
            )
          : Promise.all(
              filteredEmployees.map(async (employee) => ({
                employee,
                items: await listEmployeePayments(
                  employee.id,
                  tab === "Advances" ? "Advance" : "Salary"
                ),
              }))
            );
      load
        .then((rows) => {
          if (!active) return;
          if (tab === "Leaves")
            setAttendanceHistory(
              rows.flatMap((row) =>
                row.items.map((item) => ({ ...item, employee: row.employee }))
              )
            );
          else
            setPayments(
              rows.flatMap((row) =>
                row.items.map((item) => ({ ...item, employee: row.employee }))
              )
            );
        })
        .catch((e) => {
          if (active) setError(e.message || "Unable to load employee records.");
        })
        .finally(() => {
          if (active) setLoadingSummary(false);
        });
    }
    return () => {
      active = false;
    };
  }, [tab, filteredEmployees]);

  const mark = async (employee, day, status) => {
    try {
      const key = attendanceMonthKey(Number(year), Number(month));
      if (status === "clear") {
        await clearAttendanceDay(employee.id, key, day);
        setRecords((old) => {
          const next = { ...(old[employee.id] || {}) };
          delete next[String(day).padStart(2, "0")];
          return { ...old, [employee.id]: next };
        });
        return;
      }
      await saveAttendanceDay(employee.id, key, day, status, user);
      setRecords((old) => ({
        ...old,
        [employee.id]: {
          ...(old[employee.id] || {}),
          [String(day).padStart(2, "0")]: { status },
        },
      }));
    } catch (e) {
      setError(e.message);
    }
  };

  const periodMatches = (key) => {
    const keyYear = Number(`20${String(key || "").slice(0, 2)}`);
    const keyMonth = monthIndex(key);
    return (
      (year === "All" || keyYear === Number(year)) &&
      (month === "All" || keyMonth === Number(month))
    );
  };
  const availableYears = useMemo(
    () =>
      [
        ...new Set([
          String(now.getFullYear()),
          ...employees.map((employee) =>
            new Date(employee.joiningDate || employee.createdAtMs || Date.now())
              .getFullYear()
              .toString()
          ),
          ...payments
            .map((item) => `20${String(item.monthKey || "").slice(0, 2)}`)
            .filter((value) => value.length === 4),
          ...attendanceHistory
            .map((item) => `20${String(item.monthKey || "").slice(0, 2)}`)
            .filter((value) => value.length === 4),
        ]),
      ].sort((a, b) => Number(b) - Number(a)),
    [employees, payments, attendanceHistory]
  );
  const selectedPayments = payments.filter((item) =>
    periodMatches(item.monthKey)
  );
  const paymentGroups = useMemo(() => {
    const groups = new Map();
    selectedPayments.forEach((item) => {
      const key = item.monthKey;
      if (!groups.has(key))
        groups.set(key, {
          monthKey: key,
          items: [],
          employees: new Set(),
          upi: 0,
          cash: 0,
          online: 0,
          total: 0,
        });
      const group = groups.get(key);
      group.items.push(item);
      group.employees.add(item.employee?.id || item.employee?.employeeId);
      const amount = Number(item.amount || 0);
      group.total += amount;
      const method = normalizedThrough(
        item.through || item.paymentMode || item.mode
      );
      if (method === "upi") group.upi += amount;
      else if (method === "cash") group.cash += amount;
      else if (method === "online") group.online += amount;
    });
    return [...groups.values()].sort((a, b) =>
      b.monthKey.localeCompare(a.monthKey)
    );
  }, [selectedPayments]);
  const selectedAttendance = attendanceHistory.filter((item) =>
    periodMatches(item.monthKey)
  );
  const leaveGroups = useMemo(() => {
    const groups = new Map();
    selectedAttendance.forEach((item) => {
      const key = item.monthKey;
      if (!groups.has(key))
        groups.set(key, {
          monthKey: key,
          items: [],
          employeeStats: new Map(),
          leaves: 0,
          absents: 0,
        });
      const group = groups.get(key);
      group.items.push(item);
      const employeeId = item.employee?.id || item.employee?.employeeId;
      const status = String(item.status).toLowerCase();
      if (status === "leave" || status === "absent") {
        if (!group.employeeStats.has(employeeId))
          group.employeeStats.set(employeeId, {
            employee: item.employee,
            leaves: 0,
            absents: 0,
          });
        const stats = group.employeeStats.get(employeeId);
        if (status === "leave") {
          group.leaves += 1;
          stats.leaves += 1;
        }
        if (status === "absent") {
          group.absents += 1;
          stats.absents += 1;
        }
      }
    });
    return [...groups.values()].sort((a, b) =>
      b.monthKey.localeCompare(a.monthKey)
    );
  }, [selectedAttendance]);

  return (
    <PageContainer className="att-salary-page">
      <PageHeader
        title="Attendance & Salaries"
        subtitle="Manage employee attendance, salaries, advances and leave records."
      />
      <div className="att-salary-toolbar">
        <div className="admin-tabs">
          {TABS.map((item) => (
            <button
              type="button"
              className={`admin-tab ${tab === item ? "is-active" : ""}`}
              key={item}
              onClick={() => {
                setTab(item);
                setDetail(null);
              }}
            >
              {item}
            </button>
          ))}
        </div>
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search employee..."
        />
        <div className="att-salary-toolbar__period">
          <select
            className="form-select"
            value={year}
            onChange={(event) => setYear(event.target.value)}
          >
            <option value="All">All Years</option>
            {availableYears.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          <select
            className="form-select"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
          >
            <option value="All">All Months</option>
            {MONTHS.map((value, index) => (
              <option key={value} value={String(index)}>
                {value}
              </option>
            ))}
          </select>
        </div>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}

      {tab === "Attendance" && (
        <>
          <p className="text-muted small">
            Choose an action (Present, Absent, Leave or Clear), then click a
            date.{" "}
            {year === "All" || month === "All"
              ? "Select a specific year and month to mark attendance."
              : `Month key: ${attendanceMonthKey(
                  Number(year),
                  Number(month)
                )}.`}
          </p>
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <span className="small text-muted">Mark selected employee:</span>
              {[
                {
                  value: "present",
                  label: "Present",
                  cls: "btn-outline-success",
                },
                { value: "absent", label: "Absent", cls: "btn-outline-danger" },
                { value: "leave", label: "Leave", cls: "btn-outline-warning" },
                {
                  value: "clear",
                  label: "Clear",
                  cls: "btn-outline-secondary",
                },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`btn btn-sm ${item.cls} ${
                    attendanceMode === item.value ? "active" : ""
                  }`}
                  onClick={() => setAttendanceMode(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {/* TODO Enable this burton */}
            {/* {selected && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  setDetail({ kind: "attendance", employee: selected })
                }
              >
                View Attendance Report
              </Button>
            )} */}
          </div>
          {year === "All" || month === "All" ? (
            <div className="alert alert-info">
              Select a specific year and month to view or mark the attendance
              calendar. All-period selection is available for Salaries, Advances
              and Leaves reports.
            </div>
          ) : (
            <AttendanceCalendar
              employees={filteredEmployees}
              selectedEmployee={selected}
              records={records}
              year={Number(year)}
              month={Number(month)}
              attendanceMode={attendanceMode}
              onMark={mark}
              onEmployee={setSelected}
            />
          )}
        </>
      )}

      {(tab === "Salaries" || tab === "Advances") && (
        <div className="table-responsive">
          <table className="table admin-table table-hover align-middle">
            <thead>
              <tr>
                <th>Year & Month</th>
                <th>Total Emp</th>
                <th>Through UPI</th>
                <th>Through Cash</th>
                <th>Through Online</th>
                <th>Total Paid</th>
              </tr>
            </thead>
            <tbody>
              {paymentGroups.map((group) => (
                <tr
                  key={group.monthKey}
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setDetail({
                      kind: "payment-group",
                      group,
                      paymentType: tab,
                    })
                  }
                  onKeyDown={(event) =>
                    event.key === "Enter" &&
                    setDetail({
                      kind: "payment-group",
                      group,
                      paymentType: tab,
                    })
                  }
                >
                  <td>{periodLabel(group.monthKey)}</td>
                  <td>{group.employees.size}</td>
                  <td>{money(group.upi)}</td>
                  <td>{money(group.cash)}</td>
                  <td>{money(group.online)}</td>
                  <td>
                    <strong>{money(group.total)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loadingSummary && paymentGroups.length === 0 && (
            <div className="text-center text-muted p-4">
              No {tab.toLowerCase()} records found for the selected period.
            </div>
          )}
        </div>
      )}

      {tab === "Leaves" && (
        <div className="table-responsive">
          <table className="table admin-table table-hover align-middle">
            <thead>
              <tr>
                <th>Year & Month</th>
                <th>Total Emp</th>
                <th>Total Leaves</th>
                <th>Total Absents</th>
              </tr>
            </thead>
            <tbody>
              {leaveGroups.map((group) => (
                <tr
                  key={group.monthKey}
                  role="button"
                  tabIndex={0}
                  onClick={() => setDetail({ kind: "leave-group", group })}
                  onKeyDown={(event) =>
                    event.key === "Enter" &&
                    setDetail({ kind: "leave-group", group })
                  }
                >
                  <td>{periodLabel(group.monthKey)}</td>
                  <td>{group.employeeStats.size}</td>
                  <td>{group.leaves}</td>
                  <td>{group.absents}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loadingSummary && leaveGroups.length === 0 && (
            <div className="text-center text-muted p-4">
              No leave or absent records found for the selected period.
            </div>
          )}
        </div>
      )}

      <Modal
        open={detail?.kind === "payment-group"}
        onClose={() => setDetail(null)}
        title={`${detail?.paymentType || "Payment"} · ${
          detail ? periodLabel(detail.group.monthKey) : ""
        }`}
        size="xl"
        className="admin-modal-white"
      >
        {detail?.kind === "payment-group" && (
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Photo</th>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Amount</th>
                  <th>Through</th>
                  <th>Given By</th>
                </tr>
              </thead>
              <tbody>
                {detail.group.items.map((item) => (
                  <tr key={`${item.employee?.id}-${item.id}`}>
                    <td>
                      {item.employee?.photo?.url || item.employee?.photoUrl ? (
                        <img
                          className="employee-table-photo"
                          src={
                            item.employee.photo?.url || item.employee.photoUrl
                          }
                          alt=""
                        />
                      ) : (
                        <span className="employee-table-photo employee-table-photo--empty">
                          <i className="bi bi-person" />
                        </span>
                      )}
                    </td>
                    <td>{item.employee?.employeeId || "—"}</td>
                    <td>{employeeName(item.employee)}</td>
                    <td>{money(item.amount)}</td>
                    <td>{item.through || item.paymentMode || "—"}</td>
                    <td>{actorText(item)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
      <Modal
        open={detail?.kind === "leave-group"}
        onClose={() => setDetail(null)}
        title={`Leaves & Absents · ${
          detail ? periodLabel(detail.group.monthKey) : ""
        }`}
        size="lg"
        className="admin-modal-white"
      >
        {detail?.kind === "leave-group" && (
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Photo</th>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Leaves</th>
                  <th>Absents</th>
                </tr>
              </thead>
              <tbody>
                {[...detail.group.employeeStats.values()].map((item) => (
                  <tr key={item.employee?.id || item.employee?.employeeId}>
                    <td>
                      {item.employee?.photo?.url || item.employee?.photoUrl ? (
                        <img
                          className="employee-table-photo"
                          src={
                            item.employee.photo?.url || item.employee.photoUrl
                          }
                          alt=""
                        />
                      ) : (
                        <span className="employee-table-photo employee-table-photo--empty">
                          <i className="bi bi-person" />
                        </span>
                      )}
                    </td>
                    <td>{item.employee?.employeeId || "—"}</td>
                    <td>{employeeName(item.employee)}</td>
                    <td>{item.leaves}</td>
                    <td>{item.absents}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>
      <Modal
        open={detail?.kind === "attendance"}
        onClose={() => setDetail(null)}
        title={`${
          detail?.employee?.employeeId || "Employee"
        } · Attendance Report`}
        className="admin-modal-white"
      >
        <div className="table-responsive">
          <table className="table table-sm">
            <thead>
              <tr>
                <th>Date</th>
                <th>Status</th>
                <th>Updated By</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(records[detail?.employee?.id] || {})
                .sort(([a], [b]) => Number(a) - Number(b))
                .map(([day, row]) => (
                  <tr key={day}>
                    <td>{`${String(day).padStart(2, "0")} ${
                      MONTHS[Number(month)]
                    } ${year}`}</td>
                    <td>{row.status}</td>
                    <td>{row.updatedBy || "—"}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </Modal>
    </PageContainer>
  );
}
