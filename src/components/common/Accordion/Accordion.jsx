import React, { useState } from "react";
export default function Accordion({
  items = [],
  allowMultiple = false,
  defaultOpen = [],
}) {
  const [open, setOpen] = useState(defaultOpen);
  const toggle = (key) =>
    setOpen((current) =>
      current.includes(key)
        ? current.filter((item) => item !== key)
        : allowMultiple
        ? [...current, key]
        : [key]
    );
  return (
    <div className="admin-accordion mt-2">
      {items.map((item) => (
        <section className="admin-accordion__item" key={item.key}>
          <h3 className="m-0">
            <button
              type="button"
              className="admin-accordion__trigger"
              aria-expanded={open.includes(item.key)}
              onClick={() => toggle(item.key)}
            >
              {item.title}
              <i
                className={`bi bi-chevron-${
                  open.includes(item.key) ? "up" : "down"
                }`}
              />
            </button>
          </h3>
          {open.includes(item.key) && (
            <div className="admin-accordion__body">{item.content}</div>
          )}
        </section>
      ))}
    </div>
  );
}
