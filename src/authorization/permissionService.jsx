import { ROLES } from "./roles";
import { PERMISSIONS, MODULE_IDS, MODULE_ACTIONS, modulePermission } from "./permissions";

const ROLE_MODULES = {
  [ROLES.SUPER_ADMIN]: MODULE_IDS,
  [ROLES.ADMIN]: MODULE_IDS,
  [ROLES.MANAGER]: MODULE_IDS.filter((id) => !["admin", "login-tracker", "website-management", "asset-disposal"].includes(id)),
  [ROLES.EMPLOYEE]: ["dashboard", "existing", "leave", "attendance", "tasks", "qr-tools"],
  [ROLES.VOLUNTEER]: ["dashboard", "volunteers-list", "tasks", "qr-tools"],
  [ROLES.GUEST]: ["dashboard"],
};
const ROLE_ACTIONS = {
  [ROLES.SUPER_ADMIN]: MODULE_ACTIONS,
  [ROLES.ADMIN]: ["view", "create", "edit", "delete", "export", "print", "manage"],
  [ROLES.MANAGER]: ["view", "create", "edit", "export", "print"],
  [ROLES.EMPLOYEE]: ["view"],
  [ROLES.VOLUNTEER]: ["view"],
  [ROLES.GUEST]: ["view"],
};
export const DEFAULT_ROLE_PERMISSIONS = Object.freeze(Object.fromEntries(
  Object.values(ROLES).map((role) => [role, [
    ...ROLE_MODULES[role].flatMap((moduleId) => ROLE_ACTIONS[role].map((action) => modulePermission(moduleId, action)))
      .filter((permission) => role !== ROLES.ADMIN || !["admin.manage", "website-management.manage"].includes(permission)),
    ...([ROLES.SUPER_ADMIN, ROLES.ADMIN].includes(role) ? [PERMISSIONS.USER_HISTORY_VIEW] : []),
    ...([ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.MANAGER].includes(role) ? [PERMISSIONS.QR_SCAN] : []),
  ]])
));

const LEGACY_PERMISSION_ALIASES = {
  "users.view": "admin.view", "users.create": "admin.create",
  "users.update": "admin.edit", "users.delete": "admin.delete",
  "roles.view": "admin.view", "roles.manage": "admin.manage",
  "finance.view": "donations.view", "finance.create": "donations.create",
  "finance.approve": "approvals.manage", "records.share": "reports.export",
};
export function hasPermission(role, permission, explicitPermissions = {}, rolePermissions = {}) {
  if (!role || !permission) return false;
  if (role === ROLES.SUPER_ADMIN) return true;
  if (role === ROLES.GUEST && !String(permission).endsWith(".view")) return false;
  const legacyAlias = Object.entries(LEGACY_PERMISSION_ALIASES).find(([, current]) => current === permission)?.[0];
  if (explicitPermissions?.deny?.includes(permission) || (legacyAlias && explicitPermissions?.deny?.includes(legacyAlias))) return false;
  if (explicitPermissions?.allow?.includes(permission) || (legacyAlias && explicitPermissions?.allow?.includes(legacyAlias))) return true;
  const configured = rolePermissions?.[role]?.permissions || rolePermissions?.[role];
  const allowed = Array.isArray(configured) ? configured : DEFAULT_ROLE_PERMISSIONS[role] || [];
  return allowed.includes(permission) || Boolean(legacyAlias && allowed.includes(legacyAlias));
}
export function getPermissionsForRole(role, rolePermissions = {}) {
  if (role === ROLES.SUPER_ADMIN) return [...DEFAULT_ROLE_PERMISSIONS[role]];
  const configured = rolePermissions?.[role]?.permissions || rolePermissions?.[role];
  return [...(Array.isArray(configured) ? configured : DEFAULT_ROLE_PERMISSIONS[role] || [])];
}
