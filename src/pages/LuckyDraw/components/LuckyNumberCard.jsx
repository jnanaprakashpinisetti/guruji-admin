import React from "react";

export default function LuckyNumberCard({ number, disabled, onClick, onReactivate }) {
  return (
    <button
      type="button"
      className={`lucky-number-card ${disabled ? "is-disabled" : ""}`}
      onClick={disabled ? undefined : onClick}
      onDoubleClick={disabled ? onReactivate : undefined}
      aria-pressed={Boolean(disabled)}
      title={disabled ? "Double-click to reactivate this token" : "Click to mark this token as used"}
    >
      {number}
      {disabled && <i className="bi bi-check-lg lucky-number-card__tick" aria-label="Darshana completed" />}
    </button>
  );
}
