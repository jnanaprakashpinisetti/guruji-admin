import React, { useState } from "react";
import defaultUserIcon from "../../../assets/user_icon.svg";

export default function Avatar({ src, name = "", size = 36, className = "" }) {
  const [failed, setFailed] = useState(false);
  const initials = name.trim().split(/\\s+/).slice(0, 2)
    .map((part) => part[0]).join("").toUpperCase() || "?";
  const imageSrc = src && !failed ? src : defaultUserIcon;
  return (
    <span className={`admin-avatar ${className}`}
      style={{ width: size, height: size, fontSize: Math.max(11, size * 0.34) }}>
      <img src={imageSrc} alt={name ? `${name} profile` : "Default profile"}
        onError={() => setFailed(true)} />
      {!src && failed ? initials : null}
    </span>
  );
}
