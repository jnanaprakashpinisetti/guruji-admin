import { useCallback, useEffect, useMemo, useState } from "react";
import { listRecords, createRecord, updateRecord, archiveRecord, restoreRecord } from "../services/data/collectionService";

/** Shared CRUD state for future modules. Does not impose page-specific UI. */
export function useCollection(collection, { searchFields = [] } = {}) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const refresh = useCallback(async () => {
    setLoading(true); setError("");
    try { setRecords(await listRecords(collection)); }
    catch (err) { setError(err.message || "Unable to load records."); }
    finally { setLoading(false); }
  }, [collection]);
  useEffect(() => { refresh(); }, [refresh]);
  const filteredRecords = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return records;
    return records.filter((record) => searchFields.some((field) => String(record[field] ?? "").toLowerCase().includes(term)));
  }, [records, search, searchFields]);
  const create = async (values) => { const created = await createRecord(collection, values); await refresh(); return created; };
  const update = async (id, values) => { const updated = await updateRecord(collection, id, values); await refresh(); return updated; };
  const archive = async (id) => { await archiveRecord(collection, id); await refresh(); };
  const restore = async (id) => { await restoreRecord(collection, id); await refresh(); };
  return { records: filteredRecords, allRecords: records, loading, error, search, setSearch, refresh, create, update, archive, restore };
}
