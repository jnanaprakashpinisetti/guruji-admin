import { useMemo } from "react";
import { useAuth } from "./useAuth";
import { hasPermission } from "../authorization/permissionService";
export function usePermissions() {
  const { user } = useAuth();
  const roles = user?.roles || (user?.role ? [user.role] : []);
  return useMemo(
    () => ({
      roles,
      can: (permission) => hasPermission(roles, permission, user?.permissions),
      canAny: (permissions) =>
        permissions.some((permission) =>
          hasPermission(roles, permission, user?.permissions)
        ),
      canAll: (permissions) =>
        permissions.every((permission) =>
          hasPermission(roles, permission, user?.permissions)
        ),
    }),
    [user, roles.join("|")]
  );
}
