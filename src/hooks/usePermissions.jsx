import { useMemo } from "react";
import { useAuth } from "./useAuth";
import { hasPermission } from "../authorization/permissionService";
export function usePermissions() {
  const { user } = useAuth();
  const roles = user?.roles || [];
  const rolePermissions = user?.rolePermissions || {};
  return useMemo(() => ({
    roles,
    can: (permission) => hasPermission(roles, permission, user?.permissions, rolePermissions),
    canAny: (permissions) => permissions.some((permission) => hasPermission(roles, permission, user?.permissions, rolePermissions)),
    canAll: (permissions) => permissions.every((permission) => hasPermission(roles, permission, user?.permissions, rolePermissions)),
  }), [user, roles.join("|"), rolePermissions]);
}
