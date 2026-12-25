import React, { useEffect, useMemo, useState } from "react";
import { Button, DataTable, Input, Modal, PageContainer, PageHeader, StatCard } from "../../components/componentRegistry";
import { subscribeToDevotees, devoteeName } from "../../services/devotees/devoteeService";
import DevoteeInfoModal from "../Devotees/components/DevoteeInfoModal";
import "./Annadana.scss";

const keyOf=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const dateText=k=>{const d=new Date(`${k}T00:00:00`);return d.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});};
function getDayRows(devotees,key){
 const morning=[],evening=[];
 devotees.forEach(person=>{
  const visits=Object.values(person.darshanas||{});
  const visitPersons=visits.filter(v=>keyOf(new Date(v.createdAtMs||0))===key && new Date(v.createdAtMs||0).getHours()<12).reduce((n,v)=>n+Number(v.persons||1),0);
  if(visitPersons)morning.push({person,count:visitPersons});
  const stays=Object.values(person.stays||{}).filter(s=>s.from<=key&&s.to>=key);
  const stayPersons=stays.reduce((n,s)=>n+Number(s.persons||1),0);
  if(stayPersons)evening.push({person,count:stayPersons});
 });
 return {morning,evening,morningPlates:morning.reduce((n,x)=>n+x.count,0),eveningPlates:evening.reduce((n,x)=>n+x.count,0)};
}
export default function AnnadanaPage(){
 const [devotees,setDevotees]=useState([]);const [loading,setLoading]=useState(true);const [filter,setFilter]=useState("");const [search,setSearch]=useState("");const [selectedDay,setSelectedDay]=useState(null);const [selectedPerson,setSelectedPerson]=useState(null);
 useEffect(()=>subscribeToDevotees(data=>{setDevotees(data);setLoading(false);},()=>setLoading(false)),[]);
 const days=useMemo(()=>Array.from({length:31},(_,i)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-i);const key=keyOf(d);const result=getDayRows(devotees,key);return {key,date:d,...result,total:result.morningPlates+result.eveningPlates};}),[devotees]);
 const filtered=days.filter(row=>(!filter||row.key===filter)&&(!search||row.key.includes(search)||dateText(row.key).toLowerCase().includes(search.toLowerCase())));
 const today=days[0];const grand=days.reduce((n,r)=>n+r.total,0);
 const columns=[
  {key:"serial",header:"S.No",sort:false,render:(_,r,i)=>i+1},
  {key:"date",header:"Date",sortValue:r=>r.key,render:(_,r)=>dateText(r.key)},
  {key:"morning",header:"No. of Plates Morning",sortValue:r=>r.morningPlates,render:(_,r)=>r.morningPlates},
  {key:"evening",header:"No. of Plates Evening",sortValue:r=>r.eveningPlates,render:(_,r)=>r.eveningPlates},
  {key:"total",header:"Total Plates",sortValue:r=>r.total,render:(_,r)=><strong>{r.total}</strong>},
 ];
 const people=[...(selectedDay?.morning||[]).map(x=>({...x,session:"Morning"})),...(selectedDay?.evening||[]).map(x=>({...x,session:"Evening"}))];
 return <PageContainer className="annadana-page"><PageHeader title="Annadhana" subtitle="Daily meal plate estimates based on Darshana visits and registered staying devotees."/>
  <div className="annadana-stats"><StatCard label="Today's Morning Plates" value={today?.morningPlates||0} icon={<i className="bi bi-sunrise"/>}/><StatCard label="Today's Evening Plates" value={today?.eveningPlates||0} icon={<i className="bi bi-moon-stars"/>}/><StatCard label="Today's Total Plates" value={today?.total||0} icon={<i className="bi bi-cup-hot"/>}/><StatCard label="Grand Total (31 days)" value={grand} icon={<i className="bi bi-graph-up"/>}/></div>
  <div className="annadana-filterbar"><Input type="date" value={filter} onChange={e=>setFilter(e.target.value)} max={keyOf(new Date())}/><Input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search date..."/><Button variant="secondary" onClick={()=>{setFilter("");setSearch("");}}>Reset</Button></div>
  <div className="devotees-result-count">{filtered.length} day(s)</div>
  <DataTable columns={columns} data={filtered} loading={loading} rowKey="key" onRowClick={setSelectedDay} pageSize={10} emptyTitle="No Annadhana data" emptyDescription="No daily records match your filters."/>
  <Modal open={Boolean(selectedDay)} onClose={()=>setSelectedDay(null)} title={`Annadhana Devotees · ${selectedDay?dateText(selectedDay.key):""}`} size="lg" className="admin-modal-white">
   <div className="annadana-person-list">{people.map((item,index)=><button type="button" key={`${item.person.id}-${item.session}-${index}`} className="annadana-person-card" onClick={()=>setSelectedPerson(item.person)}><strong>{item.person.devoteeId}</strong><span>{item.count} person(s) · {item.session}</span><small>{devoteeName(item.person)}</small></button>)}</div>
   {!people.length&&<p className="text-muted">No devotee IDs recorded for this day.</p>}
  </Modal>
  <DevoteeInfoModal devotee={selectedPerson} open={Boolean(selectedPerson)} onClose={()=>setSelectedPerson(null)}/>
 </PageContainer>;
}
