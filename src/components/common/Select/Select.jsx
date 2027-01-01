import React, { useEffect, useMemo, useRef, useState } from "react";

const optionValue = (option) => typeof option === "string" ? option : option.value;
const optionLabel = (option) => typeof option === "string" ? option : option.label;

export default function Select({
  options = [], size, className = "", placeholder = "Select", searchable = false,
  value = "", onChange, disabled = false, invalid = false, id, ...props
}) {
  const useSearch = searchable || options.length > 24;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const closeOutside = (event) => { if (!rootRef.current?.contains(event.target)) setOpen(false); };
    const closeEscape = (event) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", closeOutside);
    document.addEventListener("touchstart", closeOutside);
    document.addEventListener("keydown", closeEscape);
    return () => { document.removeEventListener("mousedown", closeOutside); document.removeEventListener("touchstart", closeOutside); document.removeEventListener("keydown", closeEscape); };
  }, [open]);
  const selected = options.find((item) => String(optionValue(item)) === String(value));
  const filtered = useMemo(() => options.filter((item) =>
    optionLabel(item).toLowerCase().includes(query.trim().toLowerCase())
  ), [options, query]);
  if (!useSearch) {
    return (
      <select id={id} disabled={disabled} value={value} onChange={onChange}
        className={["admin-select", size && `admin-select--${size}`, invalid && "is-invalid", className].filter(Boolean).join(" ")} aria-invalid={invalid || undefined} {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((item) => <option key={optionValue(item)} value={optionValue(item)} disabled={typeof item === "object" && item.disabled}>{optionLabel(item)}</option>)}
      </select>
    );
  }
  const choose = (item) => {
    onChange?.({ target: { value: optionValue(item), name: props.name || "" } });
    setQuery(""); setOpen(false);
  };
  return (
    <div className={`admin-search-select ${className}`} id={id} ref={rootRef}>
      <button type="button" className={`admin-search-select__trigger ${invalid ? "is-invalid" : ""}`} disabled={disabled} aria-invalid={invalid || undefined}
        aria-haspopup="listbox" aria-expanded={open} onClick={() => { setOpen(!open); setQuery(""); }}>
        <span>{selected ? optionLabel(selected) : placeholder}</span><i className="bi bi-chevron-down" />
      </button>
      {open && <div className="admin-search-select__menu" role="presentation">
        <div className="admin-search-select__menu-heading"><span>Choose an option</span><button type="button" aria-label="Close dropdown" onClick={() => setOpen(false)}><i className="bi bi-x-lg" /></button></div>
        <input autoFocus className="admin-search-select__search" value={query}
          onChange={(event) => setQuery(event.target.value)} placeholder="Search..." />
        <div className="admin-search-select__options" role="listbox">
          {filtered.length ? filtered.map((item) => <button type="button" role="option"
            aria-selected={String(optionValue(item)) === String(value)} key={optionValue(item)}
            onClick={() => choose(item)}>{optionLabel(item)}</button>) : <span className="admin-search-select__empty">No matching options</span>}
        </div>
      </div>}
    </div>
  );
}
