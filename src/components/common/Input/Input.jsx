import React from "react";
const Input = React.forwardRef(function Input(
  { size, className = "", invalid = false, ...props },
  ref
) {
  return (
    <input
      ref={ref}
      className={["admin-control", size && `admin-control--${size}`, className]
        .filter(Boolean)
        .join(" ")}
      aria-invalid={invalid || props["aria-invalid"] || undefined}
      {...props}
    />
  );
});
export default Input;
