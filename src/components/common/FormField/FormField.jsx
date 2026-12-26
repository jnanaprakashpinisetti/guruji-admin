import React, { Children, cloneElement, isValidElement, useState } from "react";
export default function FormField({ id, label, required = false, error, hint, children, className = "" }) {
  const [autoError, setAutoError] = useState("");
  const visibleError = error || autoError;
  const controls = Children.map(children, (child) => {
    if (!isValidElement(child)) return child;
    const originalChange = child.props.onChange;
    const originalInvalid = child.props.onInvalid;
    return cloneElement(child, {
      id: child.props.id || id,
      required: child.props.required ?? required,
      invalid: Boolean(visibleError) || child.props.invalid,
      "aria-invalid": visibleError ? "true" : child.props["aria-invalid"],
      className: [child.props.className, visibleError ? "is-invalid" : ""].filter(Boolean).join(" "),
      onInvalid: (event) => {
        event.preventDefault?.();
        setAutoError(event.target?.validationMessage || `${label || "This field"} is required.`);
        originalInvalid?.(event);
      },
      onChange: (...args) => {
        setAutoError("");
        originalChange?.(...args);
      },
    });
  });
  return (
    <div className={["admin-field mt-2", visibleError && "has-error", className].filter(Boolean).join(" ")}>
      {label && <label className="admin-label" htmlFor={id}>{label}{required && <span className="admin-required" aria-hidden="true">*</span>}</label>}
      {controls}
      {visibleError ? <span className="admin-error" role="alert">{visibleError}</span> : hint ? <span className="admin-help">{hint}</span> : null}
    </div>
  );
}
