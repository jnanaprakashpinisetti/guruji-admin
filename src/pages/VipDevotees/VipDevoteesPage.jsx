import React, { useEffect, useMemo, useState } from "react";
import { Button, Input, PageContainer, PageHeader, Select } from "../../components/componentRegistry";
import { usePermissions } from "../../hooks/usePermissions";
import AccessDenied from "../../authorization/AccessDenied/AccessDenied";
import { subscribeToDevotees, getVisitCount } from "../../services/devotees/devoteeService";
import { INDIA_STATES, getDistrictsByState } from "../../data/locations";
import DevoteeTable from "../Devotees/components/DevoteeTable";
import { exportDevoteesExcel } from "../../services/devotees/devoteeExport";
import DevoteeInfoModal from "../Devotees/components/DevoteeInfoModal";
import "../Devotees/Devotees.scss";

export default function VipDevoteesPage() {
  const { can } = usePermissions();
  const [rows,setRows]=useState([]); const [loading,setLoading]=useState(true);
  const [selected,setSelected]=useState(null); const [search,setSearch]=useState("");
  const [filters,setFilters]=useState({state:"",district:"",city:"",gender:"",visits:""});
  useEffect(()=>subscribeToDevotees(data=>{setRows(data);setLoading(false);},()=>setLoading(false)),[]);
  const vipRows=useMemo(()=>rows.filter(r=>r.flags?.vip).filter(r=>{
    const q=search.trim().toLowerCase();
    if(q&&!`${r.firstName||""} ${r.lastName||""}`.toLowerCase().includes(q)&&!String(r.cell||"").includes(q))return false;
    return (!filters.state||r.state===filters.state)&&(!filters.district||r.district===filters.district)&&(!filters.city||String(r.city||"").toLowerCase().includes(filters.city.toLowerCase()))&&(!filters.gender||r.gender===filters.gender)&&(!filters.visits||String(getVisitCount(r))===filters.visits);
  }),[rows,search,filters]);
  if(!can("vip-devotees.view"))return <AccessDenied/>;
  return <PageContainer className="devotees-page"><PageHeader title="VIP Devotees" subtitle="VIP devotees are also retained in the main Devotees register." actions={can("vip-devotees.export")?<Button variant="secondary" onClick={()=>exportDevoteesExcel(vipRows)}><i className="bi bi-file-earmark-excel me-2"/>Export Excel</Button>:null}/>
    <div className="devotees-filter-panel"><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name or mobile number..."/><Select value={filters.state} onChange={e=>setFilters({...filters,state:e.target.value,district:""})} placeholder="All States" options={INDIA_STATES}/><Select value={filters.district} onChange={e=>setFilters({...filters,district:e.target.value})} placeholder="All Districts" options={getDistrictsByState(filters.state)}/><Input value={filters.city} onChange={e=>setFilters({...filters,city:e.target.value})} placeholder="City / Place"/><Select value={filters.gender} onChange={e=>setFilters({...filters,gender:e.target.value})} placeholder="All Genders" options={["Male","Female","Other"]}/><Select value={filters.visits} onChange={e=>setFilters({...filters,visits:e.target.value})} placeholder="All Visits" options={["0","1","2","3","4","5"]}/><Button variant="secondary" onClick={()=>{setSearch("");setFilters({state:"",district:"",city:"",gender:"",visits:""});}}>Reset</Button></div>
    <div className="devotees-result-count">{vipRows.length} VIP devotee(s)</div><DevoteeTable devotees={vipRows} loading={loading} onRowClick={setSelected}/>
    <DevoteeInfoModal devotee={selected} open={Boolean(selected)} onClose={()=>setSelected(null)} onChanged={()=>{}}/>
  </PageContainer>;
}
