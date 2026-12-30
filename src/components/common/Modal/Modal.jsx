import React, { useEffect, useRef } from "react";

// Shared lock supports nested dialogs: closing a child must not unlock its parent.
let activeModalLocks = 0;
let originalBodyOverflow = "";
function acquireBodyScrollLock() {
  if (activeModalLocks === 0) {
    originalBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  activeModalLocks += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    activeModalLocks = Math.max(0, activeModalLocks - 1);
    if (activeModalLocks === 0) {
      document.body.style.overflow = originalBodyOverflow;
      originalBodyOverflow = "";
    }
  };
}

export default function Modal({
  open, onClose, title, children, footer, size = "md",
  closeOnBackdrop = true, closeOnEscape = true, showClose = true, className = "",
}) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) return undefined;
    const releaseScroll = acquireBodyScrollLock();
    const key = (event) => {
      if (event.key === "Escape" && closeOnEscape) closeRef.current?.();
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      releaseScroll();
    };
  }, [open, closeOnEscape]);
  if (!open) return null;
  return (
    <div className="admin-modal-backdrop" onMouseDown={(event) => {
      if (closeOnBackdrop && event.target === event.currentTarget) onClose?.();
    }}>
      <section className={`admin-modal admin-modal--${size} ${className}`.trim()} role="dialog" aria-modal="true" aria-labelledby="admin-modal-title">
        <header className="admin-modal__header">
          <h2 id="admin-modal-title" className="h5 mb-0">{title}</h2>
          {showClose && <button className="admin-modal__close" type="button" aria-label="Close dialog" title="Close" onClick={onClose}>×</button>}
        </header>
        <div className="admin-modal__body">{children}</div>
        {footer && <footer className="admin-modal__footer">{footer}</footer>}
      </section>
    </div>
  );
}
