import React from "react";
export default function FormSection({
  title,
  description,
  children,
  className = "",
}) {
  return (
    <section className={`admin-form-section ${className}`}>
      {(title || description) && (
        <div className="mb-3">
          {title && <h3 className="section-title mb-1">{title}</h3>}
          {description && <p className="admin-help mb-0">{description}</p>}
        </div>
      )}
      {children}
    </section>
  );
}
