import React, { useEffect, useMemo, useRef, useState } from "react";

export default function SearchableSelect({ id, value, options = [], onChange, placeholder = "Search and select...", disabled = false, invalid = false }) {
  const [query, setQuery] = useState(value || "");
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  useEffect(() => setQuery(value || ""), [value]);
  useEffect(() => {
    const close = (event) => { if (!rootRef.current?.contains(event.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return options.filter((option) => !needle || option.toLowerCase().includes(needle)).slice(0, 80);
  }, [options, query]);
  return (
    <div className="donation-search-select" ref={rootRef}>
      <input
        id={id}
        className="admin-control"
        value={query}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        autoComplete="off"
        onFocus={() => setOpen(true)}
        onChange={(event) => { setQuery(event.target.value); setOpen(true); if (value) onChange(""); }}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
          if (event.key === "Enter" && filtered.length) { event.preventDefault(); onChange(filtered[0]); setQuery(filtered[0]); setOpen(false); }
        }}
      />
      {open && !disabled && (
        <div className="donation-search-select__menu" role="listbox">
          {filtered.length ? filtered.map((option) => (
            <button key={option} type="button" role="option" aria-selected={value === option}
              className={value === option ? "is-selected" : ""}
              onClick={() => { onChange(option); setQuery(option); setOpen(false); }}>
              {option}
            </button>
          )) : <span className="donation-search-select__empty">No matching options</span>}
        </div>
      )}
    </div>
  );
}
