import React from "react";
import { Link } from "react-router-dom";
export default function Breadcrumbs({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="admin-breadcrumb">
        {items.map((item, index) => (
          <li
            key={item.to || item.label}
            aria-current={index === items.length - 1 ? "page" : undefined}
          >
            {item.to && index !== items.length - 1 ? (
              <Link to={item.to}>{item.label}</Link>
            ) : (
              item.label
            )}
            {index < items.length - 1 && <span aria-hidden="true">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
