import React from "react";
export default function Skeleton({
  width = "100%",
  height = 16,
  count = 1,
  className = "",
}) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className={`admin-skeleton admin-skeleton--width-${String(width).replace(/[^a-zA-Z0-9]/g, "")} admin-skeleton--height-${Number(height)} ${count > 1 ? "admin-skeleton--stacked" : ""} ${className}`}
        />
      ))}
    </>
  );
}
