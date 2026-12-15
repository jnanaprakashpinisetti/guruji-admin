import { CURRENCY, LOCALE } from "./constants";
export function formatCurrency(value, currency = CURRENCY, locale = LOCALE) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
}
export function formatNumber(value, locale = LOCALE) {
  const number = Number(value); return Number.isFinite(number) ? new Intl.NumberFormat(locale).format(number) : "—";
}
export function formatDate(value, options = {}) {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(LOCALE, { day:"2-digit", month:"2-digit", year:"numeric", ...options }).format(date);
}
export function formatDateTime(value) {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat(LOCALE, { dateStyle:"medium", timeStyle:"short" }).format(date);
}
export const formatName = value => String(value || "").trim().replace(/\s+/g, " ").replace(/\b\w/g, c => c.toUpperCase());
export const truncate = (value, length = 40) => {
  const text = String(value ?? ""); return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
};
export const toTitleCase = value => String(value || "").replace(/[_-]+/g, " ").replace(/\b\w/g, c => c.toUpperCase());
