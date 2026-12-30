import React,{useEffect,useMemo,useState} from "react";
import { PageContainer,PageHeader,Button,Input,Modal,FormField,Select,Textarea,Alert } from "../../components/componentRegistry";
import { useAuth } from "../../hooks/useAuth";
import { subscribeToEmployees } from "../../services/employees/employeeService";
import { attendanceMonthKey,saveAttendanceDay,subscribeEmployeeAttendance,listEmployeePayments } from "../../services/employees/attendanceSalaryService";
import AttendanceCalendar from "./Components/AttendanceCalendar";

const TABS=["Attendance","Salaries","Advances","Leaves"];
function useCalendarEvents(year, month) {
 const [events,setEvents]=useState([]),[calendarNote,setCalendarNote]=useState("");
 useEffect(()=>{
  const apiKey=import.meta.env.VITE_GOOGLE_CALENDAR_API_KEY;
  const calendarId=import.meta.env.VITE_HINDU_CALENDAR_ID || "en.indian#holiday@group.v.calendar.google.com";
  if(!apiKey){setCalendarNote("Google Calendar / Hindu festival sync requires a Google Calendar API key in VITE_GOOGLE_CALENDAR_API_KEY.");setEvents([]);return;}
  const start=new Date(year,month,1).toISOString(),end=new Date(year,month+1,1).toISOString();
  const url=`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?key=${encodeURIComponent(apiKey)}&timeMin=${encodeURIComponent(start)}&timeMax=${encodeURIComponent(end)}&singleEvents=true&orderBy=startTime`;
  let live=true;fetch(url).then(r=>{if(!r.ok)throw new Error("Google Calendar request failed");return r.json()}).then(data=>{if(live)setEvents(data.items||[])}).catch(()=>{if(live)setCalendarNote("Google Calendar events could not be loaded. Check the API key and public calendar access.")});
  return()=>{live=false};
 },[year,month]);
 return {events,calendarNote};
}
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
export default function AttendanceAndSalaries(){
 const {user}=useAuth();const now=new Date();const [tab,setTab]=useState("Attendance"),[employees,setEmployees]=useState([]),[year,setYear]=useState(now.getFullYear()),[month,setMonth]=useState(now.getMonth()),[query,setQuery]=useState(""),[records,setRecords]=useState({}),[selected,setSelected]=useState(null),[detail,setDetail]=useState(null),[error,setError]=useState(""),[payments,setPayments]=useState([]),[page,setPage]=useState(1);
 useEffect(()=>subscribeToEmployees(setEmployees,e=>setError(e.message)),[]);
 const filtered=useMemo(()=>employees.filter(e=>`${e.employeeId} ${e.firstName} ${e.lastName} ${e.department}`.toLowerCase().includes(query.toLowerCase())),[employees,query]);
 useEffect(()=>{const unsubs=filtered.map(e=>subscribeEmployeeAttendance(e.id,attendanceMonthKey(year,month),(data)=>setRecords(old=>({...old,[e.id]:data})),e=>setError(e.message)));return()=>unsubs.forEach(fn=>fn());},[filtered,year,month]);
 useEffect(()=>{let alive=true; if(tab!=="Attendance"){Promise.all(filtered.map(async e=>({employee:e,items:await listEmployeePayments(e.id,tab==="Advances"?"Advance":tab==="Leaves"?"Leave":"Salary")}))).then(rows=>{if(alive)setPayments(rows.flatMap(r=>r.items.map(x=>({...x,employee:r.employee}))))}).catch(e=>setError(e.message));}return()=>{alive=false}},[tab,filtered]);
 const mark=async(employee,day,status)=>{try{await saveAttendanceDay(employee.id,attendanceMonthKey(year,month),day,status,user);setRecords(old=>({...old,[employee.id]:{...(old[employee.id]||{}),[String(day).padStart(2,"0")]:{status}}}));}catch(e){setError(e.message)}};
 const years=Array.from({length:8},(_,i)=>now.getFullYear()-5+i);
 const {events:calendarEvents,calendarNote}=useCalendarEvents(year,month);
 return <PageContainer><PageHeader title="Attendance & Salaries" subtitle="Manage employee attendance, salaries, advances and leave records."/><div className="att-salary-toolbar"><div className="admin-tabs">{TABS.map(x=><button className={`admin-tab ${tab===x?"is-active":""}`} key={x} onClick={()=>{setTab(x);setPage(1)}}>{x}</button>)}</div><div className="d-flex gap-2 flex-wrap"><Input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search employee..."/><select className="form-select" value={year} onChange={e=>setYear(Number(e.target.value))}>{years.map(y=><option key={y}>{y}</option>)}</select><select className="form-select" value={month} onChange={e=>setMonth(Number(e.target.value))}>{MONTHS.map((m,i)=><option value={i} key={m}>{m}</option>)}</select></div></div>{error&&<Alert variant="danger">{error}</Alert>}
 {tab==="Attendance"?<><p className="text-muted small">Click once to mark <span className="text-success fw-bold">Present</span>. Double-click to mark <span className="text-danger fw-bold">Absent</span>. Month key: {attendanceMonthKey(year,month)}.</p>{calendarNote&&<div className="alert alert-info py-2 small">{calendarNote}</div>}
 {calendarEvents.length>0&&<div className="border rounded-3 p-3 mb-3 bg-white"><strong className="d-block mb-2">Google Calendar · Hindu festivals & holidays</strong><div className="d-flex flex-wrap gap-2">{calendarEvents.map(event=><span className="badge text-bg-warning" key={event.id}>{event.start?.date||event.start?.dateTime?.slice(0,10)} · {event.summary}</span>)}</div></div>}
 <AttendanceCalendar employees={filtered} records={records} year={year} month={month} onMark={mark} onEmployee={setSelected}/></>:<div className="table-responsive"><table className="table table-hover align-middle"><thead><tr><th>Employee</th><th>Month</th><th>Type</th><th>Amount / Details</th><th>Date</th></tr></thead><tbody>{payments.slice((page-1)*10,page*10).map(x=><tr key={x.id} role="button" onClick={()=>setDetail(x)}><td>{x.employee?.employeeId} · {x.employee?.firstName} {x.employee?.lastName}</td><td>{x.monthKey}</td><td>{x.type}</td><td>{x.amount?`₹${x.amount}`:x.remarks||"—"}</td><td>{x.createdAtMs?new Date(x.createdAtMs).toLocaleDateString("en-IN"):"—"}</td></tr>)}</tbody></table>{payments.length===0&&<div className="text-center text-muted p-5">No {tab.toLowerCase()} records found.</div>}<div className="d-flex justify-content-end gap-2"><Button variant="secondary" disabled={page===1} onClick={()=>setPage(p=>p-1)}>Previous</Button><Button variant="secondary" disabled={page*10>=payments.length} onClick={()=>setPage(p=>p+1)}>Next</Button></div></div>}
 <Modal open={Boolean(selected)} onClose={()=>setSelected(null)} title={`${selected?.employeeId||"Employee"} · Attendance`}><div className="table-responsive"><table className="table table-sm"><thead><tr><th>Date</th><th>Status</th></tr></thead><tbody>{Object.entries(records[selected?.id]||{}).sort(([a],[b])=>Number(a)-Number(b)).map(([day,row])=><tr key={day}><td>{`${String(day).padStart(2,"0")} ${MONTHS[month]} ${year}`}</td><td><span className={`badge ${row.status==="present"?"bg-success":"bg-danger"}`}>{row.status}</span></td></tr>)}</tbody></table>{!Object.keys(records[selected?.id]||{}).length&&<p className="text-muted mb-0">No attendance has been marked for this month.</p>}</div></Modal><Modal open={Boolean(detail)} onClose={()=>setDetail(null)} title="Record Details"><pre className="mb-0">{detail?JSON.stringify(detail,null,2):""}</pre></Modal>
 </PageContainer>;
}
