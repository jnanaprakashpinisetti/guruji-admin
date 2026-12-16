import { hasPermission } from "../authorization/permissionService";
import { modulePermission } from "../authorization/permissions";
import { normalizeRoleId } from "../authorization/roles";

/**
 * Client-side visibility only. Matching Firebase Realtime Database Rules
 * must independently protect each sensitive data path.
 */
export function getVisibleNavigation(groups, user) {
  const role = normalizeRoleId(user?.role);
  if (!role) return [];
  const rolePermissions = user?.rolePermissions || {};
  const explicit = user?.permissionOverrides || {};
  return groups.map((group) => ({
    ...group,
    children: (group.children || []).filter((item) =>
      hasPermission(role, modulePermission(item.id, "view"), explicit, rolePermissions)
    ),
  })).filter((group) =>
    group.children.length > 0 && (!group.roles?.length || group.roles.includes(role))
  );
}
