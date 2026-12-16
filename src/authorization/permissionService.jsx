import { ROLES } from "./roles";
import { PERMISSIONS } from "./permissions";

export const DEFAULT_ROLE_PERMISSIONS = Object.freeze({
  [ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS),
  [ROLES.ADMIN]: Object.values(PERMISSIONS).filter(
    (p) => p !== PERMISSIONS.ROLES_MANAGE && p !== PERMISSIONS.SETTINGS_MANAGE
  ),
  [ROLES.MANAGER]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.USERS_CREATE,
    PERMISSIONS.USERS_UPDATE,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_EXPORT,
    PERMISSIONS.FINANCE_VIEW,
    PERMISSIONS.FINANCE_CREATE,
    PERMISSIONS.SHARE,
  ],
  [ROLES.EMPLOYEE]: [PERMISSIONS.DASHBOARD_VIEW],
  [ROLES.VOLUNTEER]: [PERMISSIONS.DASHBOARD_VIEW],
  // Guests are intentionally view-only and do not receive access to financial,
  // personnel, audit, user-management or administrative pages.
  [ROLES.GUEST]: [PERMISSIONS.DASHBOARD_VIEW],
});

export function hasPermission(
  role,
  permission,
  explicitPermissions = {},
  rolePermissions = {}
) {
  if (!role || !permission) return false;
  if (role === ROLES.SUPER_ADMIN) return true;
  if (role === ROLES.GUEST) return permission === PERMISSIONS.DASHBOARD_VIEW;
  if (explicitPermissions?.deny?.includes(permission)) return false;
  if (explicitPermissions?.allow?.includes(permission)) return true;
  const configured =
    rolePermissions?.[role]?.permissions || rolePermissions?.[role];
  const allowed = Array.isArray(configured)
    ? configured
    : DEFAULT_ROLE_PERMISSIONS[role] || [];
  return allowed.includes(permission);
}

export function getPermissionsForRole(role, rolePermissions = {}) {
  if (role === ROLES.SUPER_ADMIN) return [...DEFAULT_ROLE_PERMISSIONS[role]];
  const configured =
    rolePermissions?.[role]?.permissions || rolePermissions?.[role];
  return [
    ...(Array.isArray(configured)
      ? configured
      : DEFAULT_ROLE_PERMISSIONS[role] || []),
  ];
}
