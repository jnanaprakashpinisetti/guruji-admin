import React from "react";
export default function PageContainer({ children, className = "" }) {
  return <main className={`admin-page ${className}`}>{children}</main>;
}
