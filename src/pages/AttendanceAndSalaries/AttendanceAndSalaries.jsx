import React, { useEffect, useMemo, useState } from "react";
import {
  PageContainer,
  PageHeader,
  Button,
  Input,
  Modal,
  FormField,
  Select,
  Textarea,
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
} from "../../services/employees/attendanceSalaryService";
import AttendanceCalendar from "./Components/AttendanceCalendar";

const TABS = ["Attendance", "Salaries", "Advances", "Leaves"];
function useCalendarEvents(year, month) {
  const [events, setEvents] = useState([]);
  const [calendarNote, setCalendarNote] = useState(
    "Calendar configuration is required."
  );
  useEffect(() => {
    const apiKey = String(
      import.meta.env.VITE_GOOGLE_CALENDAR_API_KEY || ""
    ).trim();
    const isPlaceholder = (value) =>
      !value ||
      /^(your[_ -]?.*|replace[_ -]?.*|<.*>)$/i.test(value) ||
      /your_google_api_key/i.test(value);
    

    const normalizeCalendarId = (value) => {
      const id = String(value || "").trim();
      if (!id || /^(your[_ -]?.*|replace[_ -]?.*|<.*>)$/i.test(id)) return "";
      // Accept the short alias previously used in the .env file.
      if (id === "en.indian")
        return "en.indian#holiday@group.v.calendar.google.com";
      return id;
    };
    const configuredIds = [].filter(Boolean);
    const calendarIds = [...new Set(configuredIds)];
    const start = new Date(year, month, 1, 0, 0, 0);
    const end = new Date(year, month + 1, 1, 0, 0, 0);
    const controller = new AbortController();
    setCalendarNote("Loading Google and Hindu festival calendars…");

    const loadCalendar = async (calendarId) => {
      const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(
        calendarId
      )}/events?key=${encodeURIComponent(apiKey)}&timeMin=${encodeURIComponent(
        start.toISOString()
      )}&timeMax=${encodeURIComponent(
        end.toISOString()
      )}&singleEvents=true&orderBy=startTime&maxResults=250`;
      const response = await fetch(url, { signal: controller.signal });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message =
          body.error?.message ||
          `Google Calendar API returned ${response.status}`;
        throw new Error(`${calendarId}: ${message}`);
      }
      return body.items || [];
    };

    Promise.allSettled(calendarIds.map(loadCalendar))
      .then((results) => {
        if (controller.signal.aborted) return;
        const loaded = results
          .filter((result) => result.status === "fulfilled")
          .flatMap((result) => result.value);
        const unique = [
          ...new Map(
            loaded.map((item) => [
              item.id ||
                `${item.summary}-${item.start?.date || item.start?.dateTime}`,
              item,
            ])
          ).values(),
        ].sort((a, b) =>
          String(a.start?.date || a.start?.dateTime || "").localeCompare(
            String(b.start?.date || b.start?.dateTime || "")
          )
        );
        setEvents(unique);
        const failed = results.filter((result) => result.status === "rejected");
        if (unique.length) {
          setCalendarNote(
            `${unique.length} holiday/festival event(s) loaded${
              failed.length
                ? `; ${failed.length} calendar source(s) could not be loaded`
                : ""
            }.`
          );
        } else if (failed.length) {
          setCalendarNote(
            `Calendar could not load: ${failed
              .map((result) => result.reason?.message || "Unknown error")
              .join(
                "; "
              )}. Check that Google Calendar API is enabled, the API key is valid, and each calendar is public.`
          );
        } else {
          setCalendarNote(
            "No events returned for this month. Check the calendar IDs and public calendar sharing."
          );
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setCalendarNote(`Calendar could not load: ${error.message}`);
      });
    return () => controller.abort();
  }, [year, month]);
  return { events, calendarNote };
}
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
export default function AttendanceAndSalaries() {
  const { user } = useAuth();
  const now = new Date();
  const [tab, setTab] = useState("Attendance"),
    [employees, setEmployees] = useState([]),
    [year, setYear] = useState(now.getFullYear()),
    [month, setMonth] = useState(now.getMonth()),
    [query, setQuery] = useState(""),
    [records, setRecords] = useState({}),
    [selected, setSelected] = useState(null),
    [detail, setDetail] = useState(null),
    [attendanceMode, setAttendanceMode] = useState("present"),
    [error, setError] = useState(""),
    [payments, setPayments] = useState([]),
    [page, setPage] = useState(1);
  useEffect(
    () => subscribeToEmployees(setEmployees, (e) => setError(e.message)),
    []
  );
  const filtered = useMemo(
    () =>
      employees.filter((e) =>
        `${e.employeeId} ${e.firstName} ${e.lastName} ${e.department}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [employees, query]
  );
  useEffect(() => {
    const unsubs = filtered.map((e) =>
      subscribeEmployeeAttendance(
        e.id,
        attendanceMonthKey(year, month),
        (data) => setRecords((old) => ({ ...old, [e.id]: data })),
        (e) => setError(e.message)
      )
    );
    return () => unsubs.forEach((fn) => fn());
  }, [filtered, year, month]);
  useEffect(() => {
    let alive = true;
    if (tab !== "Attendance") {
      Promise.all(
        filtered.map(async (e) => ({
          employee: e,
          items: await listEmployeePayments(
            e.id,
            tab === "Advances"
              ? "Advance"
              : tab === "Leaves"
              ? "Leave"
              : "Salary"
          ),
        }))
      )
        .then((rows) => {
          if (alive)
            setPayments(
              rows.flatMap((r) =>
                r.items.map((x) => ({ ...x, employee: r.employee }))
              )
            );
        })
        .catch((e) => setError(e.message));
    }
    return () => {
      alive = false;
    };
  }, [tab, filtered]);
  const mark = async (employee, day, status) => {
    try {
      const key = attendanceMonthKey(year, month);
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
  const firstYear = Math.min(
    now.getFullYear() - 5,
    ...employees.map((e) =>
      new Date(e.joiningDate || e.createdAtMs || Date.now()).getFullYear()
    )
  );
  const years = Array.from(
    { length: Math.max(1, now.getFullYear() - firstYear + 1) },
    (_, i) => firstYear + i
  );
  const { events: calendarEvents, calendarNote } = useCalendarEvents(
    year,
    month
  );
  return (
    <PageContainer>
      <PageHeader
        title="Attendance & Salaries"
        subtitle="Manage employee attendance, salaries, advances and leave records."
      />
      <div className="att-salary-toolbar">
        <div className="admin-tabs">
          {TABS.map((x) => (
            <button
              className={`admin-tab ${tab === x ? "is-active" : ""}`}
              key={x}
              onClick={() => {
                setTab(x);
                setPage(1);
              }}
            >
              {x}
            </button>
          ))}
        </div>
        <div className="d-flex" style = {{ minWidth: '33.3%' }}>
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search employee..."
            
          />
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <select
            className="form-select"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
          <select
            className="form-select"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {MONTHS.map((m, i) => (
              <option value={i} key={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      {tab === "Attendance" ? (
        <>
          <p className="text-muted small">
            Choose an action (Present, Absent, Leave or Clear), then click a
            date. Month key: {attendanceMonthKey(year, month)}.
          </p>
          
          {calendarEvents.length > 0 && (
            <div className="border rounded-3 p-3 mb-3 bg-white">
              <strong className="d-block mb-2">
                Google Calendar · Hindu festivals & holidays
              </strong>
              <div className="d-flex flex-wrap gap-2">
                {calendarEvents.map((event) => (
                  <span className="badge text-bg-warning" key={event.id}>
                    {event.start?.date || event.start?.dateTime?.slice(0, 10)} ·{" "}
                    {event.summary}
                  </span>
                ))}
              </div>
            </div>
          )}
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
              ].map((x) => (
                <button
                  key={x.value}
                  type="button"
                  className={`btn btn-sm ${x.cls} ${
                    attendanceMode === x.value ? "active" : ""
                  }`}
                  onClick={() => setAttendanceMode(x.value)}
                >
                  {x.label}
                </button>
              ))}
            </div>
            {selected && (
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={() =>
                  setDetail({ kind: "attendance", employee: selected })
                }
              >
                View Attendance Report
              </button>
            )}
          </div>
          <AttendanceCalendar
            employees={filtered}
            selectedEmployee={selected}
            records={records}
            year={year}
            month={month}
            attendanceMode={attendanceMode}
            onMark={mark}
            onEmployee={setSelected}
          />
        </>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Month</th>
                <th>Type</th>
                <th>Amount / Details</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.slice((page - 1) * 10, page * 10).map((x) => (
                <tr key={x.id} role="button" onClick={() => setDetail(x)}>
                  <td>
                    {x.employee?.employeeId} · {x.employee?.firstName}{" "}
                    {x.employee?.lastName}
                  </td>
                  <td>{x.monthKey}</td>
                  <td>{x.type}</td>
                  <td>{x.amount ? `₹${x.amount}` : x.remarks || "—"}</td>
                  <td>
                    {x.createdAtMs
                      ? new Date(x.createdAtMs).toLocaleDateString("en-IN")
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {payments.length === 0 && (
            <div className="text-center text-muted p-5">
              No {tab.toLowerCase()} records found.
            </div>
          )}
          <div className="d-flex justify-content-end gap-2">
            <Button
              variant="secondary"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              disabled={page * 10 >= payments.length}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
      <Modal
        className="admin-modal-white"
        open={detail?.kind === "attendance"}
        onClose={() => setDetail(null)}
        title={`${
          detail?.employee?.employeeId || "Employee"
        } · Attendance Report`}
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
                      MONTHS[month]
                    } ${year}`}</td>
                    <td>
                      <span
                        className={`badge ${
                          row.status === "present"
                            ? "bg-success"
                            : row.status === "leave"
                            ? "bg-warning text-dark"
                            : "bg-danger"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td>{row.updatedBy || "—"}</td>
                  </tr>
                ))}
            </tbody>
          </table>
          {!Object.keys(records[detail?.employee?.id] || {}).length && (
            <p className="text-muted mb-0">
              No attendance has been marked for this month.
            </p>
          )}
        </div>
      </Modal>
      <Modal
        open={Boolean(detail) && detail?.kind !== "attendance"}
        onClose={() => setDetail(null)}
        title="Payment Details"
      >
        <div className="row g-3">
          {detail &&
            Object.entries({
              Employee: `${detail.employee?.employeeId || ""} ${
                detail.employee?.firstName || ""
              } ${detail.employee?.lastName || ""}`,
              Month: detail.monthKey,
              Type: detail.type,
              Amount: detail.amount ? `₹${detail.amount}` : "—",
              Remarks: detail.remarks,
              Through: detail.through,
              Date: detail.createdAtMs
                ? new Date(detail.createdAtMs).toLocaleString("en-IN")
                : "—",
              "Created By": detail.createdBy,
            }).map(([k, v]) => (
              <div className="col-md-6" key={k}>
                <small className="text-muted d-block">{k}</small>
                <strong>{v || "—"}</strong>
              </div>
            ))}
        </div>
      </Modal>
    </PageContainer>
  );
}
