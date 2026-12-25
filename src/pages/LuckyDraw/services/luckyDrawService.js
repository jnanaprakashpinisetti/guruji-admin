import { get, ref, runTransaction } from "firebase/database";
import { database } from "../../../firebase/firebaseConfig";

const ROOT_PATH = "Guruji-1982/Admin-Data/LuckyDraw";
const USED_PATH = `${ROOT_PATH}/UsedNumbers`;
const FIVE_DAYS = 5 * 24 * 60 * 60 * 1000;

function requireDatabase() {
  if (!database) throw new Error("Firebase Realtime Database is not configured.");
  return database;
}

function dateKey(date = new Date()) {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function shuffle(values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export async function loadLuckyDrawData() {
  const db = requireDatabase();
  const [drawSnap, usedSnap] = await Promise.all([
    get(ref(db, ROOT_PATH)),
    get(ref(db, USED_PATH)),
  ]);
  const root = drawSnap.exists() ? drawSnap.val() : {};
  const usedNumbers = usedSnap.exists() ? usedSnap.val() : {};
  const cutoff = Date.now() - FIVE_DAYS;
  const recent = Object.entries(root)
    .filter(([key, row]) => key !== "UsedNumbers" && row?.dateKey && Number(row.createdAt || 0) >= cutoff)
    .map(([key, row]) => ({ key, ...row }))
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
  return { draws: recent, usedNumbers };
}

export async function pruneExpiredLuckyDraws() {
  const db = requireDatabase();
  const drawRef = ref(db, ROOT_PATH);
  const cutoff = Date.now() - FIVE_DAYS;
  await runTransaction(drawRef, (current) => {
    if (!current) return current;
    const next = { ...current };
    Object.entries(next).forEach(([key, row]) => {
      if (key !== "UsedNumbers" && row?.dateKey && Number(row?.createdAt || 0) < cutoff) delete next[key];
    });
    const newest = Object.entries(next)
      .filter(([key, row]) => key !== "UsedNumbers" && row?.dateKey)
      .sort((a, b) => Number(b[1]?.createdAt || 0) - Number(a[1]?.createdAt || 0));
    newest.slice(5).forEach(([key]) => delete next[key]);
    return next;
  });
}

export async function generateLuckyBatch({
  from, to, batches, tokensPerBatch, actor, mode = "batch",
}) {
  const db = requireDatabase();
  const now = Date.now();
  const day = dateKey(new Date(now));
  const drawRef = ref(db, ROOT_PATH);
  let result = null;
  const transaction = await runTransaction(drawRef, (current) => {
    result = null;
    const root = current || {};
    const draws = Object.fromEntries(Object.entries(root)
      .filter(([key, row]) => key !== "UsedNumbers" && row?.dateKey));
    const usedNumbers = { ...(root.UsedNumbers || {}) };
    const available = [];
    for (let number = Number(from); number <= Number(to); number += 1) {
      if (!usedNumbers[String(number)]) available.push(number);
    }
    const existingEntry = Object.entries(draws)
      .find(([, row]) => row?.dateKey === day && row?.from === Number(from) && row?.to === Number(to)
        && row?.batchesPlanned === Number(batches) && row?.tokensPerBatch === Number(tokensPerBatch));
    let drawId = existingEntry?.[0];
    let draw = existingEntry?.[1];
    if (!drawId) {
      const sequence = Object.keys(draws).filter((key) => key.startsWith(`${day}-`)).length + 1;
      drawId = `${day}-${String(sequence).padStart(2, "0")}`;
      draw = {
        dateKey: day, from: Number(from), to: Number(to),
        batchesPlanned: Number(batches), tokensPerBatch: Number(tokensPerBatch),
        batches: {}, createdAt: now, createdBy: actor.uid || "",
        createdByName: actor.name || "Unknown user", createdByRole: actor.role || "",
      };
    } else if (draw.from !== Number(from) || draw.to !== Number(to)
      || draw.batchesPlanned !== Number(batches) || draw.tokensPerBatch !== Number(tokensPerBatch)) {
      return;
    }
    const completed = Object.keys(draw.batches || {}).length;
    const remainingBatches = Math.max(0, Number(batches) - completed);
    if (remainingBatches <= 0) return;
    const count = mode === "all" ? remainingBatches * Number(tokensPerBatch) : Number(tokensPerBatch);
    if (available.length < count) return;
    const selected = shuffle(available).slice(0, count);
    const nextBatches = { ...(draw.batches || {}) };
    const createdBatchNumbers = [];
    const batchCount = mode === "all" ? remainingBatches : 1;
    for (let index = 0; index < batchCount; index += 1) {
      const batchNo = completed + index + 1;
      const batchNumbers = selected.slice(index * Number(tokensPerBatch), (index + 1) * Number(tokensPerBatch));
      nextBatches[`Batch-${batchNo}`] = {
        numbers: batchNumbers.reduce((acc, number) => ({ ...acc, [String(number)]: { number, disabled: false } }), {}),
        createdAt: now,
      };
      batchNumbers.forEach((number) => { usedNumbers[String(number)] = { drawId, batch: batchNo, createdAt: now }; });
      createdBatchNumbers.push({ batch: batchNo, numbers: batchNumbers });
    }
    draws[drawId] = {
      ...draw,
      batches: nextBatches,
      updatedAt: now,
      generatedBy: actor.uid || "",
      generatedByName: actor.name || "Unknown user",
      generatedByRole: actor.role || "",
    };
    result = {
      drawId, createdBatchNumbers,
      completedBatches: completed + batchCount,
      remainingBatches: Number(batches) - completed - batchCount,
      totalTokens: count,
    };
    return { ...root, ...draws, [drawId]: draws[drawId], UsedNumbers: usedNumbers };
  }, { applyLocally: false });

  if (!transaction.committed || !result) {
    throw new Error("Unable to generate tokens. The range may be exhausted or this draw configuration may already be complete. Refresh and try again.");
  }
  return result;
}

export async function markLuckyNumberUsed(drawId, batchKey, number, disabled = true) {
  const db = requireDatabase();
  const drawRef = ref(db, `${ROOT_PATH}/${drawId}/batches/${batchKey}/numbers/${number}`);
  const transaction = await runTransaction(drawRef, (current) => {
    if (!current) return current;
    return {
      ...current,
      disabled: Boolean(disabled),
      disabledAt: disabled ? (current.disabledAt || Date.now()) : null,
      reactivatedAt: disabled ? null : Date.now(),
    };
  }, { applyLocally: false });
  return transaction.snapshot.exists() ? transaction.snapshot.val() : null;
}

export async function closeLuckyDrawForDay(drawIds, actor) {
  const db = requireDatabase();
  const closedAt = Date.now();
  const rootRef = ref(db, ROOT_PATH);
  const transaction = await runTransaction(rootRef, (current) => {
    if (!current) return current;
    const next = { ...current };
    drawIds.forEach((drawId) => {
      if (next[drawId]) next[drawId] = { ...next[drawId], closed: true, closedAt, closedBy: actor?.uid || "", closedByName: actor?.name || "Unknown user", closedByRole: actor?.role || "" };
    });
    return next;
  }, { applyLocally: false });
  if (!transaction.committed) throw new Error("Unable to close Darshana for today. Please refresh and try again.");
  return closedAt;
}

export function getTodayKey() {
  return dateKey();
}
