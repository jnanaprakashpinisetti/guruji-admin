import React, { useEffect, useRef, useState } from "react";
export default function Dropdown({ trigger, items = [], align = "end" }) {
  const [open, setOpen] = useState(false),
    ref = useRef(null);
  useEffect(() => {
    const close = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const key = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", key);
    };
  }, []);
  return (
    <div className="admin-dropdown" ref={ref}>
      <button
        type="button"
        className="admin-dropdown__trigger"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {trigger}
      </button>
      {open && (
        <div
          className={`admin-dropdown__menu ${align === "end" ? "is-end" : ""}`}
          role="menu"
        >
          {items.map((item, index) =>
            item.divider ? (
              <hr key={index} />
            ) : (
              <button
                key={item.key || index}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                className={item.danger ? "is-danger" : ""}
                onClick={() => {
                  setOpen(false);
                  item.onClick?.();
                }}
              >
                {item.icon}
                {item.label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
