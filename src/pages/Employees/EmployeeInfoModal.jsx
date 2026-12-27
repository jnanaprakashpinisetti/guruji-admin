import React, { useEffect, useState } from "react";
import { Modal, Tabs } from "../../components/componentRegistry";
import { formatDateTime } from "../../utils/dateFormat";
const value = (v) => v === "" || v == null ? "—" : String(v);
function DetailGrid({ data }) { return <div className="employee-detail-grid">{Object.entries(data).map(([k,v])=><div key={k}><small>{k}</small><strong>{value(v)}</strong></div>)}</div>; }
function AddressView({ title, data }) { return <section className="employee-detail-section"><h4>{title}</h4><DetailGrid data={{"Address / D.No":data?.address,"Street":data?.street,"Landmark":data?.landmark,"Village / Town":data?.village,"Mandal":data?.mandal,"State":data?.state,"District":data?.district,"PIN Code":data?.pinCode}}/></section>; }
export default function EmployeeInfoModal({ employee, open, onClose, onEdit, allowEdit=false }) {
 const [activeTab,setActiveTab]=useState("department");
 useEffect(()=>{ if(open) setActiveTab("department"); },[employee?.id,open]);
 if(!employee)return null;
 const e=employee;
 const tabs=[
  {key:"department",label:"Department",content:<DetailGrid data={{"Employee ID":e.employeeId,"Department":e.department,"Role":e.role,"Joining Date":e.joiningDate,"Supervisor ID":e.supervisorId,"Supervisor Name":e.supervisorName}}/>},
  {key:"basic",label:"Basic Info",content:<><div className="employee-detail-profile">{e.photo?.url?<img src={e.photo.url} alt="Employee"/>:<div className="employee-avatar-placeholder"><i className="bi bi-person"/></div>}<div><h3>{[e.firstName,e.lastName].filter(Boolean).join(" ")}</h3><span>{e.employeeId}</span></div></div><DetailGrid data={{"Gender":e.gender,"Date of Birth":e.dob,"Age":e.age,"Mobile No-1":e.mobile1,"Mobile No-2":e.mobile2,"Aadhaar":e.aadhar,"Local ID":e.localId,"ID Proof":e.idProof?.url?"Uploaded":"—"}}/>{e.idProof?.url&&<a href={e.idProof.url} target="_blank" rel="noreferrer">View ID Proof</a>}</>},
  {key:"address",label:"Address",content:<><AddressView title="Permanent Address" data={e.permanentAddress}/><AddressView title="Present Address" data={e.presentAddress}/></>},
  {key:"personal",label:"Personal Info",content:<DetailGrid data={{"Marital Status":e.maritalStatus,"Spouse Name":e.spouseName,"Spouse Contact":e.spouseContact,"Children 1":e.child1,"Children 2":e.child2}}/>},
  {key:"qualification",label:"Qualification",content:<DetailGrid data={{"Qualification":e.qualification,"School / College":e.college,"Primary Skill":e.primarySkill==="Others"?e.otherSkill:e.primarySkill,"Work Experience":e.experience}}/>},
  {key:"health",label:"Health Details",content:<DetailGrid data={{"Health Issues":(e.healthIssues||[]).join(", "),"Blood Group":e.bloodGroup,"Height":e.height,"Weight":e.weight,"Other Issues":e.otherHealthIssues}}/>},
  {key:"emergency",label:"Emergency",content:<>{[1,2,3].map(n=><AddressView key={n} title={`Emergency Contact ${n}`} data={{address:e[`emergency${n}`]?.address,village:e[`emergency${n}`]?.village,state:e[`emergency${n}`]?.state,district:e[`emergency${n}`]?.district,pinCode:""}}/>)}<DetailGrid data={{"Contact 1":`${e.emergency1?.name||""} · ${e.emergency1?.relation||""} · ${e.emergency1?.mobile||""}`,"Contact 2":`${e.emergency2?.name||""} · ${e.emergency2?.relation||""} · ${e.emergency2?.mobile||""}`,"Contact 3":`${e.emergency3?.name||""} · ${e.emergency3?.relation||""} · ${e.emergency3?.mobile||""}`}}/></>},
  {key:"bank",label:"Bank & Pay",content:<DetailGrid data={{"Account No":e.bank?.accountNo,"Bank":e.bank?.bankName,"Branch":e.bank?.branchName,"IFSC":e.bank?.ifsc,"PhonePe":e.bank?.phonePeNumber,"PhonePe Name":e.bank?.phonePeName,"Google Pay":e.bank?.googlePayNumber,"Google Pay Name":e.bank?.googlePayName}}/>},
  {key:"salary",label:"Salary",content:<DetailGrid data={{"Basic Salary":e.basicSalary,"Allowance":e.allowance,"About Employee":e.about}}/>},
  {key:"leave",label:"Leave",content:<div className="employee-module-placeholder">Leave management records will appear here when the Leave module is implemented.</div>},
  {key:"attendance",label:"Attendance",content:<div className="employee-module-placeholder">Attendance records will appear here when the Attendance module is implemented.</div>},
 ];
 return <Modal open={open} onClose={onClose} title={`Employee Information · ${e.employeeId}`} size="xl" className="admin-modal-white"><div className="employee-info-modal"><div className="employee-info-actions"><small>Created by {e.createdBy?.name||"—"} · {formatDateTime(e.createdAtMs)}</small>{allowEdit&&<button type="button" className="btn btn-warning btn-sm" onClick={()=>onEdit?.(e)}>Edit Employee</button>}</div><Tabs tabs={tabs} activeKey={activeTab} onChange={setActiveTab} /></div></Modal>;
}
