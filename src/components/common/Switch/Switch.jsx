import React from "react";
export default function Switch({
  checked,
  onChange,
  label,
  disabled = false,
  id,
  name,
}) {
  return (
    <div className="form-check form-switch admin-switch">
      <input
        className="form-check-input"
        type="checkbox"
        role="switch"
        id={id}
        name={name}
        checked={!!checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
      />
      {label && (
        <label className="form-check-label" htmlFor={id}>
          {label}
        </label>
      )}
    </div>
  );
}
