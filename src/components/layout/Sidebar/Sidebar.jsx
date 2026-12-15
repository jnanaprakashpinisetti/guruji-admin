import React, { useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { NAVIGATION } from "../../../navigation/navigationConfig";
import { getVisibleNavigation } from "../../../navigation/navigationPermissions";
import { useAuth } from "../../../hooks/useAuth";

function SidebarGroup({ group, expanded, onToggle }) {
  const location = useLocation();
  const hasActiveChild = group.children.some((item) => location.pathname === item.path);
  const isExpanded = expanded || hasActiveChild;

  return (
    <section className={`admin-sidebar__group ${isExpanded ? "is-expanded" : ""}`}>
      <button
        type="button"
        className="admin-sidebar__group-trigger"
        aria-expanded={isExpanded}
        onClick={onToggle}
      >
        <i className={`bi ${group.icon}`} aria-hidden="true" />
        <span>{group.label}</span>
        <i className={`bi bi-chevron-${isExpanded ? "down" : "right"} admin-sidebar__chevron`} aria-hidden="true" />
      </button>
      {isExpanded && (
        <div className="admin-sidebar__submenu">
          {group.children.map((item) => (
            <NavLink
              key={item.id}
              to={item.path}
              className={({ isActive }) => `admin-sidebar__link ${isActive ? "is-active" : ""}`}
            >
              <i className={`bi ${item.icon}`} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      )}
    </section>
  );
}

export default function Sidebar() {
  const { user } = useAuth();
  const visibleGroups = useMemo(() => getVisibleNavigation(NAVIGATION, user), [user]);
  const [expandedGroups, setExpandedGroups] = useState(["management"]);
  const toggleGroup = (id) => setExpandedGroups((current) =>
    current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
  );

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar__brand">
        <span className="admin-sidebar__logo">G</span>
        <span>Guruji Admin</span>
      </div>
      <nav className="admin-sidebar__nav" aria-label="Main navigation">
        <div className="admin-sidebar__label">WORKSPACE</div>
        {visibleGroups.map((group) => (
          <SidebarGroup
            key={group.id}
            group={group}
            expanded={expandedGroups.includes(group.id)}
            onToggle={() => toggleGroup(group.id)}
          />
        ))}
      </nav>
      <div className="admin-sidebar__footer">Administration Portal</div>
    </aside>
  );
}
