export const PERMISSIONS = Object.freeze({
  DASHBOARD_VIEW: "dashboard.view",
  USERS_VIEW: "users.view",
  USERS_CREATE: "users.create",
  USERS_UPDATE: "users.update",
  USERS_DELETE: "users.delete",
  ROLES_VIEW: "roles.view",
  ROLES_MANAGE: "roles.manage",
  SETTINGS_MANAGE: "settings.manage",
  REPORTS_VIEW: "reports.view",
  REPORTS_EXPORT: "reports.export",
  FINANCE_VIEW: "finance.view",
  FINANCE_CREATE: "finance.create",
  FINANCE_APPROVE: "finance.approve",
  AUDIT_VIEW: "audit.view",
  SHARE: "records.share",
});

export const PERMISSION_GROUPS = Object.freeze([
  { label: "Dashboard", permissions: [PERMISSIONS.DASHBOARD_VIEW] },
  { label: "User management", permissions: [PERMISSIONS.USERS_VIEW, PERMISSIONS.USERS_CREATE, PERMISSIONS.USERS_UPDATE, PERMISSIONS.USERS_DELETE] },
  { label: "Role management", permissions: [PERMISSIONS.ROLES_VIEW, PERMISSIONS.ROLES_MANAGE] },
  { label: "Reports", permissions: [PERMISSIONS.REPORTS_VIEW, PERMISSIONS.REPORTS_EXPORT] },
  { label: "Finance", permissions: [PERMISSIONS.FINANCE_VIEW, PERMISSIONS.FINANCE_CREATE, PERMISSIONS.FINANCE_APPROVE] },
  { label: "Administration", permissions: [PERMISSIONS.SETTINGS_MANAGE, PERMISSIONS.AUDIT_VIEW, PERMISSIONS.SHARE] },
]);
