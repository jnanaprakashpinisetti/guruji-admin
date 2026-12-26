import React from "react";
import { StatCard } from "../../../components/componentRegistry";

export default function DarshanaStats({ todayCounts = [], totalCounts = [] }) {
  const todayTotal = todayCounts.reduce((sum, item) => sum + Number(item.count || 0), 0);
  return <>
    <div className="darshana-stat-grid darshana-stat-grid--today">
      <StatCard label="All Darshanas · Today" value={todayTotal} icon={<i className="bi bi-ticket-perforated"/>}/>
    </div>
    <div className="darshana-stat-grid darshana-stat-grid--totals">
      {totalCounts.map((item) => <StatCard key={item.type} label={`Overall · ${item.type}`} value={item.count} icon={<i className="bi bi-people"/>}/>)}
    </div>
  </>;
}
