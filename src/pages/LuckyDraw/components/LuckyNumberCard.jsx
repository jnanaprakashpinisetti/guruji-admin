import React from "react";

export default function LuckyNumberCard({ number, disabled, onClick }) {
  return <button type="button" className={`lucky-number-card ${disabled ? "is-disabled" : ""}`} disabled={disabled}
    onClick={onClick} aria-pressed={Boolean(disabled)} title={disabled ? "Marked as used" : "Mark token as used"}>
    {number}
  </button>;
}
