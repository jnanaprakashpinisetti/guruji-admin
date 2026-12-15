import React from "react";
import { usePermissions } from "../../hooks/usePermissions";
export default function PermissionGate({
  permission,
  permissions,
  requireAll = false,
  fallback = null,
  children,
}) {
  const access = usePermissions();
  const allowed = permissions
    ? requireAll
      ? access.canAll(permissions)
      : access.canAny(permissions)
    : access.can(permission);
  return allowed ? children : fallback;
}
