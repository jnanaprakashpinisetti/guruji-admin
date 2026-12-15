import React from "react";
export default function FilterBar({ children, onReset, className = "" }) {
  return (
    <div className={`soms-filter-bar ${className}`}>
      {children}
      {onReset && (
        <button
          type="button"
          className="soms-btn soms-btn--ghost soms-btn--sm"
          onClick={onReset}
        >
          <i className="bi bi-arrow-counterclockwise" /> Reset
        </button>
      )}
    </div>
  );
}
