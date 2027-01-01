import React, { useEffect, useRef } from "react";
export default function Drawer({
  open,
  onClose,
  title,
  children,
  side = "end",
  width = 480,
  footer,
}) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return;
    const key = (e) => {
      if (e.key === "Escape") closeRef.current?.();
    };
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = old;
      window.removeEventListener("keydown", key);
    };
  }, [open]);
  if (!open) return null;
  return (
    <div
      className="admin-drawer-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <aside
        className={`admin-drawer admin-drawer--${side} admin-drawer--width-${width === 480 ? "default" : "wide"}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <header className="admin-drawer__header">
          <h2 className="h5 mb-0">{title}</h2>
          <button
            className="admin-modal__close"
            type="button"
            aria-label="Close"
            onClick={onClose}
          >
            ×
          </button>
        </header>
        <div className="admin-drawer__body">{children}</div>
        {footer && <footer className="admin-drawer__footer">{footer}</footer>}
      </aside>
    </div>
  );
}
