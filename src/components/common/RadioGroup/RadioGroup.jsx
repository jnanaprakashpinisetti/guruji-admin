import React from "react";
export default function RadioGroup({
  name,
  value,
  onChange,
  options = [],
  disabled = false,
}) {
  return (
    <div className="admin-radio-group mb-2" role="radiogroup">
      {options.map((opt) => (
        <label className="admin-check" key={opt.value}>
          <input
            type="radio"
            name={name}
            value={opt.value}
            checked={value === opt.value}
            disabled={disabled || opt.disabled}
            onChange={() => onChange?.(opt.value)}
          />
          <span>{opt.label}</span>
        </label>
      ))}
    </div>
  );
}
