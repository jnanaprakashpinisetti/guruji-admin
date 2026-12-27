import { get, onValue, push, ref, runTransaction, serverTimestamp, update } from "firebase/database";
import { database } from "../../firebase/firebaseConfig";
import { uploadFile } from "../../firebase/firebaseStorage";
import { compressImageFile } from "../../utils/imageCompression";

// This collection intentionally uses the exact path supplied in the BRD.
export const DEVOTEES_PATH = "Guruji-1982/Admin-Data/Devotees";
const SEQUENCE_PATH = "Guruji-1982/Admin-Data/Sequences/Devotees/lastId";
const LEGACY_SEQUENCE_PATH = `${DEVOTEES_PATH}/Sequences/lastId`;

function db() {
  if (!database) throw new Error("Firebase Realtime Database is not configured. Check your VITE_FIREBASE_* environment variables.");
  return database;
}
const digits = (value) => String(value || "").replace(/\D/g, "");
const nextChildKey = async (devotee, type, collection) => {
  const existingMax = Object.keys(devotee?.[collection] || {}).reduce((max, key) => {
    const match = key.match(new RegExp(`^${devotee.id}-${type}-(\\d+)$`));
    return match ? Math.max(max, Number(match[1]) || 0) : max;
  }, 0);
  const sequenceRef = ref(db(), `${DEVOTEES_PATH}/${devotee.id}/Sequences/${type}`);
  const result = await runTransaction(sequenceRef, (current) => Math.max(Number(current) || 0, existingMax) + 1);
  if (!result.committed) throw new Error(`Unable to generate the next ${type} ID. Please try again.`);
  return `${devotee.id}-${type}-${String(result.snapshot.val()).padStart(2, "0")}`;
};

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
    darshanas: value.Visits || value.darshanas || value.visits || {},
    volunteer: value.volunteer || null,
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
    const rows = Object.entries(raw || {}).filter(([id]) => id !== "Sequences" && id !== "DonationIndex").map(([id, value]) => normalizeDevotee(id, value));
    rows.sort((a, b) => Number(b.createdAtMs || 0) - Number(a.createdAtMs || 0));
    onData(rows);
  }, onError);
}
export function subscribeToDonationRecords(_options = {}, onData, onError) {
  return onValue(ref(db(), DEVOTEES_PATH), (snapshot) => {
    try {
      const raw = snapshot.exists() ? snapshot.val() : {};
      const records = [];
      Object.entries(raw).forEach(([id, value]) => {
        if (id === "Sequences" || id === "DonationIndex") return;
        const devotee = normalizeDevotee(id, value);
        Object.entries(devotee.donations || {}).forEach(([donationId, donation]) => {
          records.push({
            rowId: `${id}-${donationId}`,
            devotee,
            devoteeId: id,
            photoUrl: devotee.photoUrl || "",
            donation: { ...donation, id: donationId },
            createdAtMs: Number(donation.createdAtMs || 0),
          });
        });
      });
      records.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(records);
    } catch (error) {
      onError?.(error);
    }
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
  const existingSnapshot = existingId ? await get(ref(db(), `${DEVOTEES_PATH}/${id}`)) : null;
  const existingRecord = existingSnapshot?.exists() ? existingSnapshot.val() : {};
  let photo = values.photoUrl || existingRecord.photoUrl || ""; let photoPath = values.photoPath || existingRecord.photoPath || "";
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
    ...existingRecord,
    devoteeId: id, title: values.title || "", firstName: values.firstName.trim(), lastName: (values.lastName || "").trim(),
    cell: mobile, whatsapp, email: (values.email || "").trim().toLowerCase(), dob: values.dob || "",
    noOfPersons: Number(values.noOfPersons || 1), gender: values.gender || "", state: values.state || "", district: values.district || "",
    mandal: (values.mandal || "").trim(), city: (values.city || "").trim(), photoUrl: photo, photoPath,
    createdAtMs: existingId ? (values.createdAtMs || now) : now,
    createdAt: existingId ? (values.createdAt || serverTimestamp()) : serverTimestamp(),
    createdBy: existingId ? (values.createdBy || { uid: currentUser.uid, name: currentUser.displayName || currentUser.email || "User", role: currentUser.role || "" }) : { uid: currentUser.uid, name: currentUser.displayName || currentUser.email || "User", role: currentUser.role || "" },
    updatedAtMs: now, updatedBy: { uid: currentUser.uid, name: currentUser.displayName || currentUser.email || "User", role: currentUser.role || "" },
    darshana: values.darshana || "",
    donations: values.donations || {},
    Visits: values.darshanas || values.Visits || {},
    stays: values.stays || {},
    wishes: values.wishes || {},
    comments: values.comments || {},
    volunteer: values.volunteer || existingRecord.volunteer || null,
    dakshina: values.dakshina || existingRecord.dakshina || {},
    DonationIndex: values.DonationIndex || existingRecord.DonationIndex || {},
    DevoteesPrivate: values.DevoteesPrivate || existingRecord.DevoteesPrivate || {},
    Sequences: values.Sequences || existingRecord.Sequences || {},
    flags: values.flags || {}, schemaVersion: 2,
  };
  if (existingId) {
    // Update profile fields only. Child collections can be written concurrently,
    // so do not replace donations/Visits/stays/wishes/dakshina/sequence nodes.
    const profilePatch = { ...record };
    [
      "donations", "Visits", "darshanas", "stays", "wishes", "comments",
      "flags", "volunteer", "dakshina", "DonationIndex", "DevoteesPrivate", "Sequences", "profileHistory",
    ].forEach((field) => delete profilePatch[field]);
    const trackedFields = ["title", "firstName", "lastName", "cell", "whatsapp", "email", "dob", "noOfPersons", "gender", "state", "district", "mandal", "city", "photoUrl"];
    const changedFields = {};
    trackedFields.forEach((field) => {
      const before = existingRecord[field] ?? "";
      const after = record[field] ?? "";
      if (String(before) !== String(after)) changedFields[field] = { from: before, to: after };
    });
    const updates = {};
    Object.entries(profilePatch).forEach(([field, value]) => {
      updates[`${DEVOTEES_PATH}/${id}/${field}`] = value;
    });
    if (Object.keys(changedFields).length) {
      const historyRef = push(ref(db(), `${DEVOTEES_PATH}/${id}/profileHistory`));
      updates[`${DEVOTEES_PATH}/${id}/profileHistory/${historyRef.key}`] = {
        id: historyRef.key,
        action: "Profile Updated",
        changedFields,
        createdAtMs: now,
        createdBy: { uid: currentUser.uid, name: currentUser.displayName || currentUser.email || "User", role: currentUser.role || "" },
      };
    }
    await update(ref(db()), updates);
    const latest = await readDevotee(id);
    return latest || normalizeDevotee(id, record);
  }
  await update(ref(db()), { [`${DEVOTEES_PATH}/${id}`]: record });
  return normalizeDevotee(id, record);
}
export async function addDonation(devotee, values, currentUser) {
  if (!currentUser?.uid) throw new Error("Your session could not be verified. Please sign in again.");
  const amount = Number(values.amount);
  if (!Number.isInteger(amount) || amount < 10 || amount > 99999999) throw new Error("Donation amount must be between ₹10 and ₹9,99,99,999.");
  if (!values.paymentType || !values.donationFor) throw new Error("Select payment type and donation purpose.");
  if (values.eightyG && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test((values.pan || "").toUpperCase())) throw new Error("Enter a valid PAN number.");
  const key = await nextChildKey(devotee, "Donation", "donations");
  let receipt = null;
  if (values.receiptFile) {
    try {
      const compressed = await compressImageFile(values.receiptFile);
      const receiptNumber = key.split("-").at(-1);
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
  const updates = {
    [`${DEVOTEES_PATH}/${devotee.id}/donations/${key}`]: donation,
    [`${DEVOTEES_PATH}/${devotee.id}/updatedAtMs`]: now,
    [`${DEVOTEES_PATH}/${devotee.id}/DonationIndex/${key}`]: { devoteeId: devotee.id, donationId: key, createdAtMs: now },
  };
  if (values.eightyG) updates[`${DEVOTEES_PATH}/${devotee.id}/DevoteesPrivate/${key}/pan`] = values.pan.toUpperCase();
  await update(ref(db()), updates);
  return donation;
}
export async function updateDonation80G(devotee, donation, pan, currentUser) {
  if (!currentUser?.uid) throw new Error("Your session could not be verified. Please sign in again.");
  const normalizedPan = String(pan || "").toUpperCase();
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(normalizedPan)) throw new Error("Enter a valid PAN number.");
  if (!devotee?.id || !donation?.id) throw new Error("Donation details are missing.");
  const updates = {
    [`${DEVOTEES_PATH}/${devotee.id}/donations/${donation.id}/eightyG`]: true,
    [`${DEVOTEES_PATH}/${devotee.id}/updatedAtMs`]: Date.now(),
    [`${DEVOTEES_PATH}/${devotee.id}/DevoteesPrivate/${donation.id}/pan`]: normalizedPan,
  };
  await update(ref(db()), updates);
  return { ...donation, eightyG: true };
}
export async function addDarshana(devotee, values, currentUser) {
  if (!values.darshanaType || !Number.isInteger(Number(values.persons)) || Number(values.persons) < 1 || Number(values.persons) > 20) throw new Error("Select Darshana type and enter 1–20 persons.");
  if (values.staying) { const from = new Date(`${values.from}T00:00:00`); const to = new Date(`${values.to}T00:00:00`); const today = new Date(); const todayKey = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`; if (values.from !== todayKey || !values.to || Number.isNaN(to.getTime()) || to < from || (to - from) / 86400000 > 7) throw new Error("Staying must start today and end within 7 days."); }
  const now = Date.now(); const key = await nextChildKey(devotee, "Darshana", "darshanas");
  const entry = { id: key, darshanaType: values.darshanaType, persons: Number(values.persons), members: values.members || [], staying: Boolean(values.staying), from: values.from || "", to: values.to || "", comments: values.comments || "", createdAtMs: now, createdBy: { uid: currentUser?.uid || "", name: currentUser?.displayName || currentUser?.email || "User", role: currentUser?.role || "" } };
  const updates = { [`${DEVOTEES_PATH}/${devotee.id}/Visits/${key}`]: entry, [`${DEVOTEES_PATH}/${devotee.id}/updatedAtMs`]: now };
  if (entry.staying) {
    const stayKey = await nextChildKey(devotee, "Staying", "stays");
    updates[`${DEVOTEES_PATH}/${devotee.id}/stays/${stayKey}`] = { id: stayKey, from: entry.from, to: entry.to, persons: entry.persons, members: entry.members || [], comments: entry.comments, createdAtMs: now, createdBy: entry.createdBy };
  }
  await update(ref(db()), updates);
  return entry;
}
export async function addDevoteeComment(devotee, message, currentUser) {
  const key = await nextChildKey(devotee, "Comment", "comments");
  const entry = { id: key, message: message.trim(), createdAtMs: Date.now(), createdBy: { uid: currentUser?.uid || "", name: currentUser?.displayName || currentUser?.email || "User", role: currentUser?.role || "" } };
  await update(ref(db()), { [`${DEVOTEES_PATH}/${devotee.id}/comments/${key}`]: entry });
  return entry;
}
export async function addStay(devotee, values, currentUser) {
  if (!values.from || !values.to || values.to < values.from) throw new Error("Select a valid staying date range.");
  const now = Date.now();
  const key = await nextChildKey(devotee, "Staying", "stays");
  const entry = { id: key, from: values.from, to: values.to, persons: Number(values.persons || 1), members: values.members || [], comments: values.comments || "", createdAtMs: now, createdBy: { uid: currentUser?.uid || "", name: currentUser?.displayName || currentUser?.email || "User", role: currentUser?.role || "" } };
  await update(ref(db()), { [`${DEVOTEES_PATH}/${devotee.id}/stays/${key}`]: entry }); return entry;
}
export async function updateDevoteeFlag(devotee, flag, value, currentUser, comments = "") {
  const now = Date.now();
  const historyRef = push(ref(db(), `${DEVOTEES_PATH}/${devotee.id}/profileHistory`));
  const history = {
    id: historyRef.key,
    action: flag === "vip" ? (value ? "VIP Enabled" : "VIP Disabled") : `Flag ${flag} Updated`,
    changedFields: { [flag]: { from: Boolean(devotee.flags?.[flag]), to: Boolean(value) } },
    comments: String(comments || "").trim(),
    createdAtMs: now,
    createdBy: { uid: currentUser?.uid || "", name: currentUser?.displayName || currentUser?.email || "User", role: currentUser?.role || "" },
  };
  await update(ref(db()), {
    [`${DEVOTEES_PATH}/${devotee.id}/flags/${flag}`]: Boolean(value),
    [`${DEVOTEES_PATH}/${devotee.id}/profileHistory/${historyRef.key}`]: history,
  });
  return history;
}
export async function addDevoteeWish(devotee, message, currentUser) {
  const key = await nextChildKey(devotee, "Wish", "wishes");
  const entry = { id: key, message: message.trim(), createdAtMs: Date.now(), createdBy: { uid: currentUser?.uid || "", name: currentUser?.displayName || currentUser?.email || "User" } };
  await update(ref(db()), { [`${DEVOTEES_PATH}/${devotee.id}/wishes/${key}`]: entry });
  return entry;
}

export async function saveVolunteer(devotee, values, currentUser) {
  if (!values.profession || !values.availability) throw new Error("Select profession and availability.");
  const volunteer = {
    profession: values.profession,
    otherProfession: values.otherProfession || "",
    availability: values.availability,
    comments: values.comments || "",
    status: "active",
    updatedAtMs: Date.now(),
    updatedBy: { uid: currentUser?.uid || "", name: currentUser?.displayName || currentUser?.email || "User" },
  };
  await update(ref(db(), `${DEVOTEES_PATH}/${devotee.id}`), { volunteer, updatedAtMs: Date.now() });
  return volunteer;
}
export async function addDakshina(devotee, values, currentUser) {
  if (!values.date || !values.for || !values.type || !values.givenBy) throw new Error("Complete all required Dakshina fields.");
  if (values.type === "Money" && (!values.amount || !values.through)) throw new Error("Enter amount and payment method.");
  if (values.type === "Dress" && !values.dressType) throw new Error("Enter dress type.");
  if (values.type === "Gift" && !values.itemName) throw new Error("Enter item name.");
  const now = Date.now();
  const key = await nextChildKey(devotee, "Dakshina", "dakshina");
  let receipt = null;
  if (values.receiptFile) {
    try {
      const compressed = await compressImageFile(values.receiptFile);
      receipt = await uploadFile(`Admin-Data/Devotees/${devotee.id}/${key}.jpg`, compressed, { contentType: "image/jpeg" });
    } catch (error) {
      // TODO: Make volunteer Dakshina receipt upload mandatory after Firebase Storage access is enabled.
    }
  }
  const item = {
    id: key, date: values.date, for: values.for, type: values.type,
    amount: values.type === "Money" ? Number(values.amount || 0) : 0,
    through: values.through || "", dressType: values.dressType || "",
    itemName: values.itemName || "", givenBy: values.givenBy,
    receipt: receipt?.downloadURL || "", receiptPath: receipt?.fullPath || "",
    comments: values.comments || "", createdAtMs: now,
    createdBy: { uid: currentUser?.uid || "", name: currentUser?.displayName || currentUser?.email || "User" },
  };
  await update(ref(db(), `${DEVOTEES_PATH}/${devotee.id}/dakshina`), { [key]: item });
  return item;
}

export async function getAdminUserNames() {
  const snapshot = await get(ref(db(), "Guruji-1982/Admin-Data/Admin/Users"));
  if (!snapshot.exists()) return [];
  return Object.entries(snapshot.val() || {}).map(([uid, user]) => ({
    value: uid,
    label: user.displayName || user.name || user.email || uid,
  })).filter((item) => item.label);
}
