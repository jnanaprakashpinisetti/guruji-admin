import React from "react";
export default function ProgressBar({
  value = 0,
  max = 100,
  label,
  showValue = false,
  variant = "primary",
}) {
  const pct = Math.max(
    0,
    Math.min(100, (Number(value) / Number(max || 100)) * 100)
  );
  return (
    <div>
      {(label || showValue) && (
        <div className="d-flex justify-content-between small mb-1">
          <span>{label}</span>
          {showValue && <span>{Math.round(pct)}%</span>}
        </div>
      )}
      <div
        className="admin-progress"
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          className={`admin-progress__bar admin-progress__bar--${variant}`}
          data-progress={Math.round(pct)}
        />
      </div>
    </div>
  );
}
