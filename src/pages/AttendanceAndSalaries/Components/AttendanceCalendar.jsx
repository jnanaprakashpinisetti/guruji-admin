import React, { useMemo } from "react";

export default function AttendanceCalendar({ employees, records, year, month, onMark, onEmployee }) {
  const days = useMemo(() => new Date(year, month + 1, 0).getDate(), [year,month]);
  const dayList = useMemo(() => Array.from({length:days},(_,i)=>({day:i+1, weekday:new Date(year,month,i+1).toLocaleDateString("en-IN",{weekday:"short"})})),[days,year,month]);
  return <div className="att-salary-board">
    <div className="att-salary-people">{employees.map(employee=><button type="button" key={employee.id} className="att-salary-person" onClick={()=>onEmployee(employee)}><span className="att-salary-avatar">{employee.photo?.url?<img src={employee.photo.url} alt=""/>:<i className="bi bi-person-fill"/>}</span><span><strong>{employee.employeeId}</strong><small>{[employee.firstName,employee.lastName].filter(Boolean).join(" ")}</small></span></button>)}</div>
    <div className="att-salary-grid">{employees.map(employee=><div className="att-salary-row" key={employee.id}>{dayList.map(({day,weekday})=>{const status=records[employee.id]?.[String(day).padStart(2,"0")]?.status;return <button key={day} type="button" className={`att-salary-day ${status?`is-${status}`:""}`} title={`${employee.employeeId} · ${day} ${weekday} · click Present, double-click Absent`} onClick={()=>onMark(employee,day,"present")} onDoubleClick={()=>onMark(employee,day,"absent")}><small>{weekday}</small><strong>{String(day).padStart(2,"0")}</strong>{status&&<i className={`bi ${status==="present"?"bi-check-lg":"bi-x-lg"}`}/>}</button>})}</div>)}</div>
  </div>;
}
