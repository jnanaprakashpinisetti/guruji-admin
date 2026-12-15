import {
    signInWithEmailAndPassword,
    signOut,
    sendPasswordResetEmail,
    updatePassword
} from "firebase/auth";
import { auth } from "./firebaseConfig";

function requireAuth() {
    if (!auth) throw new Error("Firebase Auth is not configured. Check your VITE_FIREBASE_* environment variables.");
}
export async function loginWithEmail(email, password) {
    requireAuth();
    return signInWithEmailAndPassword(auth, email.trim(), password);
}
export async function logout() {
    requireAuth();
    return signOut(auth);
}
export async function requestPasswordReset(email) {
    requireAuth();
    return sendPasswordResetEmail(auth, email.trim());
}
export async function changeCurrentPassword(password) {
    requireAuth();
    if (!auth.currentUser) throw new Error("No authenticated user.");
    return updatePassword(auth.currentUser, password);
}
