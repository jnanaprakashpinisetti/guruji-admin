/**
 * All application data is scoped under this single Realtime Database root.
 * Keep this prefix centralized; never hard-code root-level collection paths.
 */
export const DATABASE_ROOT = "Guruji-1982/Admin-Data/Admin";
export const databasePath = (...segments) =>
  [DATABASE_ROOT, ...segments].filter(Boolean).map((part) => String(part).replace(/^\/+|\/+$/g, "")).join("/");
