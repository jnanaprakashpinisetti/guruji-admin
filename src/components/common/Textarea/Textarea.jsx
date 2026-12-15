import React from "react";
const Textarea = React.forwardRef(function Textarea(
  { className = "", invalid = false, rows = 3, ...props },
  ref
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={["admin-control", className].filter(Boolean).join(" ")}
      aria-invalid={invalid || props["aria-invalid"] || undefined}
      {...props}
    />
  );
});
export default Textarea;
