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
    <div className={["soms-field", className].filter(Boolean).join(" ")}>
      {label && (
        <label className="soms-label" htmlFor={id}>
          {label}
          {required && (
            <span className="soms-required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <span className="soms-error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="soms-help">{hint}</span>
      ) : null}
    </div>
  );
}
