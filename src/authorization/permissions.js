export const MODULE_IDS = Object.freeze(["dashboard", "admin", "donations", "donor-history", "approvals", "reports", "login-tracker", "qr-tools", "employees", "existing", "salaries", "leave", "attendance", "volunteers-list", "devotees-list", "vip-devotees", "staying", "sarva-darshanam", "special-darshanam", "vip-darshanam", "mouna-darshanam", "lucky-draw", "events-list", "old-events", "annadana", "education", "girl-baby", "swarga-prapthi", "divyang", "health-care", "emergency-relief", "others", "petty-cash", "maintenance", "development", "new-assets", "expense-requests", "assets-list", "asset-disposal", "facilities", "tasks", "website-management"]);
export const MODULE_ACTIONS = Object.freeze(["view", "create", "edit", "delete", "export", "print", "manage"]);
export const modulePermission = (moduleId, action = "view") => `${moduleId}.${action}`;

const LEGACY_PERMISSIONS = {
  DASHBOARD_VIEW: "dashboard.view",
  USERS_VIEW: "admin.view",
  USERS_CREATE: "admin.create",
  USERS_UPDATE: "admin.edit",
  USERS_DELETE: "admin.delete",
  ROLES_VIEW: "admin.view",
  ROLES_MANAGE: "admin.manage",
  SETTINGS_MANAGE: "website-management.manage",
  REPORTS_VIEW: "reports.view",
  REPORTS_EXPORT: "reports.export",
  FINANCE_VIEW: "donations.view",
  FINANCE_CREATE: "donations.create",
  FINANCE_APPROVE: "approvals.manage",
  AUDIT_VIEW: "login-tracker.view",
  SHARE: "records.share",
  USER_HISTORY_VIEW: "admin.history",
  QR_SCAN: "qr-tools.scan",
  QR_VALIDATE: "qr-tools.validate",
};
export const PERMISSIONS = Object.freeze({
  ...LEGACY_PERMISSIONS,
  ...Object.fromEntries(MODULE_IDS.flatMap((moduleId) =>
    MODULE_ACTIONS.map((action) => [`${moduleId.toUpperCase().replace(/-/g, "_")}_${action.toUpperCase()}`, modulePermission(moduleId, action)])
  )),
});
export const PERMISSION_GROUPS = Object.freeze([
  { label: "Overview & Administration", permissions: [...["dashboard","admin","reports","login-tracker","qr-tools"].flatMap((id) => MODULE_ACTIONS.map((action) => modulePermission(id, action))), PERMISSIONS.USER_HISTORY_VIEW, PERMISSIONS.QR_SCAN, PERMISSIONS.QR_VALIDATE] },
  { label: "People", permissions: ["employees","existing","volunteers-list","devotees-list","vip-devotees","staying","attendance","leave","salaries"].flatMap((id) => MODULE_ACTIONS.map((action) => modulePermission(id, action))) },
  { label: "Darshana & Events", permissions: ["sarva-darshanam","special-darshanam","vip-darshanam","mouna-darshanam","lucky-draw","events-list","old-events","donor-history"].flatMap((id) => MODULE_ACTIONS.map((action) => modulePermission(id, action))) },
  { label: "Services", permissions: ["donations","annadana","education","girl-baby","swarga-prapthi","divyang","health-care","emergency-relief","others"].flatMap((id) => MODULE_ACTIONS.map((action) => modulePermission(id, action))) },
  { label: "Finance, Assets & Operations", permissions: ["approvals","petty-cash","maintenance","development","new-assets","expense-requests","assets-list","asset-disposal","facilities","tasks","website-management"].flatMap((id) => MODULE_ACTIONS.map((action) => modulePermission(id, action))) },
]);
