import React from "react";
export default function Toolbar({ children, className = "" }) {
  return <div className={`admin-toolbar ${className}`}>{children}</div>;
}
