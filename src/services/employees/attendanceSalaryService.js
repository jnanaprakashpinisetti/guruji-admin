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
  const idKey = `${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
  const payload = { ...values, type, year: Number(year), month: Number(month), monthKey: key, createdAtMs: Date.now(), createdBy: actor?.displayName || actor?.email || "User" };
  const monthRef = ref(db(), employeePaymentPath(id, type, key));
  const result = await runTransaction(monthRef, (current) => {
    // One Salary / Advance / Bonus record per employee, type and month.
    if (current && Object.keys(current).length > 0) return;
    return { [idKey]: payload };
  }, { applyLocally: false });
  if (!result.committed) {
    throw new Error(`${type} has already been recorded for ${key}. Review the existing payment before adding another.`);
  }
  return { ...payload, id: idKey };
}
export async function getEmployeeAttendance(id, year, month) {
  const snap = await get(ref(db(), employeeAttendancePath(id, monthKey(year,month))));
  return snap.val() || {};
}

export async function clearAttendanceDay(id, key, day) {
  await remove(ref(db(), `${employeeAttendancePath(id, key)}/${String(day).padStart(2, "0")}`));
}
