import { get, onValue, ref, runTransaction, update } from "firebase/database";
import { database } from "../../firebase/firebaseConfig";
import { uploadFile } from "../../firebase/firebaseStorage";
import { compressImageFile } from "../../utils/imageCompression";

export const EMPLOYEES_PATH = "Guruji-1982/Admin-Data/EmployeesData";
export const EXISTING_EMPLOYEES_PATH = "Guruji-1982/Admin-Data/ExistingEmployeesData";
const SEQUENCE_PATH = "Guruji-1982/Admin-Data/Sequences/Employees/lastId";
const db = () => {
  if (!database) throw new Error("Firebase Realtime Database is not configured.");
  return database;
};
const actorOf = (user) => ({ uid: user?.uid || "", name: user?.displayName || user?.email || "User", role: user?.role || "" });
const normalize = (id, data = {}) => ({ ...data, id, employeeId: data.employeeId || id });
export function subscribeToEmployees(onData, onError) {
  return onValue(ref(db(), EMPLOYEES_PATH), (snap) => {
    const rows = Object.entries(snap.val() || {}).map(([id, value]) => normalize(id, value)).filter((row) => row.status !== "archived");
    rows.sort((a,b) => Number(b.createdAtMs || 0) - Number(a.createdAtMs || 0));
    onData(rows);
  }, onError);
}
export function subscribeToExistingEmployees(onData, onError) {
  return onValue(ref(db(), EXISTING_EMPLOYEES_PATH), (snap) => {
    const rows = Object.entries(snap.val() || {}).map(([id, value]) => normalize(id, value));
    rows.sort((a,b) => Number(b.archivedAtMs || 0) - Number(a.archivedAtMs || 0));
    onData(rows);
  }, onError);
}
export async function listEmployees() {
  const snap = await get(ref(db(), EMPLOYEES_PATH));
  return Object.entries(snap.val() || {}).map(([id, value]) => normalize(id, value)).filter((row) => row.status !== "archived");
}
async function nextEmployeeId() {
  const existing = await get(ref(db(), EMPLOYEES_PATH));
  const maxExisting = Object.keys(existing.val() || {}).reduce((max, key) => {
    const match = key.match(/^EMP-(\d+)$/);
    return match ? Math.max(max, Number(match[1]) || 0) : max;
  }, 0);
  const result = await runTransaction(ref(db(), SEQUENCE_PATH), (current) => Math.max(Number(current) || 0, maxExisting) + 1);
  if (!result.committed) throw new Error("Could not generate Employee ID.");
  return `EMP-${String(result.snapshot.val()).padStart(2, "0")}`;
}
export async function saveEmployee(values, user, existingId = "") {
  const actor = actorOf(user);
  if (!actor.uid) throw new Error("Please sign in again before saving.");
  const id = existingId || await nextEmployeeId();
  const now = Date.now();
  const payload = { ...values, employeeId: id, status: "active", updatedAtMs: now, updatedBy: actor };
  if (!existingId) { payload.createdAtMs = now; payload.createdBy = actor; }
  const uploads = {};
  if (values.photoFile) {
    if (!["image/jpeg","image/png"].includes(values.photoFile.type)) throw new Error("Employee photo must be a JPG or PNG image.");
    const compressedPhoto = await compressImageFile(values.photoFile, 90 * 1024, 800);
    const uploaded = await uploadFile(`Admin-Data/Employees/${id}/employee-photo-${now}.jpg`, compressedPhoto);
    uploads.photo = { url: uploaded.downloadURL, path: uploaded.fullPath, name: values.photoFile.name };
  }
  if (values.idProofFile) {
    if (values.idProofFile.size >= 150 * 1024) throw new Error("ID proof must be smaller than 150 KB.");
    if (!["application/pdf","image/jpeg"].includes(values.idProofFile.type)) throw new Error("ID proof must be a PDF or JPG file.");
    const uploaded = await uploadFile(`Admin-Data/Employees/${id}/id-proof-${now}`, values.idProofFile);
    uploads.idProof = { url: uploaded.downloadURL, path: uploaded.fullPath, name: values.idProofFile.name };
  }
  delete payload.photoFile; delete payload.idProofFile;
  if (Object.keys(uploads).length) Object.assign(payload, uploads);
  await update(ref(db(), `${EMPLOYEES_PATH}/${id}`), payload);
  return normalize(id, { ...(existingId ? (await get(ref(db(), `${EMPLOYEES_PATH}/${id}`))).val() : {}), ...payload });
}
export async function archiveEmployee(employee, reason, user) {
  if (!String(reason || "").trim()) throw new Error("Enter a reason for deleting this employee.");
  const now = Date.now();
  const archived = { ...employee, status: "archived", archiveReason: reason.trim(), archivedAtMs: now, archivedBy: actorOf(user) };
  await update(ref(db()), {
    [`${EXISTING_EMPLOYEES_PATH}/${employee.id}`]: archived,
    [`${EMPLOYEES_PATH}/${employee.id}`]: null,
  });
  return archived;
}
