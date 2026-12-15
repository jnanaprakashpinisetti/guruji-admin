export const classNames = (...values) => values.flatMap(value =>
  typeof value === "string" ? [value] :
  value && typeof value === "object" ? Object.entries(value).filter(([, enabled]) => Boolean(enabled)).map(([key]) => key) : []
).filter(Boolean).join(" ");
export const isEmpty = value => value == null || (typeof value === "string" && !value.trim()) ||
  (Array.isArray(value) && value.length === 0) || (typeof value === "object" && !Array.isArray(value) && Object.keys(value).length === 0);
export const safeJsonParse = (value, fallback = null) => { try { return JSON.parse(value); } catch { return fallback; } };
export const omit = (object, keys = []) => Object.fromEntries(Object.entries(object || {}).filter(([key]) => !keys.includes(key)));
export const pick = (object, keys = []) => Object.fromEntries(keys.filter(key => Object.prototype.hasOwnProperty.call(object || {}, key)).map(key => [key, object[key]]));
export const generateId = (prefix = "ID") => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
export const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
