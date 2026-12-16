import React, { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { get, ref } from "firebase/database";
import { auth, database } from "../../firebase/firebaseConfig";
import { databasePath } from "../../config/databasePaths";
import { ROLES } from "../../authorization/roles";

// This email allowlist only unlocks the initial admin UI for the named account.
// Database Security Rules must still verify the stored role profile before data access.
const INITIAL_SUPER_ADMIN_EMAILS = ["prakash@gmail.com"];

export const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(auth));

  const hydrateUser = useCallback(async (firebaseUser) => {
    if (!firebaseUser) { setUser(null); return; }
    let profile = null;
    try {
      if (database) {
        const snapshot = await get(ref(database, databasePath("Users", firebaseUser.uid)));
        profile = snapshot.exists() ? snapshot.val() : null;
      }
    } catch (error) {
      console.error("Unable to load user profile:", error);
    }
    let rolePermissions = {};
    try {
      if (database) {
        const rolesSnapshot = await get(ref(database, databasePath("Roles")));
        rolePermissions = rolesSnapshot.exists() ? rolesSnapshot.val() : {};
      }
    } catch (error) {
      console.error("Unable to load role permissions:", error);
    }
    const isBootstrapAdmin = INITIAL_SUPER_ADMIN_EMAILS.includes(String(firebaseUser.email || "").toLowerCase());
    const profileRoles = Array.isArray(profile?.roles) ? profile.roles : (profile?.role ? [profile.role] : []);
    const roles = profile?.status === "inactive" ? [] : (isBootstrapAdmin ? [ROLES.SUPER_ADMIN] : profileRoles);
    setUser({
      ...firebaseUser,
      uid: firebaseUser.uid,
      email: firebaseUser.email || profile?.email || "",
      displayName: profile?.displayName || firebaseUser.displayName || "",
      roles,
      permissions: profile?.permissionOverrides || profile?.permissions || {},
      rolePermissions,
      status: profile?.status || "active",
      profile: profile || {},
      isBootstrapAdmin,
    });
  }, []);

  useEffect(() => {
    if (!auth) { setLoading(false); return undefined; }
    return onAuthStateChanged(auth, async (nextUser) => {
      await hydrateUser(nextUser);
      setLoading(false);
    }, () => { setUser(null); setLoading(false); });
  }, [hydrateUser]);

  const refreshUser = useCallback(async () => {
    if (auth?.currentUser) await auth.currentUser.reload();
    await hydrateUser(auth?.currentUser || null);
  }, [hydrateUser]);

  const value = useMemo(() => ({ user, loading, refreshUser, setUser }), [user, loading, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
