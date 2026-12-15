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
    <article className={`admin-stat-card ${className}`}>
      <div className="admin-stat-card__top">
        <span className="admin-stat-card__label">{label}</span>
        {icon && <span className="admin-stat-card__icon">{icon}</span>}
      </div>
      <div className="admin-stat-card__value">{value ?? "—"}</div>
      {(trend || description) && (
        <div className="admin-help mt-2">
          {trend}
          {description && <span>{description}</span>}
        </div>
      )}
    </article>
  );
}
