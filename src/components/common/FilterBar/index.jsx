import React from "react";
export default function FilterBar({ children, onReset, className = "" }) {
  return (
    <div className={`admin-filter-bar ${className}`}>
      {children}
      {onReset && (
        <button
          type="button"
          className="admin-btn admin-btn--ghost admin-btn--sm"
          onClick={onReset}
        >
          <i className="bi bi-arrow-counterclockwise" /> Reset
        </button>
      )}
    </div>
  );
}
