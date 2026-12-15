import { functions } from "./firebaseConfig";
import { httpsCallable } from "firebase/functions";
export async function callCloudFunction(name, payload = {}) {
  if (!functions) throw new Error("Firebase Functions is not configured.");
  const result = await httpsCallable(functions, name)(payload);
  return result.data;
}
