import React from "react";
export default function Checkbox({ label, className = "", ...props }) {
  return (
    <label className={["admin-check", className].filter(Boolean).join(" ")}>
      <input type="checkbox" {...props} />
      <span>{label}</span>
    </label>
  );
}
