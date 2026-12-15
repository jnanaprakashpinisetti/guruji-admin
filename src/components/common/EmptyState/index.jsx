import React from "react";
export default function EmptyState({
  icon = "bi-inbox",
  title = "Nothing here yet",
  description,
  action,
}) {
  return (
    <div className="admin-empty-state">
      <i className={`bi ${icon}`} aria-hidden="true" />
      <div className="fw-semibold">{title}</div>
      {description && <p className="admin-help mt-1 mb-2">{description}</p>}
      {action}
    </div>
  );
}
