import React from "react";
export default function Toast({
  open = false,
  title,
  message,
  variant = "info",
  onClose,
}) {
  if (!open) return null;
  return (
    <div
      className={`admin-toast admin-toast--${variant}`}
      role="status"
      aria-live="polite"
    >
      <div className="d-flex justify-content-between gap-3">
        <strong>{title || variant}</strong>
        {onClose && (
          <button
            type="button"
            aria-label="Close notification"
            onClick={onClose}
          >
            ×
          </button>
        )}
      </div>
      {message && <div className="small mt-1">{message}</div>}
    </div>
  );
}
