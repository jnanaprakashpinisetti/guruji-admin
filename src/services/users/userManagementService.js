import { initializeApp, deleteApp } from "firebase/app";
import { createUserWithEmailAndPassword, deleteUser, getAuth, sendPasswordResetEmail } from "firebase/auth";
import { get, ref, set, update, push, runTransaction, query, orderByChild, equalTo } from "firebase/database";
import { auth, database, firebaseConfig } from "../../firebase/firebaseConfig";
import { databasePath } from "../../config/databasePaths";
import { ROLES } from "../../authorization/roles";

const ROLE_PREFIX = {
  [ROLES.SUPER_ADMIN]: "SA", [ROLES.ADMIN]: "AD", [ROLES.MANAGER]: "M",
  [ROLES.EMPLOYEE]: "EM", [ROLES.VOLUNTEER]: "VO", [ROLES.GUEST]: "GU",
};
const normalizeUsername = (value) => String(value || "").trim().toLowerCase();
function requireDatabase() {
  if (!database) throw new Error("Firebase Realtime Database is not configured. Add your VITE_FIREBASE_* values.");
}
const ROLE_LEVEL = {
  [ROLES.SUPER_ADMIN]: 100, [ROLES.ADMIN]: 80, [ROLES.MANAGER]: 60,
  [ROLES.EMPLOYEE]: 40, [ROLES.VOLUNTEER]: 20, [ROLES.GUEST]: 10,
};
async function requireActor() {
  if (!auth?.currentUser) throw new Error("Please sign in again.");
  let snapshot = await get(ref(database, databasePath("Users", auth.currentUser.uid)));
  let actor = snapshot.exists() ? snapshot.val() : null;
  if (!actor && auth.currentUser.email) {
    const legacy = await get(query(
      ref(database, databasePath("Users")),
      orderByChild("email"),
      equalTo(String(auth.currentUser.email).toLowerCase())
    ));
    if (legacy.exists()) actor = Object.values(legacy.val())[0];
  }
  if (!actor) throw new Error("Your Guruji Admin user profile could not be verified. Ask the Super Admin to link your Firebase UID.");

  const legacyRoles = Array.isArray(actor.roles) ? actor.roles : [];
  actor.role = actor.role || (legacyRoles.length === 1 ? legacyRoles[0] : null);
  actor.status = String(actor.status || (actor.active === false ? "inactive" : "active")).toLowerCase();
  if (actor.status !== "active" || !Object.values(ROLES).includes(actor.role)) {
    throw new Error("Your account is not authorized to manage users.");
  }
  return actor;
}
function assertCanManageRole(actor, targetRole) {
  if (!Object.values(ROLES).includes(targetRole)) throw new Error("Select exactly one valid role.");
  if (targetRole === ROLES.SUPER_ADMIN) {
    throw new Error("Super Admin can only be assigned through the one-time bootstrap process. Existing users cannot create another Super Admin.");
  }
  if (actor.role !== ROLES.SUPER_ADMIN && ROLE_LEVEL[targetRole] >= ROLE_LEVEL[actor.role]) {
    throw new Error("You can only create or assign roles below your own access level.");
  }
}
async function reserveStaffId(role) {
  const prefix = ROLE_PREFIX[role];
  if (!prefix) throw new Error("Select a valid role.");
  const sequenceRef = ref(database, databasePath("Sequences", "userIds", prefix));
  // Seed the counter from existing profiles so a fresh deployment does not
  // generate E-01 again when legacy users already have E-01, E-02, etc.
  const usersSnapshot = await get(ref(database, databasePath("Users")));
  let existingMax = 0;
  if (usersSnapshot.exists()) {
    Object.values(usersSnapshot.val()).forEach((profile) => {
      const match = String(profile?.staffId || "").match(new RegExp(`^${prefix}-(\\d+)$`, "i"));
      if (match) existingMax = Math.max(existingMax, Number(match[1]) || 0);
    });
  }
  const result = await runTransaction(sequenceRef, (current) => Math.max(Number(current) || 0, existingMax) + 1);
  if (!result.committed) throw new Error("Could not reserve a unique user ID. Please try again.");
  return `${prefix}-${String(result.snapshot.val()).padStart(2, "0")}`;
}

/**
 * One-time first Super Admin bootstrap.
 *
 * The email is deliberately an explicit deployment setting. Realtime Database
 * Rules must additionally require auth.token.email to equal this address and
 * Bootstrap/superAdminUid to be empty before allowing the initial write.
 * This is not a general-purpose privilege escalation path.
 */
export async function bootstrapCurrentUserAsSuperAdmin() {
  requireDatabase();
  if (!auth?.currentUser) throw new Error("Sign in with the designated bootstrap account first.");
  const configuredEmail = String(import.meta.env.VITE_BOOTSTRAP_SUPER_ADMIN_EMAIL || "").trim().toLowerCase();
  const signedInEmail = String(auth.currentUser.email || "").trim().toLowerCase();
  if (!configuredEmail || signedInEmail !== configuredEmail) {
    throw new Error("This Firebase account is not configured as the initial Super Admin.");
  }

  const uid = auth.currentUser.uid;
  const profileRef = ref(database, databasePath("Users", uid));
  const existingProfile = await get(profileRef);
  if (existingProfile.exists()) {
    const existing = existingProfile.val();
    if (existing.role === ROLES.SUPER_ADMIN) return existing;
    throw new Error("A profile already exists for this account. Ask an existing Super Admin to correct its role.");
  }

  const usersSnapshot = await get(ref(database, databasePath("Users")));
  const existingSuperAdmin = usersSnapshot.exists() && Object.values(usersSnapshot.val()).some((profile) =>
    profile?.role === ROLES.SUPER_ADMIN ||
    (Array.isArray(profile?.roles) && profile.roles.includes(ROLES.SUPER_ADMIN))
  );
  if (existingSuperAdmin) throw new Error("A Super Admin already exists. Initial bootstrap is closed.");

  const claimRef = ref(database, databasePath("Bootstrap", "superAdminUid"));
  const claim = await runTransaction(claimRef, (current) => current == null ? uid : undefined);
  if (!claim.committed && claim.snapshot.val() !== uid) {
    throw new Error("Initial Super Admin bootstrap has already been claimed.");
  }

  const username = signedInEmail.split("@")[0].toLowerCase();
  const now = Date.now();
  const profile = {
    uid,
    staffId: "SA-01",
    username,
    email: signedInEmail,
    displayName: auth.currentUser.displayName || username.replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    role: ROLES.SUPER_ADMIN,
    status: "active",
    superiorUid: null,
    accessStartsAt: null,
    accessExpiresAt: null,
    permissionOverrides: { allow: [], deny: [] },
    createdAt: now,
    createdBy: uid,
    updatedAt: now,
    schemaVersion: 3,
    bootstrapAccount: true,
  };
  try {
    const updates = {};
    updates[databasePath("Users", uid)] = profile;
    updates[databasePath("Indexes", "usernames", username)] = { uid, email: signedInEmail };
    await update(ref(database), updates);
    return profile;
  } catch (error) {
    // Release the claim only if this account owns it, allowing a safe retry.
    try {
      await runTransaction(claimRef, (current) => current === uid ? null : undefined);
    } catch {}
    throw new Error(`Super Admin profile could not be created: ${error?.message || "Database write failed"}. Check the bootstrap Realtime Database Rules.`);
  }
}

export async function listManagedUsers() {
  requireDatabase();
  const snapshot = await get(ref(database, databasePath("Users")));
  if (!snapshot.exists()) return [];
  return Object.entries(snapshot.val()).map(([uid, profile]) => ({ uid, ...profile }))
    .sort((a, b) => String(a.displayName || a.email).localeCompare(String(b.displayName || b.email)));
}
export async function findUserByUsername(username) {
  requireDatabase();
  const key = normalizeUsername(username);
  if (!key) return null;
  const index = await get(ref(database, databasePath("Indexes", "usernames", key)));
  if (!index.exists()) return null;
  const indexValue = index.val();
  const uid = typeof indexValue === "string" ? indexValue : indexValue?.uid;
  if (!uid) return null;
  const profile = await get(ref(database, databasePath("Users", uid)));
  return profile.exists() ? { uid, ...profile.val() } : null;
}
export async function createManagedUser({
  email, password, displayName, username, role, superiorUid = "",
  accessStartsAt = null, accessExpiresAt = null, createdBy,
}) {
  requireDatabase();
  const actor = await requireActor();
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) throw new Error("Firebase configuration is incomplete.");
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanUsername = normalizeUsername(username);
  const cleanName = String(displayName || "").trim();
  if (!cleanName) throw new Error("Full name is required.");
  if (!/^[a-z0-9._-]{3,30}$/.test(cleanUsername)) throw new Error("Username must be 3–30 characters using letters, numbers, dots, underscores or hyphens.");
  assertCanManageRole(actor, role);
  if (role !== ROLES.SUPER_ADMIN && !superiorUid) {
    throw new Error("A reporting superior is required for this role.");
  }
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error("Enter a valid email address.");
  if (password.length < 6) throw new Error("Password must contain at least 6 characters.");
  const startMs = accessStartsAt ? new Date(accessStartsAt).getTime() : null;
  const expiryMs = accessExpiresAt ? new Date(accessExpiresAt).getTime() : null;
  if (startMs && !Number.isFinite(startMs)) throw new Error("Invalid access start date.");
  if (expiryMs && !Number.isFinite(expiryMs)) throw new Error("Invalid access expiry date.");
  if (startMs && expiryMs && expiryMs <= startMs) throw new Error("Access expiry must be later than the start date.");
  if ([ROLES.VOLUNTEER, ROLES.GUEST].includes(role) && !expiryMs) throw new Error("Volunteer and Guest accounts must have an access expiry date.");
  const usernameRef = ref(database, databasePath("Indexes", "usernames", cleanUsername));
  const usernameReservation = await runTransaction(usernameRef, (current) => current == null ? "__RESERVING__" : undefined);
  if (!usernameReservation.committed) throw new Error("That username is already in use.");
  let secondaryApp;
  let secondaryUser;
  try {
    if (superiorUid) {
      const superiorSnap = await get(ref(database, databasePath("Users", superiorUid)));
      if (!superiorSnap.exists() || superiorSnap.val().status !== "active") throw new Error("Selected superior is not an active user.");
      const superiorRole = superiorSnap.val().role;
      if ((ROLE_LEVEL[superiorRole] || 0) <= (ROLE_LEVEL[role] || 0)) {
        throw new Error("The selected superior must have a higher role level than the new user.");
      }
    }
    secondaryApp = initializeApp(firebaseConfig, `managed-user-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    const secondaryAuth = getAuth(secondaryApp);
    const credential = await createUserWithEmailAndPassword(secondaryAuth, cleanEmail, password);
    secondaryUser = credential.user;
    const staffId = await reserveStaffId(role);
    const now = Date.now();
    const profile = {
      uid: secondaryUser.uid, staffId, username: cleanUsername, email: cleanEmail,
      displayName: cleanName, role, status: "active",
      superiorUid: superiorUid || null,
      accessStartsAt: startMs,
      accessExpiresAt: expiryMs,
      permissionOverrides: { allow: [], deny: [] },
      createdAt: now, createdBy: createdBy || auth.currentUser.uid,
      updatedAt: now, schemaVersion: 2,
    };
    const updates = {};
    updates[databasePath("Users", secondaryUser.uid)] = profile;
    updates[databasePath("Indexes", "usernames", cleanUsername)] = { uid: secondaryUser.uid, email: cleanEmail };
    await update(ref(database), updates);
    await deleteApp(secondaryApp);
    return profile;
  } catch (error) {
    // Release the reserved username if account creation/profile persistence fails.
    try {
      const current = await get(usernameRef);
      if (current.exists() && current.val() === "__RESERVING__") await set(usernameRef, null);
    } catch {}
    if (secondaryUser && secondaryApp) {
      try { await deleteUser(secondaryUser); } catch {}
    }
    if (secondaryApp) { try { await deleteApp(secondaryApp); } catch {} }
    if (error.code === "auth/email-already-in-use") throw new Error("An account already exists for this email address.");
    throw error;
  }
}
export async function updateManagedUser(uid, changes, actorId) {
  requireDatabase();
  const actor = await requireActor();
  if (changes?.role) assertCanManageRole(actor, changes.role);
  const targetSnapshot = await get(ref(database, databasePath("Users", uid)));
  if (!targetSnapshot.exists()) throw new Error("The user profile does not exist.");
  if (targetSnapshot.val()?.role === ROLES.SUPER_ADMIN) {
    throw new Error("The Super Admin account is protected from standard user-management changes.");
  }
  const allowed = {};
  ["displayName", "role", "status", "superiorUid", "accessStartsAt", "accessExpiresAt", "permissionOverrides"].forEach((key) => {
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
  requireDatabase();
  const actor = await requireActor();
  if (actor.role !== ROLES.SUPER_ADMIN) throw new Error("Only Super Admin can change role permission templates.");
  if (roleId === ROLES.SUPER_ADMIN) throw new Error("Super Admin permissions cannot be reduced.");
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
  const ua = navigator.userAgent || "";
  const audit = {
    actorId: auth.currentUser.uid, action, entityType: "user",
    entityId: entityId || null, details, createdAt: Date.now(),
    client: {
      userAgent: ua, language: navigator.language || null,
      platform: navigator.platform || null, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || null,
      screen: `${window.screen?.width || 0}x${window.screen?.height || 0}`,
    },
    ipAddress: null, ipCapture: "Requires trusted server-side function",
    location: null, locationCapture: "Not collected without explicit consent",
  };
  await set(push(ref(database, databasePath("AuditLogs"))), audit);
}

export async function recordLoginSecurityEvent(uid) {
  if (!database || !uid) return;
  const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
  const browser = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Unknown";
  const os = /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "macOS" : /Android/.test(ua) ? "Android" : /iPhone|iPad|iPod/.test(ua) ? "iOS" : /Linux/.test(ua) ? "Linux" : "Unknown";
  let deviceId = null;
  try {
    deviceId = localStorage.getItem("guruji_device_id");
    if (!deviceId) {
      deviceId = globalThis.crypto?.randomUUID?.() || `device-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem("guruji_device_id", deviceId);
    }
  } catch { deviceId = "unavailable"; }
  const event = {
    uid, createdAt: Date.now(), event: "LOGIN_SUCCESS",
    sessionId: globalThis.crypto?.randomUUID?.() || `session-${Date.now()}`,
    deviceId,
    device: /Mobile|Android|iPhone|iPad/.test(ua) ? "Mobile/Tablet" : "Desktop",
    browser, os, userAgent: ua.slice(0, 500), language: navigator.language || null,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || null,
    screen: typeof window !== "undefined" ? `${window.screen?.width || 0}x${window.screen?.height || 0}` : null,
    ipAddress: null, ipCapture: "Requires trusted server-side capture; browser values are not authoritative.",
    location: null, locationCapture: "Not collected; requires explicit user consent.",
  };
  await set(push(ref(database, databasePath("LoginLogs"))), event);
}
export async function listRecentLoginEvents(limit = 50) {
  requireDatabase();
  const snapshot = await get(ref(database, databasePath("LoginLogs")));
  if (!snapshot.exists()) return [];
  return Object.entries(snapshot.val()).map(([id, item]) => ({ id, ...item }))
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, limit);
}
