import React, { useMemo } from "react";

export default function AttendanceCalendar({ employees, selectedEmployee, records, year, month, attendanceMode = "present", onMark, onEmployee }) {
  const days = useMemo(() => new Date(year, month + 1, 0).getDate(), [year, month]);
  const dayList = useMemo(() => Array.from({ length: days }, (_, i) => ({ day: i + 1, weekday: new Date(year, month, i + 1).toLocaleDateString("en-IN", { weekday: "short" }) })), [days, year, month]);
  const employee = selectedEmployee || null;
  return <div className="att-salary-board">
    <div className="att-salary-people">{employees.map(item => <button type="button" key={item.id} className={`att-salary-person ${employee?.id === item.id ? "is-active" : ""}`} aria-pressed={employee?.id === item.id} onClick={() => onEmployee(item)}><span className="att-salary-avatar">{item.photo?.url ? <img src={item.photo.url} alt="" /> : <i className="bi bi-person-fill" />}</span><span><strong>{item.employeeId}</strong><small>{[item.firstName, item.lastName].filter(Boolean).join(" ")}</small></span></button>)}</div>
    <div className="att-salary-grid">{employee ? <><div className="att-salary-selected-heading"><strong>{employee.employeeId} · {[employee.firstName, employee.lastName].filter(Boolean).join(" ")}</strong><small>{days} days · {new Date(year, month).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</small></div><div className="att-salary-row" >{dayList.map(({ day, weekday }) => { const status = records[employee.id]?.[String(day).padStart(2, "0")]?.status; return <button key={day} type="button" className={`att-salary-day ${status ? `is-${status}` : ""}`} title={`${day} ${weekday} · ${status || "Not marked"} · click to apply ${attendanceMode}`} onClick={() => onMark(employee, day, attendanceMode)}><small>{weekday}</small><strong>{String(day).padStart(2, "0")}</strong>{status && <i className={`bi ${status === "present" ? "bi-check-lg" : status === "leave" ? "bi-dash-lg" : "bi-x-lg"}`} />}</button>; })}</div></> : <div className="att-salary-empty"><i className="bi bi-person-check fs-2 d-block mb-2" />Select an employee to view and mark attendance.</div>}</div>
  </div>;
}
