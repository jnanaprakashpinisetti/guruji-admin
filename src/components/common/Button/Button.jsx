import React from "react";
const Button = React.forwardRef(function Button(
  {
    children,
    variant = "primary",
    size,
    block = false,
    loading = false,
    disabled = false,
    type = "button",
    className = "",
    icon,
    ...props
  },
  ref
) {
  const classes = [
    "admin-btn",
    `admin-btn--${variant}`,
    size && `admin-btn--${size}`,
    block && "admin-btn--block",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <span className="admin-spinner" aria-hidden="true" /> : icon}
      {children}
    </button>
  );
});
export default Button;
