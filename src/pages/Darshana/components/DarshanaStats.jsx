import React from "react";

export default function DarshanaStats({ todayCounts = [], monthCounts = [], yearCounts = [], totalCounts = [] }) {
  const now = new Date();
  const dateCaption = now.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  const monthCaption = now.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const yearCaption = String(now.getFullYear());
  const sections = [
    { label: "Day Wise", caption: `Today · ${dateCaption}`, items: todayCounts },
    { label: "Month Wise", caption: monthCaption, items: monthCounts },
    { label: "Year Wise", caption: yearCaption, items: yearCounts },
    { label: "Overall", caption: "All records", items: totalCounts },
  ];
  return (
    <div className="darshana-summary-grid">
      {sections.map((section) => {
        const total = section.items.reduce((sum, item) => sum + Number(item.count || 0), 0);
        return (
          <section className="darshana-summary-card" key={section.label}>
            <header>
              <div><span>{section.caption}</span><h3>{section.label}</h3></div>
              <strong className="darshana-summary-card__total">{total.toLocaleString("en-IN")}</strong>
            </header>
            <div className="darshana-summary-card__breakdown">
              {section.items.map((item) => (
                <div className="darshana-summary-card__item" key={item.type}>
                  <span>{item.type}</span>
                  <strong>{Number(item.count || 0).toLocaleString("en-IN")}</strong>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
