import React, { useEffect, useMemo, useRef, useState } from "react";

const pad = (n) => String(n).padStart(2, "0");
const toIso = (date) => `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`;
const fromIso = (value) => value ? new Date(`${value}T00:00:00`) : new Date();
const display = (value) => {
  if (!value) return "DD-MM-YYYY";
  const [year, month, day] = value.split("-");
  return `${day}-${month}-${year}`;
};
export default function DatePicker({ id, value, onChange, min, max, disabled = false, required = false, onInvalid, invalid = false, className = "", ...props }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const closeOutside = (event) => { if (!rootRef.current?.contains(event.target)) setOpen(false); };
    const closeEscape = (event) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", closeOutside);
    document.addEventListener("touchstart", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => { document.removeEventListener("mousedown", closeOutside); document.removeEventListener("touchstart", closeOutside); document.removeEventListener("keydown", closeEscape); };
  }, [open]);
  const [view, setView] = useState("days");
  const [cursor, setCursor] = useState(() => fromIso(value));
  const [decade, setDecade] = useState(() => Math.floor(new Date().getFullYear()/10)*10);
  const year = cursor.getFullYear(), month = cursor.getMonth();
  const monthStart = new Date(year, month, 1);
  const offset = (monthStart.getDay()+6)%7;
  const days = new Date(year, month+1, 0).getDate();
  const cells = Array.from({length:Math.ceil((offset+days)/7)*7},(_,i)=>{
    const day=i-offset+1; return day>0&&day<=days ? new Date(year,month,day) : null;
  });
  const years = Array.from({length:10},(_,i)=>decade+i);
  const selectDate = (date) => {
    const iso=toIso(date);
    if ((!min||iso>=min)&&(!max||iso<=max)) {
      onChange?.({target:{value:iso}}); setOpen(false); setView("days");
    }
  };
  return <div className={`admin-date-picker ${invalid ? "is-invalid" : ""} ${className}`} ref={rootRef}>
    <button id={id} type="button" className="admin-date-picker__input" aria-invalid={invalid || undefined} aria-required={required || undefined} disabled={disabled} onInvalid={onInvalid} onClick={()=>{const selectedDate=fromIso(value);setCursor(selectedDate);setDecade(Math.floor(selectedDate.getFullYear()/10)*10);setOpen(!open);setView("days");}}>
      <span>{display(value)}</span><i className="bi bi-calendar3"/>
    </button>
    {open&&<div className="admin-date-picker__popup">
      <div className="admin-date-picker__close"><button type="button" aria-label="Close calendar" onClick={() => setOpen(false)}><i className="bi bi-x-lg" /></button></div>
      <div className="admin-date-picker__heading">
        <button type="button" onClick={()=>{if(view==="days")setCursor(new Date(year-1,month,1));else setDecade(value=>value-10);}}><i className="bi bi-chevron-left"/></button>
        <button type="button" className="admin-date-picker__title" onClick={()=>setView(view==="days"?"years":"days")}>{view==="days"?`${cursor.toLocaleString("en-IN",{month:"long"})} ${year}`:`${decade} – ${decade+9}`}</button>
        <button type="button" onClick={()=>{if(view==="days")setCursor(new Date(year+1,month,1));else setDecade(value=>value+10);}}><i className="bi bi-chevron-right"/></button>
      </div>
      {view==="years" ? <div className="admin-date-picker__years">{years.map(y=><button type="button" key={y} onClick={()=>{setCursor(new Date(y,month,1));setDecade(Math.floor(y/10)*10);setView("days");}}>{y}</button>)}</div> :
      <><div className="admin-date-picker__months">{Array.from({length:12},(_,i)=><button type="button" key={i} className={month===i?"is-active":""} onClick={()=>setCursor(new Date(year,i,1))}>{new Date(2020,i,1).toLocaleString("en-IN",{month:"short"})}</button>)}</div>
      <div className="admin-date-picker__grid">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=><span key={d}>{d}</span>)}{cells.map((date,i)=>date?<button type="button" key={i} disabled={(min&&toIso(date)<min)||(max&&toIso(date)>max)} className={value===toIso(date)?"is-selected":""} onClick={()=>selectDate(date)}>{date.getDate()}</button>:<i key={i}/>)}</div></>}
    </div>}
    {props.name&&<input type="hidden" name={props.name} value={value||""}/>}
  </div>;
}
