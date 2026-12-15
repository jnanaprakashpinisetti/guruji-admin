import React from "react";
export default function StatCard({
  label,
  value,
  icon,
  trend,
  description,
  className = "",
}) {
  return (
    <article className={`soms-stat-card ${className}`}>
      <div className="soms-stat-card__top">
        <span className="soms-stat-card__label">{label}</span>
        {icon && <span className="soms-stat-card__icon">{icon}</span>}
      </div>
      <div className="soms-stat-card__value">{value ?? "—"}</div>
      {(trend || description) && (
        <div className="soms-help mt-2">
          {trend}
          {description && <span>{description}</span>}
        </div>
      )}
    </article>
  );
}
