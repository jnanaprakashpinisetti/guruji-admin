import { get, onValue, ref, set, remove, runTransaction } from "firebase/database";
import { database } from "../../firebase/firebaseConfig";

const ROOT = "Guruji-1982/Admin-Data/EmployeesData";
const db = () => { if (!database) throw new Error("Firebase Realtime Database is not configured."); return database; };
const monthKey = (year, month) => `${String(year).slice(-2)}-${["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"][Number(month)]}`;
export const attendanceMonthKey = monthKey;
export const employeeAttendancePath = (id, key) => `${ROOT}/${id}/Attendance/${key}`;
export const employeePaymentPath = (id, type, key) => `${ROOT}/${id}/Payments/${type}/${key}`;
export function subscribeEmployeeAttendance(id, key, callback, onError) {
  return onValue(ref(db(), employeeAttendancePath(id, key)), snap => callback(snap.val() || {}), onError);
}
export async function saveAttendanceDay(id, key, day, status, actor) {
  const path = `${employeeAttendancePath(id,key)}/${String(day).padStart(2,"0")}`;
  await set(ref(db(), path), { status, date: `${key}-${String(day).padStart(2,"0")}`, updatedAtMs: Date.now(), updatedBy: actor?.displayName || actor?.email || "User" });
}
export async function listEmployeePayments(id, type) {
  const snap = await get(ref(db(), `${ROOT}/${id}/Payments/${type}`));
  const months = snap.val() || {};
  return Object.entries(months).flatMap(([month, entries]) => Object.entries(entries || {}).map(([paymentId, data]) => ({ ...data, id: paymentId, monthKey: month, type })) ).sort((a,b)=>(b.createdAtMs||0)-(a.createdAtMs||0));
}
export async function saveEmployeePayment(id, type, year, month, values, actor) {
  const key = monthKey(year, month);
  const monthRef = ref(db(), employeePaymentPath(id, type, key));
  const prefix = type === "Advance" ? "Advance" : type === "Bonus" ? "Bonus" : "Salary";
  const payload = { ...values, type, year: Number(year), month: Number(month), monthKey: key, createdAtMs: Date.now(), createdBy: actor?.displayName || actor?.email || "User" };
  let createdId = "";
  const result = await runTransaction(monthRef, (current) => {
    const entries = current && typeof current === "object" ? { ...current } : {};
    // Preserve one payment per employee, payment type and month, including legacy timestamp-keyed records.
    if (Object.keys(entries).length > 0) return;
    const sequence = Object.keys(entries).reduce((max, entryKey) => {
      const match = entryKey.match(new RegExp(`^${prefix}-(\\d+)$`, "i"));
      return match ? Math.max(max, Number(match[1])) : max;
    }, 0) + 1;
    createdId = `${prefix}-${String(sequence).padStart(2, "0")}`;
    entries[createdId] = payload;
    return entries;
  }, { applyLocally: false });
  if (!result.committed) throw new Error(`${type} has already been paid for ${key}. Review the existing payment before adding another.`);
  return { ...payload, id: createdId };
}
export async function getEmployeeAttendance(id, year, month) {
  const snap = await get(ref(db(), employeeAttendancePath(id, monthKey(year,month))));
  return snap.val() || {};
}

export async function clearAttendanceDay(id, key, day) {
  await remove(ref(db(), `${employeeAttendancePath(id, key)}/${String(day).padStart(2, "0")}`));
}

export async function listEmployeeAttendance(id) {
  const snap = await get(ref(db(), `${ROOT}/${id}/Attendance`));
  const months = snap.val() || {};
  return Object.entries(months).flatMap(([monthKey, entries]) =>
    Object.entries(entries || {}).map(([day, row]) => ({
      ...row,
      day,
      monthKey,
      year: Number(`20${String(monthKey).slice(0, 2)}`),
      month: ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"].indexOf(String(monthKey).slice(3).toUpperCase()),
    }))
  ).sort((a, b) => String(b.monthKey).localeCompare(String(a.monthKey)) || Number(b.day) - Number(a.day));
}
