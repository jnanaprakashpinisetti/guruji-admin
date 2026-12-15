export const APP_NAME = "Guruji Admin";
export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];
export const DATE_FORMAT = "dd/MM/yyyy";
export const CURRENCY = "INR";
export const LOCALE = "en-IN";
export const USER_ROLES = Object.freeze({
  SUPER_ADMIN: "SUPER_ADMIN", ADMIN: "ADMIN", MANAGER: "MANAGER",
  EMPLOYEE: "EMPLOYEE", VOLUNTEER: "VOLUNTEER", GUEST: "GUEST",
});
export const RECORD_STATUS = Object.freeze({
  ACTIVE: "active", INACTIVE: "inactive", PENDING: "pending",
  APPROVED: "approved", REJECTED: "rejected", ARCHIVED: "archived",
});
export const FIREBASE_PATHS = Object.freeze({
  USERS: "Users", ROLES: "Roles", AUDIT_LOGS: "AuditLogs",
  NOTIFICATIONS: "Notifications", SETTINGS: "Settings",
});
