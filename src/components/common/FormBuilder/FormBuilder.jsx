import React from "react";

/**
 * Schema-driven form renderer. Keep validation and persistence in the page/service;
 * this component only renders predictable, accessible controls.
 * Field: {name,label,type,required,placeholder,options,rows,disabled,helpText}
 */
export default function FormBuilder({
  fields = [],
  values = {},
  onChange,
  errors = {},
  columns = 2,
  idPrefix = "form",
}) {
  const setValue = (name, value) => onChange?.({ ...values, [name]: value });
  return (
    <div className="row g-3">
      {fields.map((field) => {
        const id = `${idPrefix}-${field.name}`;
        const common = {
          id,
          name: field.name,
          required: Boolean(field.required),
          disabled: Boolean(field.disabled),
          "aria-invalid": Boolean(errors[field.name]),
        };
        return (
          <div
            className={
              field.fullWidth
                ? "col-12"
                : `col-12 col-md-${columns === 1 ? 12 : 6}`
            }
            key={field.name}
          >
            <div className="admin-field">
              <label className="admin-label" htmlFor={id}>
                {field.label}
                {field.required && (
                  <span className="admin-required" aria-hidden="true">
                    {" "}
                    *
                  </span>
                )}
              </label>
              {field.type === "textarea" ? (
                <textarea
                  {...common}
                  className="form-control"
                  rows={field.rows || 3}
                  placeholder={field.placeholder || ""}
                  value={values[field.name] ?? ""}
                  onChange={(e) => setValue(field.name, e.target.value)}
                />
              ) : field.type === "select" ? (
                <select
                  {...common}
                  className="form-select"
                  value={values[field.name] ?? ""}
                  onChange={(e) => setValue(field.name, e.target.value)}
                >
                  <option value="">{field.placeholder || "Select..."}</option>
                  {(field.options || []).map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : field.type === "checkbox" ? (
                <div className="form-check">
                  <input
                    {...common}
                    className="form-check-input"
                    type="checkbox"
                    checked={Boolean(values[field.name])}
                    onChange={(e) => setValue(field.name, e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor={id}>
                    {field.checkboxLabel || field.label}
                  </label>
                </div>
              ) : field.type === "radio" ? (
                <div className="d-flex flex-wrap gap-3">
                  {(field.options || []).map((option) => (
                    <label className="form-check" key={option.value}>
                      <input
                        className="form-check-input"
                        type="radio"
                        name={field.name}
                        value={option.value}
                        checked={values[field.name] === option.value}
                        onChange={() => setValue(field.name, option.value)}
                      />
                      <span className="form-check-label">{option.label}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <input
                  {...common}
                  className="form-control"
                  type={field.type || "text"}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  placeholder={field.placeholder || ""}
                  value={values[field.name] ?? ""}
                  onChange={(e) => setValue(field.name, e.target.value)}
                />
              )}
              {field.helpText && (
                <small className="admin-help">{field.helpText}</small>
              )}
              {errors[field.name] && (
                <small className="admin-error" role="alert">
                  {errors[field.name]}
                </small>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
