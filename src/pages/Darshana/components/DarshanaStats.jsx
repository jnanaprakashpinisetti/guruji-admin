import React from "react";

export default function DarshanaStats({ todayCounts = [], totalCounts = [] }) {
  const todayTotal = todayCounts.reduce((sum, item) => sum + Number(item.count || 0), 0);
  const overallTotal = totalCounts.reduce((sum, item) => sum + Number(item.count || 0), 0);
  const renderBreakdown = (items) => items.map((item) => (
    <div className="darshana-summary-card__item" key={item.type}>
      <span>{item.type}</span>
      <strong>{Number(item.count || 0).toLocaleString("en-IN")}</strong>
    </div>
  ));
  return (
    <div className="darshana-summary-grid">
      <section className="darshana-summary-card">
        <header><div><span>Today</span><h3>All Darshanas</h3></div><strong className="darshana-summary-card__total">{todayTotal.toLocaleString("en-IN")}</strong></header>
        <div className="darshana-summary-card__breakdown">{renderBreakdown(todayCounts)}</div>
      </section>
      <section className="darshana-summary-card">
        <header><div><span>All time</span><h3>Overall Darshanas</h3></div><strong className="darshana-summary-card__total">{overallTotal.toLocaleString("en-IN")}</strong></header>
        <div className="darshana-summary-card__breakdown">{renderBreakdown(totalCounts)}</div>
      </section>
    </div>
  );
}
