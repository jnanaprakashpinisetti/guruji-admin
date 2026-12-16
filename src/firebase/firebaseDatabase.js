import { database } from "./firebaseConfig";
import { ref, get, set, update, remove, push, query, orderByChild, equalTo, limitToFirst, limitToLast } from "firebase/database";
import { databasePath } from "../config/databasePaths";

function dbRef(path) {
  if (!database) throw new Error("Firebase Realtime Database is not configured.");
  // Absolute RTDB paths supplied by callers are still scoped below the app root.
  const normalized = String(path || "").replace(/^\/+|\/+$/g, "");
  return ref(database, databasePath(normalized));
}
export async function readData(path) { const snap = await get(dbRef(path)); return snap.exists() ? snap.val() : null; }
export async function writeData(path, value) { return set(dbRef(path), value); }
export async function updateData(path, value) { return update(dbRef(path), value); }
export async function deleteData(path) { return remove(dbRef(path)); }
export async function createData(path, value) { const child = push(dbRef(path)); await set(child, value); return child.key; }
export async function readByChild(path, child, value, limit) {
  let q = query(dbRef(path), orderByChild(child), equalTo(value));
  if (limit) q = query(q, limitToFirst(limit));
  const snap = await get(q); return snap.exists() ? snap.val() : {};
}
export async function readLatest(path, count = 20) {
  const snap = await get(query(dbRef(path), orderByChild("createdAt"), limitToLast(count)));
  return snap.exists() ? snap.val() : {};
}
