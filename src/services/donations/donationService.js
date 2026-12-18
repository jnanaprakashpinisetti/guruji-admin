import { get, onValue, ref, runTransaction, serverTimestamp, update } from "firebase/database";
import { database } from "../../firebase/firebaseConfig";
import { databasePath } from "../../config/databasePaths";
import { ROLE_LABELS } from "../../authorization/roles";

const DONATIONS_PATH = databasePath("Donations");
const DONATION_SEQUENCE_PATH = databasePath("Sequences", "Donations", "lastId");

function requireDatabase() {
  if (!database) throw new Error("Firebase Realtime Database is not configured. Check your VITE_FIREBASE_* environment variables.");
  return database;
}

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatLocalTime(date) {
  return new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }).format(date);
}

async function allocateDonorId() {
  const db = requireDatabase();
  const sequenceRef = ref(db, DONATION_SEQUENCE_PATH);
  const result = await runTransaction(sequenceRef, (current) => (Number(current) || 0) + 1);
  if (!result.committed) throw new Error("A donor ID could not be allocated. Please try again.");
  return `DON-${String(result.snapshot.val()).padStart(3, "0")}`;
}

export function subscribeToDonations(onData, onError) {
  const db = requireDatabase();
  return onValue(ref(db, DONATIONS_PATH), (snapshot) => {
    const raw = snapshot.exists() ? snapshot.val() : {};
    const records = Object.entries(raw || {}).map(([key, value]) => ({ ...value, donorId: value?.donorId || key, id: key }));
    records.sort((a, b) => Number(b.createdAtMs || b.createdAt || 0) - Number(a.createdAtMs || a.createdAt || 0));
    onData(records);
  }, onError);
}

export async function createDonation(values, currentUser) {
  const db = requireDatabase();
  if (!currentUser?.uid) throw new Error("Your session could not be verified. Please sign in again.");

  // Transactional counter prevents duplicate IDs when multiple administrators save concurrently.
  // If the subsequent write fails, a sequence gap is acceptable; IDs are never reused.
  const donorId = await allocateDonorId();
  const now = new Date();
  const whatsapp = values.sameAsMobile ? values.mobileNumber : values.whatsappNumber.trim();

  const record = {
    donorId,
    donationType: values.donationType,
    title: values.title || "",
    firstName: values.firstName.trim().replace(/\s+/g, " "),
    lastName: values.lastName.trim().replace(/\s+/g, " "),
    mobileNumber: values.mobileNumber.trim(),
    whatsappNumber: whatsapp,
    sameAsMobile: Boolean(values.sameAsMobile),
    alternativeNumber: values.alternativeNumber.trim(),
    email: values.email.trim().toLowerCase(),
    dob: values.dob,
    address: {
      state: values.state,
      district: values.district,
      mandal: values.mandal.trim(),
      city: values.city.trim(),
    },
    donation: {
      amount: Number(values.amount),
      paymentThrough: values.paymentThrough,
      ...(values.donationType === "Monthly" ? { monthlyReminderDay: Number(values.monthlyReminderDay) } : {}),
      ...(values.donationType === "Yearly" ? { nextDonationDate: values.nextDonationDate, donationYear: Number(values.nextDonationDate.slice(0, 4)) } : {}),
    },
    // Storage is intentionally deferred per the supplied specification. The UI uses the bundled default image.
    photo: { url: "", storagePath: "", isDefault: true },
    eightyG: {
      requested: Boolean(values.eightyGRequested),
      panStored: Boolean(values.eightyGRequested),
    },
    createdBy: {
      userId: currentUser.profile?.userId || currentUser.profile?.id || currentUser.staffId || currentUser.uid,
      userName: currentUser.displayName || currentUser.username || currentUser.email || "Authenticated User",
      role: ROLE_LABELS[currentUser.role] || currentUser.role || "",
      authUid: currentUser.uid,
    },
    createdAt: serverTimestamp(),
    createdAtMs: now.getTime(),
    createdDate: formatLocalDate(now),
    createdTime: formatLocalTime(now),
    schemaVersion: 1,
  };

  const updates = { [`${DONATIONS_PATH}/${donorId}`]: record };
  if (values.eightyGRequested) {
    updates[`${databasePath("DonationsPrivate", donorId)}/panNumber`] = values.panNumber.trim().toUpperCase();
  }
  // One multi-location update keeps the public donor record and restricted PAN record in sync.
  await update(ref(db), updates);
  return { ...record, donorId, id: donorId, createdAtMs: now.getTime() };
}

export async function readDonorPan(donorId) {
  const db = requireDatabase();
  const snapshot = await get(ref(db, databasePath("DonationsPrivate", donorId, "panNumber")));
  return snapshot.exists() ? snapshot.val() : "";
}
