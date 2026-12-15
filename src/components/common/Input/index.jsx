import React from "react";
const Input = React.forwardRef(function Input(
  { size, className = "", invalid = false, ...props },
  ref
) {
  return (
    <input
      ref={ref}
      className={["soms-control", size && `soms-control--${size}`, className]
        .filter(Boolean)
        .join(" ")}
      aria-invalid={invalid || props["aria-invalid"] || undefined}
      {...props}
    />
  );
});
export default Input;
