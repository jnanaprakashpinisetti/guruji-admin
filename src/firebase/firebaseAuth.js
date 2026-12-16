import {
  signInWithEmailAndPassword, signOut, sendPasswordResetEmail, updatePassword,
} from "firebase/auth";
import { get, ref, query, orderByChild, equalTo } from "firebase/database";
import { auth, database } from "./firebaseConfig";
import { databasePath } from "../config/databasePaths";

function requireAuth() {
  if (!auth) throw new Error("Firebase Auth is not configured. Check your VITE_FIREBASE_* environment variables.");
}
export async function loginWithIdentifier(identifier, password) {
  requireAuth();
  const value = String(identifier || "").trim();
  if (!value || !password) throw new Error("Enter your username or email and password.");
  let email = value;
  if (!value.includes("@")) {
    if (!database) throw new Error("Username sign-in requires Realtime Database.");
    const username = value.toLowerCase();
    let indexSnap;
    try {
      indexSnap = await get(ref(database, databasePath("Indexes", "usernames", username)));
    } catch (lookupError) {
      if (lookupError?.code === "PERMISSION_DENIED" || /permission_denied/i.test(lookupError?.message || "")) {
        throw new Error("Username sign-in is not enabled by the current private database rules. Please sign in with your email address.");
      }
      throw lookupError;
    }
    if (indexSnap.exists()) {
      const indexValue = indexSnap.val();
      if (typeof indexValue === "string") {
        const profileSnap = await get(ref(database, databasePath("Users", indexValue)));
        email = profileSnap.val()?.email || "";
      } else {
        email = indexValue?.email || "";
        if (!email && indexValue?.uid) {
          const profileSnap = await get(ref(database, databasePath("Users", indexValue.uid)));
          email = profileSnap.val()?.email || "";
        }
      }
    }
    // Compatibility for profiles created before the username index existed.
    if (!email) {
      try {
        const legacy = await get(query(
          ref(database, databasePath("Users")),
          orderByChild("username"),
          equalTo(username)
        ));
        if (legacy.exists()) email = Object.values(legacy.val())[0]?.email || "";
      } catch (lookupError) {
        if (lookupError?.code === "PERMISSION_DENIED" || /permission_denied/i.test(lookupError?.message || "")) {
          throw new Error("Username sign-in is not enabled by the current private database rules. Please sign in with your email address.");
        }
        throw lookupError;
      }
    }
    if (!email) throw new Error("No account was found for that username. Check the spelling or ask your administrator to verify the username index.");
  }
  try {
    return await signInWithEmailAndPassword(auth, email.toLowerCase(), password);
  } catch (error) {
    if (["auth/invalid-credential", "auth/user-not-found", "auth/wrong-password", "auth/invalid-email"].includes(error.code)) {
      throw new Error("Invalid username/email or password. Check your details or contact an administrator.");
    }
    if (error.code === "auth/too-many-requests") throw new Error("Too many failed attempts. Please wait and try again.");
    if (error.code === "auth/operation-not-allowed") throw new Error("Email/password sign-in is disabled in Firebase Authentication settings.");
    if (error.code === "auth/network-request-failed") throw new Error("Network error while contacting Firebase Authentication. Check your internet connection.");
    throw new Error(error.message || "Firebase sign-in failed.");
  }
}
export const loginWithEmail = loginWithIdentifier;
export async function logout() { requireAuth(); return signOut(auth); }
export async function requestPasswordReset(email) { requireAuth(); return sendPasswordResetEmail(auth, email.trim()); }
export async function changeCurrentPassword(password) {
  requireAuth();
  if (!auth.currentUser) throw new Error("No authenticated user.");
  return updatePassword(auth.currentUser, password);
}
