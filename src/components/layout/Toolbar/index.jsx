import React from "react";
export default function Toolbar({ children, className = "" }) {
  return <div className={`soms-toolbar ${className}`}>{children}</div>;
}
