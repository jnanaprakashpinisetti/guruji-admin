import React from "react";
const Select = React.forwardRef(function Select(
  { options = [], size, className = "", placeholder, ...props },
  ref
) {
  return (
    <select
      ref={ref}
      className={["admin-select", size && `admin-select--${size}`, className]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((opt) =>
        typeof opt === "string" ? (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ) : (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        )
      )}
      {props.children}
    </select>
  );
});
export default Select;
