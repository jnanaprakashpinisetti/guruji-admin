import { get, onValue, ref, runTransaction, serverTimestamp, update, query, orderByChild, startAt } from "firebase/database";
import { database } from "../../firebase/firebaseConfig";
import { uploadFile } from "../../firebase/firebaseStorage";
import { compressImageFile } from "../../utils/imageCompression";

// This collection intentionally uses the exact path supplied in the BRD.
export const DEVOTEES_PATH = "Guruji-1982/Admin-Data/Devotees";
export const DONATION_INDEX_PATH = "Guruji-1982/Admin-Data/DonationIndex";
const SEQUENCE_PATH = `${DEVOTEES_PATH}/Sequences/lastId`;
const LEGACY_SEQUENCE_PATH = "Guruji-1982/Admin-Data/Sequences/Devotees/lastId";

function db() {
  if (!database) throw new Error("Firebase Realtime Database is not configured. Check your VITE_FIREBASE_* environment variables.");
  return database;
}
const digits = (value) => String(value || "").replace(/\D/g, "");
function normalizeDevotee(id, value = {}) {
  return {
    ...value,
    id,
    devoteeId: value.devoteeId || id,
    cell: value.cell || value.mobileNumber || "",
    whatsapp: value.whatsapp || value.whatsappNumber || value.cell || value.mobileNumber || "",
    state: value.state || value.address?.state || "",
    district: value.district || value.address?.district || "",
    mandal: value.mandal || value.address?.mandal || "",
    city: value.city || value.address?.city || "",
    photoUrl: value.photoUrl || value.photo?.url || "",
    donations: value.donations || {},
    darshanas: value.darshanas || value.Visits || value.visits || {},
  };
}

export const normalizeMobile = digits;
export const devoteeName = (person) => [person?.title, person?.firstName, person?.lastName].filter(Boolean).join(" ").trim();
export const getVisits = (person) => {
  const entries = Object.values(person?.darshanas || {});
  return entries.reduce((sum, entry) => sum + Number(entry.persons || 1), 0);
};
export const getVisitCount = (person) => Object.keys(person?.darshanas || {}).length;

export function subscribeToDevotees(onData, onError) {
  return onValue(ref(db(), DEVOTEES_PATH), (snapshot) => {
    const raw = snapshot.exists() ? snapshot.val() : {};
    const rows = Object.entries(raw || {}).filter(([id]) => id !== "Sequences").map(([id, value]) => normalizeDevotee(id, value));
    rows.sort((a, b) => Number(b.createdAtMs || 0) - Number(a.createdAtMs || 0));
    onData(rows);
  }, onError);
}
export function subscribeToDonationRecords({ fromMs = null } = {}, onData, onError) {
  const indexRef = ref(db(), DONATION_INDEX_PATH);
  const indexQuery = fromMs == null ? indexRef : query(indexRef, orderByChild("createdAtMs"), startAt(fromMs));
  return onValue(indexQuery, async (snapshot) => {
    try {
      const index = snapshot.exists() ? Object.values(snapshot.val() || {}) : [];
      const ids = [...new Set(index.map((item) => item.devoteeId).filter(Boolean))];
      const profiles = await Promise.all(ids.map(async (id) => {
        const personSnap = await get(ref(db(), `${DEVOTEES_PATH}/${id}`));
        return [id, personSnap.exists() ? normalizeDevotee(id, personSnap.val()) : null];
      }));
      const byId = Object.fromEntries(profiles);
      const records = index.map((item) => {
        const devotee = byId[item.devoteeId];
        const donation = devotee?.donations?.[item.donationId];
        if (!devotee || !donation) return null;
        return { rowId: `${item.devoteeId}-${item.donationId}`, devotee, devoteeId: item.devoteeId, photoUrl: devotee.photoUrl || "", donation: { ...donation, id: item.donationId }, createdAtMs: Number(item.createdAtMs || donation.createdAtMs || 0) };
      }).filter(Boolean).sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(records);
    } catch (error) { onError?.(error); }
  }, onError);
}

export async function readDevotee(id) {
  const snapshot = await get(ref(db(), `${DEVOTEES_PATH}/${id}`));
  return snapshot.exists() ? normalizeDevotee(id, snapshot.val()) : null;
}
export async function findDevoteeByMobile(mobile) {
  const snapshot = await get(ref(db(), DEVOTEES_PATH));
  if (!snapshot.exists()) return null;
  const match = Object.entries(snapshot.val() || {}).find(([, item]) => digits(item?.cell || item?.mobileNumber) === digits(mobile));
  return match ? normalizeDevotee(match[0], match[1]) : null;
}
async function nextDevoteeId() {
  // Sequence is intentionally stored under Devotees/Sequences as requested.
  // Seed from existing IDs/legacy counter to avoid collisions during migration.
  const [legacySnap, devoteesSnap] = await Promise.all([
    get(ref(db(), LEGACY_SEQUENCE_PATH)),
    get(ref(db(), DEVOTEES_PATH)),
  ]);
  const existingMax = devoteesSnap.exists()
    ? Object.keys(devoteesSnap.val() || {}).filter((key) => /^DOV-\d+$/.test(key))
      .reduce((max, key) => Math.max(max, Number(key.slice(4)) || 0), 0)
    : 0;
  const seed = Math.max(Number(legacySnap.val()) || 0, existingMax);
  const result = await runTransaction(ref(db(), SEQUENCE_PATH), (current) => Math.max(Number(current) || 0, seed) + 1);
  if (!result.committed) throw new Error("Unable to generate a unique devotee ID. Please try again.");
  return `DOV-${String(result.snapshot.val()).padStart(3, "0")}`;
}
export async function saveDevotee(values, currentUser, existingId = null) {
  if (!currentUser?.uid) throw new Error("Your session could not be verified. Please sign in again.");
  const mobile = digits(values.cell);
  if (!/^[6-9]\d{9}$/.test(mobile)) throw new Error("Enter a valid 10-digit Indian mobile number.");
  const whatsapp = digits(values.whatsapp || mobile);
  if (!/^[6-9]\d{9}$/.test(whatsapp)) throw new Error("Enter a valid 10-digit WhatsApp number.");
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) throw new Error("Enter a valid email address.");
  const duplicate = await findDevoteeByMobile(mobile);
  if (duplicate && duplicate.id !== existingId) throw new Error(`This mobile number is already registered as ${duplicate.devoteeId}.`);
  const id = existingId || await nextDevoteeId();
  let photo = values.photoUrl || ""; let photoPath = values.photoPath || "";
  if (values.photoFile) {
    try {
      const compressed = await compressImageFile(values.photoFile);
      const uploaded = await uploadFile(`Admin-Data/Devotees/${id}/profile.jpg`, compressed, { contentType: "image/jpeg" });
      photo = uploaded.downloadURL; photoPath = uploaded.fullPath;
    } catch (uploadError) {
      // TODO: Make profile photo upload mandatory after Firebase Storage access/billing is enabled.
      photo = values.photoUrl || ""; photoPath = values.photoPath || "";
    }
  }
  const now = Date.now();
  const record = {
    devoteeId: id, title: values.title || "", firstName: values.firstName.trim(), lastName: (values.lastName || "").trim(),
    cell: mobile, whatsapp, email: (values.email || "").trim().toLowerCase(), dob: values.dob || "",
    noOfPersons: Number(values.noOfPersons || 1), gender: values.gender || "", state: values.state || "", district: values.district || "",
    mandal: (values.mandal || "").trim(), city: (values.city || "").trim(), photoUrl: photo, photoPath,
    createdAtMs: existingId ? (values.createdAtMs || now) : now,
    createdAt: existingId ? (values.createdAt || serverTimestamp()) : serverTimestamp(),
    createdBy: existingId ? (values.createdBy || { uid: currentUser.uid, name: currentUser.displayName || currentUser.email || "User", role: currentUser.role || "" }) : { uid: currentUser.uid, name: currentUser.displayName || currentUser.email || "User", role: currentUser.role || "" },
    updatedAtMs: now, updatedBy: { uid: currentUser.uid, name: currentUser.displayName || currentUser.email || "User", role: currentUser.role || "" },
    donations: values.donations || {}, Visits: values.darshanas || values.Visits || {}, stays: values.stays || {}, wishes: values.wishes || {}, comments: values.comments || {},
    flags: values.flags || {}, schemaVersion: 2,
  };
  await update(ref(db()), { [`${DEVOTEES_PATH}/${id}`]: record });
  return normalizeDevotee(id, record);
}
export async function addDonation(devotee, values, currentUser) {
  if (!currentUser?.uid) throw new Error("Your session could not be verified. Please sign in again.");
  const amount = Number(values.amount);
  if (!Number.isInteger(amount) || amount < 10 || amount > 99999999) throw new Error("Donation amount must be between ₹10 and ₹9,99,99,999.");
  if (!values.paymentType || !values.donationFor) throw new Error("Select payment type and donation purpose.");
  if (values.eightyG && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test((values.pan || "").toUpperCase())) throw new Error("Enter a valid PAN number.");
  const key = `DON-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  let receipt = null;
  if (values.receiptFile) {
    try {
      const compressed = await compressImageFile(values.receiptFile);
      const receiptNumber = String(Object.keys(devotee.donations || {}).length + 1).padStart(2, "0");
      receipt = await uploadFile(`Admin-Data/Devotees/${devotee.id}/${devotee.id}_Don_${receiptNumber}.jpg`, compressed, { contentType: "image/jpeg" });
    } catch (uploadError) {
      // TODO: Make donation receipt upload mandatory after Firebase Storage access/billing is enabled.
      receipt = null;
    }
  }
  const now = Date.now();
  const donationType = values.donationType || "One Time";
  const reminderDate = values.reminderDate ? new Date(`${values.reminderDate}T00:00:00`) : new Date(now);
  if (!values.reminderDate && donationType === "Monthly") reminderDate.setMonth(reminderDate.getMonth() + 1);
  if (!values.reminderDate && donationType === "Yearly") reminderDate.setFullYear(reminderDate.getFullYear() + 1);
  const donation = { id: key, donationType, amount, paymentType: values.paymentType, donationFor: values.donationFor, comments: values.comments || "", receipt: receipt?.downloadURL || "", receiptPath: receipt?.fullPath || "", eightyG: Boolean(values.eightyG), reminderAtMs: donationType === "One Time" ? null : reminderDate.getTime(), reminderDate: donationType === "One Time" ? "" : `${reminderDate.getFullYear()}-${String(reminderDate.getMonth()+1).padStart(2,"0")}-${String(reminderDate.getDate()).padStart(2,"0")}`, createdAtMs: now, createdAt: serverTimestamp(), createdBy: { uid: currentUser.uid, name: currentUser.displayName || currentUser.email || "User", role: currentUser.role || "" } };
  const updates = { [`${DEVOTEES_PATH}/${devotee.id}/donations/${key}`]: donation, [`${DEVOTEES_PATH}/${devotee.id}/updatedAtMs`]: now, [`${DONATION_INDEX_PATH}/${key}`]: { devoteeId: devotee.id, donationId: key, createdAtMs: now } };
  if (values.eightyG) updates[`Guruji-1982/Admin-Data/DevoteesPrivate/${devotee.id}/${key}/pan`] = values.pan.toUpperCase();
  await update(ref(db()), updates);
  return donation;
}
export async function addDarshana(devotee, values, currentUser) {
  if (!values.darshanaType || !Number.isInteger(Number(values.persons)) || Number(values.persons) < 1 || Number(values.persons) > 20) throw new Error("Select Darshana type and enter 1–20 persons.");
  if (values.staying) { const from = new Date(`${values.from}T00:00:00`); const to = new Date(`${values.to}T00:00:00`); const today = new Date(); const todayKey = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`; if (values.from !== todayKey || !values.to || Number.isNaN(to.getTime()) || to < from || (to - from) / 86400000 > 7) throw new Error("Staying must start today and end within 7 days."); }
  const now = Date.now(); const key = `DAR-${now}`;
  const entry = { id: key, darshanaType: values.darshanaType, persons: Number(values.persons), members: values.members || [], staying: Boolean(values.staying), from: values.from || "", to: values.to || "", comments: values.comments || "", createdAtMs: now, createdBy: { uid: currentUser?.uid || "", name: currentUser?.displayName || currentUser?.email || "User", role: currentUser?.role || "" } };
  const updates = { [`${DEVOTEES_PATH}/${devotee.id}/Visits/${key}`]: entry, [`${DEVOTEES_PATH}/${devotee.id}/updatedAtMs`]: now };
  if (entry.staying) updates[`${DEVOTEES_PATH}/${devotee.id}/stays/STY-${now}`] = { id: `STY-${now}`, from: entry.from, to: entry.to, persons: entry.persons, comments: entry.comments, createdAtMs: now, createdBy: entry.createdBy };
  await update(ref(db()), updates);
  return entry;
}
export async function addDevoteeComment(devotee, message, currentUser) {
  const key = `COM-${Date.now()}`;
  const entry = { id: key, message: message.trim(), createdAtMs: Date.now(), createdBy: { uid: currentUser?.uid || "", name: currentUser?.displayName || currentUser?.email || "User", role: currentUser?.role || "" } };
  await update(ref(db()), { [`${DEVOTEES_PATH}/${devotee.id}/comments/${key}`]: entry });
  return entry;
}
export async function addStay(devotee, values, currentUser) {
  if (!values.from || !values.to || values.to < values.from) throw new Error("Select a valid staying date range.");
  const now = Date.now();
  const day = `${String(new Date(now).getDate()).padStart(2,"0")}-${String(new Date(now).getMonth()+1).padStart(2,"0")}-${String(new Date(now).getFullYear()).slice(-2)}`;
  const existing = Object.keys(devotee.stays || {}).filter((key) => key.startsWith(`STY-${day}`)).length;
  const key = `STY-${day}-${String(existing + 1).padStart(2,"0")}`;
  const entry = { id: key, from: values.from, to: values.to, persons: Number(values.persons || 1), members: values.members || [], comments: values.comments || "", createdAtMs: now, createdBy: { uid: currentUser?.uid || "", name: currentUser?.displayName || currentUser?.email || "User", role: currentUser?.role || "" } };
  await update(ref(db()), { [`${DEVOTEES_PATH}/${devotee.id}/stays/${key}`]: entry }); return entry;
}
export async function updateDevoteeFlag(devotee, flag, value) {
  await update(ref(db(), `${DEVOTEES_PATH}/${devotee.id}/flags`), { [flag]: Boolean(value) });
}
export async function addDevoteeWish(devotee, message, currentUser) {
  const key = `WISH-${Date.now()}`;
  const entry = { id: key, message: message.trim(), createdAtMs: Date.now(), createdBy: { uid: currentUser?.uid || "", name: currentUser?.displayName || currentUser?.email || "User" } };
  await update(ref(db()), { [`${DEVOTEES_PATH}/${devotee.id}/wishes/${key}`]: entry });
  return entry;
}
