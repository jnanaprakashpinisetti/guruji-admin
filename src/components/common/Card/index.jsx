import React from "react";
export default function Card({
  title,
  actions,
  children,
  footer,
  className = "",
  bodyClassName = "",
}) {
  return (
    <section className={["soms-card", className].filter(Boolean).join(" ")}>
      {(title || actions) && (
        <header className="soms-card__header">
          {title && <h3 className="card-title mb-0">{title}</h3>}
          {actions}
        </header>
      )}
      <div
        className={["soms-card__body", bodyClassName].filter(Boolean).join(" ")}
      >
        {children}
      </div>
      {footer && <footer className="soms-card__footer">{footer}</footer>}
    </section>
  );
}
