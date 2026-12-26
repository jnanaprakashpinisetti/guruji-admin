import React, { useMemo, useState, useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { NAVIGATION } from "../../../navigation/navigationConfig";
import { getVisibleNavigation } from "../../../navigation/navigationPermissions";
import { useAuth } from "../../../hooks/useAuth";

function SidebarGroup({ group, expanded, onToggle, onNavigate }) {
  const location = useLocation();
  const hasActiveChild = group.children.some(
    (item) => location.pathname === item.path
  );
  const isExpanded = expanded || hasActiveChild;
  return (
    <section
      className={`admin-sidebar__group ${isExpanded ? "is-expanded" : ""}`}
    >
      <button
        type="button"
        className="admin-sidebar__group-trigger"
        aria-expanded={isExpanded}
        onClick={onToggle}
      >
        <i className={`bi ${group.icon}`} aria-hidden="true" />
        <span>{group.label}</span>
        <i
          className={`bi bi-chevron-${
            isExpanded ? "down" : "right"
          } admin-sidebar__chevron`}
          aria-hidden="true"
        />
      </button>
      {isExpanded && (
        <div className="admin-sidebar__submenu">
          {group.children.map((item) => (
            <NavLink
              key={item.id}
              to={item.path}
              onClick={onNavigate}
              className={({ isActive }) => {
                const parentActive = item.id === "devotees-list" && location.pathname.startsWith("/devotees");
                return `admin-sidebar__link ${isActive || parentActive ? "is-active" : ""}`;
              }}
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

export default function Sidebar({ open = false, onClose }) {
  const { user } = useAuth();
  const location = useLocation();
  const visibleGroups = useMemo(
    () => getVisibleNavigation(NAVIGATION, user),
    [user]
  );
  const [expandedGroups, setExpandedGroups] = useState(["management"]);
  const toggleGroup = (id) =>
    setExpandedGroups((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    onCloseRef.current?.();
  }, [location.pathname]); // close after navigation

  return (
    <>
      <button
        type="button"
        className={`admin-sidebar-backdrop ${open ? "is-visible" : ""}`}
        aria-label="Close navigation"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
      />
      <aside
        id="admin-primary-navigation"
        className={`admin-sidebar ${open ? "is-open" : ""}`}
      >
        <div className="admin-sidebar__brand">
          <span className="admin-sidebar__logo">G</span>
          <span>Guruji Admin</span>
          <button
            type="button"
            className="admin-sidebar__mobile-close"
            aria-label="Close navigation"
            onClick={onClose}
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>
        <nav className="admin-sidebar__nav" aria-label="Main navigation">
          <div className="admin-sidebar__label">WORKSPACE</div>
          {visibleGroups.map((group) => (
            <SidebarGroup
              key={group.id}
              group={group}
              expanded={expandedGroups.includes(group.id)}
              onToggle={() => toggleGroup(group.id)}
              onNavigate={onClose}
            />
          ))}
        </nav>
        <div className="admin-sidebar__footer">Administration Portal</div>
      </aside>
    </>
  );
}
