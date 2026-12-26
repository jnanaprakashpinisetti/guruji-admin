import React from "react";
export default function FormField({
  id,
  label,
  required = false,
  error,
  hint,
  children,
  className = "",
}) {
  return (
    <div className={["admin-field mt-2", className].filter(Boolean).join(" ")}>
      {label && (
        <label className="admin-label" htmlFor={id}>
          {label}
          {required && (
            <span className="admin-required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <span className="admin-error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="admin-help">{hint}</span>
      ) : null}
    </div>
  );
}
