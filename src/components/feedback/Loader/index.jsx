import React from "react";
export default function Loader({ label = "Loading...", fullPage = false }) {
  return (
    <div
      className={`soms-loader ${fullPage ? "soms-loader--full" : ""}`}
      role="status"
      aria-live="polite"
    >
      <span className="soms-spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
