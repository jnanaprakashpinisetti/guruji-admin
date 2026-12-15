export function toDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}
export function toISODate(value = new Date()) {
  const date = toDate(value); if (!date) return "";
  const year = date.getFullYear(), month = String(date.getMonth()+1).padStart(2,"0"), day = String(date.getDate()).padStart(2,"0");
  return `${year}-${month}-${day}`;
}
export function startOfDay(value = new Date()) { const d = toDate(value); if (!d) return null; d.setHours(0,0,0,0); return d; }
export function endOfDay(value = new Date()) { const d = toDate(value); if (!d) return null; d.setHours(23,59,59,999); return d; }
export function addDays(value, amount) { const d = toDate(value); if (!d) return null; d.setDate(d.getDate()+Number(amount)); return d; }
export function getMonthRange(value = new Date()) {
  const d = toDate(value); if (!d) return { start:null, end:null };
  return { start:new Date(d.getFullYear(),d.getMonth(),1), end:new Date(d.getFullYear(),d.getMonth()+1,0,23,59,59,999) };
}
export function daysBetween(from, to) {
  const a=startOfDay(from), b=startOfDay(to); if (!a || !b) return null;
  return Math.round((b-a)/86400000);
}
