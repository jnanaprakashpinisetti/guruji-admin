import React from "react";
export default function PageContainer({ children, className = "" }) {
  return <main className={`soms-page ${className}`}>{children}</main>;
}
