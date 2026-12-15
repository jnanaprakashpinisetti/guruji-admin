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
          className={`admin-skeleton ${className}`}
          style={{ width, height, marginBottom: count > 1 ? 9 : 0 }}
        />
      ))}
    </>
  );
}
