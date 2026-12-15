import React, { useEffect, useRef } from "react";
export default function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = "md",
  closeOnBackdrop = true,
  showClose = true,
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
      className="admin-modal-backdrop"
      onMouseDown={(e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) onClose?.();
      }}
    >
      <section
        className={`admin-modal admin-modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-modal-title"
      >
        <header className="admin-modal__header">
          <h2 id="admin-modal-title" className="h5 mb-0">
            {title}
          </h2>
          {showClose && (
            <button
              className="admin-modal__close"
              type="button"
              aria-label="Close dialog"
              onClick={onClose}
            >
              ×
            </button>
          )}
        </header>
        <div className="admin-modal__body">{children}</div>
        {footer && <footer className="admin-modal__footer">{footer}</footer>}
      </section>
    </div>
  );
}
