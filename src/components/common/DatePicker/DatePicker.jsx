import React from "react";
export default function DatePicker({
  value,
  onChange,
  min,
  max,
  disabled = false,
  className = "",
  ...props
}) {
  return (
    <input
      type="date"
      className={`admin-control ${className}`}
      value={value || ""}
      min={min}
      max={max}
      disabled={disabled}
      onChange={(e) => onChange?.(e.target.value)}
      {...props}
    />
  );
}
