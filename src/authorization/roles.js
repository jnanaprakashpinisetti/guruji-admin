export const ROLES = Object.freeze({
  SUPER_ADMIN: "SUPER_ADMIN",
  ADMIN: "ADMIN",
  MANAGER: "MANAGER",
  EMPLOYEE: "EMPLOYEE",
  VOLUNTEER: "VOLUNTEER",
  GUEST: "GUEST",
});

export const ROLE_LABELS = Object.freeze({
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Administrator",
  MANAGER: "Manager",
  EMPLOYEE: "Employee",
  VOLUNTEER: "Volunteer",
  GUEST: "Guest",
});

// Normalize values written by older Guruji Admin builds. Keep this mapping
// centralized so authentication, tables, forms and authorization agree.
export const normalizeRoleId = (value) => {
  const role = String(value || "").trim().toUpperCase().replace(/[\s-]+/g, "_");
  const aliases = {
    SUPERADMIN: ROLES.SUPER_ADMIN,
    SUPER_ADMINISTRATOR: ROLES.SUPER_ADMIN,
    ADMINISTRATOR: ROLES.ADMIN,
    ADMINISTRATIVE: ROLES.ADMIN,
    STAFF: ROLES.EMPLOYEE,
  };
  const normalized = aliases[role] || role;
  return Object.values(ROLES).includes(normalized) ? normalized : null;
};

export const ROLE_LEVELS = Object.freeze({
  [ROLES.SUPER_ADMIN]: 100,
  [ROLES.ADMIN]: 80,
  [ROLES.MANAGER]: 60,
  [ROLES.EMPLOYEE]: 40,
  [ROLES.VOLUNTEER]: 20,
  [ROLES.GUEST]: 10,
});
export const ROLE_PREFIXES = Object.freeze({
  [ROLES.SUPER_ADMIN]: "SA",
  [ROLES.ADMIN]: "AD",
  [ROLES.MANAGER]: "MG",
  [ROLES.EMPLOYEE]: "EM",
  [ROLES.VOLUNTEER]: "VO",
  [ROLES.GUEST]: "GU",
});
