import { get, ref, push, set, update, remove } from "firebase/database";
import { auth, database } from "../../firebase/firebaseConfig";
import { databasePath } from "../../config/databasePaths";

function collectionRef(collection) {
  if (!database) throw new Error("Firebase Realtime Database is not configured.");
  return ref(database, databasePath("Data", collection));
}
function actorId() { return auth?.currentUser?.uid || null; }
async function audit(action, collection, recordId, details = {}) {
  if (!database) return;
  try {
    const logRef = push(ref(database, databasePath("AuditLogs")));
    await set(logRef, { actorId: actorId(), action, entityType: collection, entityId: recordId, details, createdAt: Date.now() });
  } catch (error) {
    console.warn("Record saved but audit event could not be written:", error);
  }
}
export async function listRecords(collection, { includeDeleted = false } = {}) {
  const snapshot = await get(collectionRef(collection));
  if (!snapshot.exists()) return [];
  return Object.entries(snapshot.val()).map(([id, record]) => ({ id, ...record }))
    .filter((record) => includeDeleted || record.deletedAt == null)
    .sort((a, b) => Number(b.updatedAt || b.createdAt || 0) - Number(a.updatedAt || a.createdAt || 0));
}
export async function getRecord(collection, id) {
  if (!database) throw new Error("Firebase Realtime Database is not configured.");
  const snapshot = await get(ref(database, databasePath("Data", collection, id)));
  return snapshot.exists() ? { id, ...snapshot.val() } : null;
}
export async function createRecord(collection, values) {
  const recordRef = push(collectionRef(collection));
  const now = Date.now();
  const record = { ...values, id: recordRef.key, status: values.status || "active", schemaVersion: 1, createdAt: now, createdBy: actorId(), updatedAt: now, updatedBy: actorId(), deletedAt: null };
  await set(recordRef, record);
  await audit("RECORD_CREATED", collection, recordRef.key, { fields: Object.keys(values) });
  return record;
}
export async function updateRecord(collection, id, values) {
  if (!database) throw new Error("Firebase Realtime Database is not configured.");
  const now = Date.now();
  await update(ref(database, databasePath("Data", collection, id)), { ...values, updatedAt: now, updatedBy: actorId() });
  await audit("RECORD_UPDATED", collection, id, { fields: Object.keys(values) });
  return getRecord(collection, id);
}
export async function archiveRecord(collection, id) {
  if (!database) throw new Error("Firebase Realtime Database is not configured.");
  const now = Date.now();
  await update(ref(database, databasePath("Data", collection, id)), { status: "archived", deletedAt: now, deletedBy: actorId(), updatedAt: now, updatedBy: actorId() });
  await audit("RECORD_ARCHIVED", collection, id);
}
export async function restoreRecord(collection, id) {
  if (!database) throw new Error("Firebase Realtime Database is not configured.");
  const now = Date.now();
  await update(ref(database, databasePath("Data", collection, id)), { status: "active", deletedAt: null, deletedBy: null, updatedAt: now, updatedBy: actorId() });
  await audit("RECORD_RESTORED", collection, id);
}
export async function permanentlyDeleteRecord(collection, id) {
  if (!database) throw new Error("Firebase Realtime Database is not configured.");
  await remove(ref(database, databasePath("Data", collection, id)));
  await audit("RECORD_PERMANENTLY_DELETED", collection, id);
}
