import { ROLES } from "./roles";
import { PERMISSIONS } from "./permissions";

export const DEFAULT_ROLE_PERMISSIONS = Object.freeze({
  [ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS),
  [ROLES.ADMIN]: Object.values(PERMISSIONS).filter((p) => p !== PERMISSIONS.ROLES_MANAGE && p !== PERMISSIONS.SETTINGS_MANAGE),
  [ROLES.MANAGER]: [
    PERMISSIONS.DASHBOARD_VIEW, PERMISSIONS.USERS_VIEW, PERMISSIONS.USERS_CREATE,
    PERMISSIONS.USERS_UPDATE, PERMISSIONS.REPORTS_VIEW, PERMISSIONS.REPORTS_EXPORT,
    PERMISSIONS.FINANCE_VIEW, PERMISSIONS.FINANCE_CREATE, PERMISSIONS.SHARE,
  ],
  [ROLES.EMPLOYEE]: [PERMISSIONS.DASHBOARD_VIEW],
  [ROLES.VOLUNTEER]: [PERMISSIONS.DASHBOARD_VIEW],
  [ROLES.GUEST]: [PERMISSIONS.DASHBOARD_VIEW],
});

export function hasPermission(roles = [], permission, explicitPermissions = [], rolePermissions = {}) {
  if (explicitPermissions?.deny?.includes(permission)) return false;
  if (explicitPermissions?.allow?.includes("*") || explicitPermissions?.allow?.includes(permission) || explicitPermissions?.includes?.(permission)) return true;
  return assignedRoles.some((role) => {
    const configured = rolePermissions?.[role]?.permissions || rolePermissions?.[role];
    return (Array.isArray(configured) ? configured : DEFAULT_ROLE_PERMISSIONS[role] || []).includes(permission);
  });
}
export function getPermissionsForRole(role, rolePermissions = {}) {
  const configured = rolePermissions?.[role]?.permissions || rolePermissions?.[role];
  return [...(Array.isArray(configured) ? configured : DEFAULT_ROLE_PERMISSIONS[role] || [])];
}
