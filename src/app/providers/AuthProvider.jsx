import React, { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { get, orderByChild, query, ref, equalTo, update } from "firebase/database";
import { auth, database } from "../../firebase/firebaseConfig";
import { databasePath } from "../../config/databasePaths";
import { ROLES, normalizeRoleId } from "../../authorization/roles";
import { formatDateTime } from "../../utils/dateFormat";

export const AuthContext = createContext(null);

const normalizeRole = (profile) => {
  const legacyRoles = Array.isArray(profile?.roles) ? profile.roles : [];
  return normalizeRoleId(profile?.role || (legacyRoles.length === 1 ? legacyRoles[0] : null));
};

async function loadProfile(firebaseUser) {
  const usersRef = ref(database, databasePath("Users"));
  const byUid = await get(ref(database, databasePath("Users", firebaseUser.uid)));
  if (byUid.exists()) {
    const currentProfile = byUid.val();
    if (!currentProfile.role && Array.isArray(currentProfile.roles) && currentProfile.roles.length === 1) {
      try {
        await update(ref(database, databasePath("Users", firebaseUser.uid)), {
          role: currentProfile.roles[0], roles: null, migratedAt: Date.now(), schemaVersion: 2,
        });
      } catch (migrationError) {
        console.warn("Single-role profile normalization was not permitted:", migrationError);
      }
      currentProfile.role = currentProfile.roles[0];
    }
    return { profile: currentProfile, profileKey: firebaseUser.uid };
  }

  // Compatibility migration: older installations stored profiles under push IDs.
  // Match by the verified Firebase email, never by a user-supplied identifier.
  const email = String(firebaseUser.email || "").trim().toLowerCase();
  if (email) {
    const legacyQuery = query(usersRef, orderByChild("email"), equalTo(email));
    const legacySnap = await get(legacyQuery);
    if (legacySnap.exists()) {
      const [legacyKey, legacyProfile] = Object.entries(legacySnap.val())[0];
      // Best-effort migration to UID-keyed profiles. Continue with the legacy
      // record if the current rules allow reads but not writes.
      if (legacyKey !== firebaseUser.uid) {
        try {
          const updates = {};
          updates[databasePath("Users", firebaseUser.uid)] = {
            ...legacyProfile, uid: firebaseUser.uid,
            role: legacyProfile.role || (Array.isArray(legacyProfile.roles) && legacyProfile.roles.length === 1 ? legacyProfile.roles[0] : null),
            migratedFrom: legacyKey, migratedAt: Date.now(),
          };
          await update(ref(database), updates);
        } catch (migrationError) {
          console.warn("Legacy user profile migration was not permitted:", migrationError);
        }
      }
      return { profile: legacyProfile, profileKey: legacyKey };
    }
  }
  return { profile: null, profileKey: null };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(auth));
  const [authError, setAuthError] = useState("");

  const hydrateUser = useCallback(async (firebaseUser) => {
    // Preserve a useful rejection message when signOut triggers the next
    // onAuthStateChanged(null) callback.
    if (!firebaseUser) { setUser(null); return; }
    setAuthError("");
    if (!database) throw new Error("Firebase Realtime Database is not configured. Check VITE_FIREBASE_DATABASE_URL.");
    const [{ profile, profileKey }, rolesSnapshot] = await Promise.all([
      loadProfile(firebaseUser),
      get(ref(database, databasePath("Roles"))),
    ]);
    if (!profile) {
      const message = `Firebase authenticated ${firebaseUser.email || "this account"}, but no user profile was found under ${databasePath("Users", firebaseUser.uid)}. Ask the Super Admin to link this Firebase account to a Guruji Admin user profile.`;
      // Keep the Firebase session alive so the designated one-time bootstrap
      // flow can create/link the missing Guruji profile. No app route is granted.
      setAuthError(message);
      setUser(null);
      return;
    }
    const role = normalizeRole(profile);
    if (!role) {
      setAuthError("Your account profile has no valid single role. Ask the Super Admin to correct your user profile.");
      setUser(null);
      await signOut(auth);
      return;
    }
    const now = Date.now();
    const status = String(profile.status || (profile.active === false ? "inactive" : "active")).toLowerCase();
    const startsAt = Number(profile.accessStartsAt || 0);
    const expiresAt = Number(profile.accessExpiresAt || 0);
    if (status !== "active" || (startsAt && now < startsAt) || (expiresAt && now >= expiresAt)) {
      setAuthError(expiresAt && now >= expiresAt
        ? "Your account access has expired. Contact your administrator."
        : startsAt && now < startsAt
          ? `Your access starts on ${formatDateTime(startsAt)}.`
          : "Your account is inactive. Contact your administrator.");
      setUser(null);
      await signOut(auth);
      return;
    }
    setUser({
      ...firebaseUser, uid: firebaseUser.uid,
      email: firebaseUser.email || profile.email || "",
      displayName: profile.displayName || profile.name || firebaseUser.displayName || "",
      username: profile.username || "", staffId: profile.staffId || "",
      role, permissionOverrides: profile.permissionOverrides || { allow: [], deny: [] },
      rolePermissions: rolesSnapshot.exists() ? rolesSnapshot.val() : {},
      status, accessStartsAt: profile.accessStartsAt || null,
      accessExpiresAt: profile.accessExpiresAt || null,
      superiorUid: profile.superiorUid || null, profile,
      profileKey,
    });
  }, []);

  useEffect(() => {
    if (!auth) { setLoading(false); setAuthError("Firebase Authentication is not configured."); return undefined; }
    return onAuthStateChanged(auth, async (nextUser) => {
      // Critical: keep protected routes waiting while the profile is being hydrated.
      setLoading(true);
      try { await hydrateUser(nextUser); }
      catch (error) {
        console.error("Unable to load account profile:", error);
        setUser(null);
        setAuthError(error?.code === "PERMISSION_DENIED" || /permission_denied/i.test(error?.message || "")
          ? "Firebase Authentication succeeded, but Realtime Database denied access to the user profile. Check the Guruji-1982/Admin-Data/Admin/Users read rules for signed-in users."
          : `Unable to load your account profile: ${error?.message || "Unknown database error"}`);
      } finally { setLoading(false); }
    }, (error) => {
      setUser(null); setAuthError(error?.message || "Authentication state could not be loaded."); setLoading(false);
    });
  }, [hydrateUser]);

  const refreshUser = useCallback(async () => {
    setLoading(true);
    try { await hydrateUser(auth?.currentUser || null); }
    finally { setLoading(false); }
  }, [hydrateUser]);

  // Enforce scheduled Volunteer/Guest expiry during an already-open session.
  useEffect(() => {
    if (!user) return undefined;
    const checkValidity = async () => {
      const now = Date.now();
      const startsAt = Number(user.accessStartsAt || 0);
      const expiresAt = Number(user.accessExpiresAt || 0);
      if ((startsAt && now < startsAt) || (expiresAt && now >= expiresAt)) {
        setAuthError(expiresAt && now >= expiresAt
          ? "Your account access has expired. Contact your administrator."
          : "Your account access has not started yet.");
        setUser(null);
        try { await signOut(auth); } catch (error) { console.error("Could not close expired session:", error); }
      }
    };
    const interval = window.setInterval(checkValidity, 15000);
    const onFocus = () => checkValidity();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [user]);

  const value = useMemo(() => ({ user, loading, authError, clearAuthError: () => setAuthError(""), refreshUser, setUser }), [user, loading, authError, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
