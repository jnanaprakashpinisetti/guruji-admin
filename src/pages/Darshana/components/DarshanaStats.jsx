import React from "react";
import { StatCard } from "../../../components/componentRegistry";

export default function DarshanaStats({ todayCounts = [], totalCounts = [] }) {
  return <>
    <div className="darshana-stat-grid">
      {todayCounts.map((item) => <StatCard key={item.type} label={`Today · ${item.type}`} value={item.count} icon={<i className="bi bi-ticket-perforated"/>}/>)}
    </div>
    <div className="darshana-stat-grid darshana-stat-grid--totals">
      {totalCounts.map((item) => <StatCard key={item.type} label={`Total · ${item.type}`} value={item.count} icon={<i className="bi bi-people"/>}/>)}
    </div>
  </>;
}
