import React from "react";
import { NavLink } from "react-router-dom";
const links = [
  { to: "/dashboard", label: "Dashboard", icon: "bi-grid-1x2" },
  { to: "/users", label: "Users", icon: "bi-people" },
  { to: "/roles", label: "Roles & Permissions", icon: "bi-shield-lock" },
  { to: "/reports", label: "Reports", icon: "bi-bar-chart" },
  { to: "/settings", label: "Settings", icon: "bi-gear" },
];
export default function Sidebar() {
  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar__brand">
        <span className="admin-sidebar__logo">G</span>
        <span>Guruji Admin</span>
      </div>
      <nav className="admin-sidebar__nav" aria-label="Main navigation">
        <div className="admin-sidebar__label">WORKSPACE</div>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `admin-sidebar__link ${isActive ? "is-active" : ""}`
            }
          >
            <i className={`bi ${link.icon}`} />
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="admin-sidebar__footer">Administration Portal</div>
    </aside>
  );
}
