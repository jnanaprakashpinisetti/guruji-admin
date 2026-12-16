import { useMemo } from "react";
import { useAuth } from "./useAuth";
import { hasPermission } from "../authorization/permissionService";

export function usePermissions() {
  const { user } = useAuth();
  const role = user?.role || null;
  const rolePermissions = user?.rolePermissions || {};
  return useMemo(() => ({
    role,
    roles: role ? [role] : [],
    can: (permission) => hasPermission(role, permission, user?.permissionOverrides || {}, rolePermissions),
    canAny: (permissions) => permissions.some((permission) => hasPermission(role, permission, user?.permissionOverrides || {}, rolePermissions)),
    canAll: (permissions) => permissions.every((permission) => hasPermission(role, permission, user?.permissionOverrides || {}, rolePermissions)),
  }), [user, role, rolePermissions]);
}
