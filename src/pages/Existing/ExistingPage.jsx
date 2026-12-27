import React,{useEffect,useState} from "react";
import { PageContainer,PageHeader,DataTable,Input,Alert } from "../../components/componentRegistry";
import { subscribeToExistingEmployees } from "../../services/employees/employeeService";
import EmployeeInfoModal from "../Employees/EmployeeInfoModal";
import { formatDateTime } from "../../utils/dateFormat";
export default function ExistingPage(){
 const [rows,setRows]=useState([]),[loading,setLoading]=useState(true),[query,setQuery]=useState(""),[selected,setSelected]=useState(null),[error,setError]=useState("");
 useEffect(()=>subscribeToExistingEmployees(data=>{setRows(data);setLoading(false);},e=>{setError(e.message);setLoading(false);}),[]);
 const data=rows.filter(x=>`${x.employeeId} ${x.firstName} ${x.lastName} ${x.department}`.toLowerCase().includes(query.toLowerCase()));
 const columns=[
  {key:"employeeId",header:"Employee ID",render:(_,r)=><><strong>{r.employeeId}</strong><small className="d-block text-muted">{r.archivedBy?.name||"—"}</small></>},
  {key:"name",header:"Name",render:(_,r)=><><strong>{r.firstName} {r.lastName}</strong><small className="d-block text-muted">{formatDateTime(r.archivedAtMs)}</small></>},
  {key:"department",header:"Department"},{key:"reason",header:"Reason",render:(_,r)=>r.archiveReason||"—"}
 ];
 return <PageContainer><PageHeader title="Existing Employees" subtitle="Employees moved from the active list with their removal reason."/><Input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search existing employees..."/>{error&&<Alert variant="danger">{error}</Alert>}<DataTable columns={columns} data={data} loading={loading} rowKey="id" sortable={false} onRowClick={setSelected}/><EmployeeInfoModal employee={selected} open={Boolean(selected)} onClose={()=>setSelected(null)}/></PageContainer>;
}
