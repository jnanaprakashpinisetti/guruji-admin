import React from "react";
import { StatCard } from "../../../components/componentRegistry";
export default function StayingCountCards({ counts = [] }) {
  return <div className="staying-count-cards">
    {counts.map((item,index)=><StatCard key={item.date.toISOString()} label={index===0?"Today":index===1?"Tomorrow":item.label} value={item.count} icon={<i className="bi bi-house-heart"/>}/>)}
  </div>;
}
