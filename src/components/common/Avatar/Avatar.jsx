import React from "react";
export default function Avatar({ src, name = "", size = 36, className = "" }) {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?";
  return (
    <span
      className={`admin-avatar ${className}`}
      style={{ width: size, height: size, fontSize: Math.max(11, size * 0.34) }}
    >
      {src ? (
        <img src={src} alt={name ? `${name} profile` : "Profile"} />
      ) : (
        initials
      )}
    </span>
  );
}
