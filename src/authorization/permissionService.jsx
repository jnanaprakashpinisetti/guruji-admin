import { ROLES } from "./roles";
import { PERMISSIONS } from "./permissions";

// UI permission helper only. Enforce the same rules in trusted backend / Firebase security rules.
const ROLE_PERMISSIONS = {
  [ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS),
  [ROLES.ADMIN]: Object.values(PERMISSIONS).filter(
    (p) => p !== PERMISSIONS.ROLES_MANAGE
  ),
  [ROLES.MANAGER]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.USERS_CREATE,
    PERMISSIONS.USERS_UPDATE,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.FINANCE_VIEW,
  ],
  [ROLES.EMPLOYEE]: [PERMISSIONS.DASHBOARD_VIEW],
  [ROLES.VOLUNTEER]: [PERMISSIONS.DASHBOARD_VIEW],
  [ROLES.GUEST]: [PERMISSIONS.DASHBOARD_VIEW],
};
export function hasPermission(
  roles = [],
  permission,
  explicitPermissions = []
) {
  if (
    explicitPermissions.includes("*") ||
    explicitPermissions.includes(permission)
  )
    return true;
  return roles.some((role) => ROLE_PERMISSIONS[role]?.includes(permission));
}
export function getPermissionsForRole(role) {
  return [...(ROLE_PERMISSIONS[role] || [])];
}
