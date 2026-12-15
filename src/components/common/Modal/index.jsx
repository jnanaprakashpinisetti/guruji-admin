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
      className="soms-modal-backdrop"
      onMouseDown={(e) => {
        if (closeOnBackdrop && e.target === e.currentTarget) onClose?.();
      }}
    >
      <section
        className={`soms-modal soms-modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="soms-modal-title"
      >
        <header className="soms-modal__header">
          <h2 id="soms-modal-title" className="h5 mb-0">
            {title}
          </h2>
          {showClose && (
            <button
              className="soms-modal__close"
              type="button"
              aria-label="Close dialog"
              onClick={onClose}
            >
              ×
            </button>
          )}
        </header>
        <div className="soms-modal__body">{children}</div>
        {footer && <footer className="soms-modal__footer">{footer}</footer>}
      </section>
    </div>
  );
}
