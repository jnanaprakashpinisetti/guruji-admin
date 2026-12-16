import { initializeApp, deleteApp } from "firebase/app";
import { createUserWithEmailAndPassword, getAuth, sendPasswordResetEmail } from "firebase/auth";
import { get, ref, set, update, push } from "firebase/database";
import { auth, database, firebaseConfig } from "../../firebase/firebaseConfig";
import { databasePath } from "../../config/databasePaths";

function requireDatabase() {
  if (!database) throw new Error("Firebase Realtime Database is not configured. Add your VITE_FIREBASE_* values.");
}
function requireAdmin() {
  if (!auth?.currentUser) throw new Error("Please sign in again.");
}
export async function listManagedUsers() {
  requireDatabase();
  const snapshot = await get(ref(database, databasePath("Users")));
  if (!snapshot.exists()) return [];
  return Object.entries(snapshot.val()).map(([uid, profile]) => ({ uid, ...profile }))
    .sort((a, b) => String(a.displayName || a.email).localeCompare(String(b.displayName || b.email)));
}
export async function createManagedUser({ email, password, displayName, roles, createdBy }) {
  requireDatabase(); requireAdmin();
  if (!firebaseConfig.apiKey) throw new Error("Firebase configuration is incomplete.");
  const secondaryApp = initializeApp(firebaseConfig, `user-create-${Date.now()}`);
  try {
    const secondaryAuth = getAuth(secondaryApp);
    const credential = await createUserWithEmailAndPassword(secondaryAuth, email.trim(), password);
    const uid = credential.user.uid;
    const profile = {
      uid, email: email.trim().toLowerCase(), displayName: displayName.trim(),
      roles, status: "active", permissionOverrides: { allow: [], deny: [] },
      createdAt: Date.now(), createdBy: createdBy || auth.currentUser.uid,
      updatedAt: Date.now(), schemaVersion: 1,
    };
    await set(ref(database, databasePath("Users", uid)), profile);
    await deleteApp(secondaryApp);
    return profile;
  } catch (error) {
    try { await deleteApp(secondaryApp); } catch {}
    throw error;
  }
}
export async function updateManagedUser(uid, changes, actorId) {
  requireDatabase(); requireAdmin();
  const allowed = {};
  ["displayName", "roles", "status", "permissionOverrides"].forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(changes, key)) allowed[key] = changes[key];
  });
  allowed.updatedAt = Date.now();
  allowed.updatedBy = actorId || auth.currentUser.uid;
  await update(ref(database, databasePath("Users", uid)), allowed);
}
export async function sendManagedUserReset(email) {
  if (!auth) throw new Error("Firebase Auth is not configured.");
  return sendPasswordResetEmail(auth, email);
}
export async function saveRoleDefinition(roleId, definition, actorId) {
  requireDatabase(); requireAdmin();
  await set(ref(database, databasePath("Roles", roleId)), {
    ...definition, updatedAt: Date.now(), updatedBy: actorId || auth.currentUser.uid,
  });
}
export async function listRoleDefinitions() {
  requireDatabase();
  const snapshot = await get(ref(database, databasePath("Roles")));
  return snapshot.exists() ? snapshot.val() : {};
}
export async function writeUserAudit(action, entityId, details = {}) {
  if (!database || !auth?.currentUser) return;
  await set(push(ref(database, databasePath("AuditLogs"))), {
    actorId: auth.currentUser.uid, action, entityType: "user",
    entityId: entityId || null, details, createdAt: Date.now(),
  });
}
