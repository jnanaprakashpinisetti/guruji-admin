import React from "react";
import Input from "../Input/Input.jsx";
export default function SearchBar({
  value,
  onChange,
  placeholder = "Search...",
  onClear,
  className = "",
  ...props
}) {
  return (
    <div className={`admin-search ${className}`}>
      <i className="bi bi-search" aria-hidden="true" />
      <Input
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        {...props}
      />
      {onClear && value && (
        <button type="button" aria-label="Clear search" onClick={onClear}>
          ×
        </button>
      )}
    </div>
  );
}
