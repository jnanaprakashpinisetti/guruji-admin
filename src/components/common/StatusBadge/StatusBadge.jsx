import React from "react";
const STATUS_TONE = {
  active: "success",
  approved: "success",
  paid: "success",
  completed: "success",
  delivered: "success",
  rejected: "danger",
  failed: "danger",
  cancelled: "danger",
  suspended: "danger",
  expired: "danger",
  removed: "neutral",
  pending: "warning",
  draft: "neutral",
  inactive: "neutral",
  processing: "info",
  submitted: "info",
  verified: "info",
};
export default function StatusBadge({ status, variant, children }) {
  const tone =
    variant || STATUS_TONE[String(status || "").toLowerCase()] || "neutral";
  return (
    <span className={`admin-badge admin-badge--${tone}`}>
      {children || status || "—"}
    </span>
  );
}
