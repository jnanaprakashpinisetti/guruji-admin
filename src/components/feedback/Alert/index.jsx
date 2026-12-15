import React from "react";
export default function Alert({
  variant = "info",
  title,
  children,
  onClose,
  className = "",
}) {
  return (
    <div
      className={`soms-alert soms-alert--${variant} ${className}`}
      role={variant === "danger" ? "alert" : "status"}
    >
      <div className="flex-grow-1">
        {title && <strong className="d-block mb-1">{title}</strong>}
        {children}
      </div>
      {onClose && (
        <button
          type="button"
          className="soms-alert__close"
          aria-label="Dismiss"
          onClick={onClose}
        >
          ×
        </button>
      )}
    </div>
  );
}
