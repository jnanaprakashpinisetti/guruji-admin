import { storage } from "./firebaseConfig";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
function storageRef(path) { if (!storage) throw new Error("Firebase Storage is not configured."); return ref(storage, path); }
export async function uploadFile(path, file, metadata) {
  if (!(file instanceof File)) throw new TypeError("uploadFile expects a File.");
  const result = await uploadBytes(storageRef(path), file, metadata);
  return { fullPath: result.ref.fullPath, downloadURL: await getDownloadURL(result.ref) };
}
export async function getFileURL(path) { return getDownloadURL(storageRef(path)); }
export async function deleteFile(path) { return deleteObject(storageRef(path)); }
