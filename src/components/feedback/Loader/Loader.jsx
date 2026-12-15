import React from "react";
export default function Loader({ label = "Loading...", fullPage = false }) {
  return (
    <div
      className={`admin-loader ${fullPage ? "admin-loader--full" : ""}`}
      role="status"
      aria-live="polite"
    >
      <span className="admin-spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
