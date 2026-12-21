import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Button, PageContainer, PageHeader } from "../../components/componentRegistry";
import { useAuth } from "../../hooks/useAuth";
import LuckyDrawForm from "./components/LuckyDrawForm";
import LuckyNumberCard from "./components/LuckyNumberCard";
import LuckyDrawHistoryTable from "./components/LuckyDrawHistoryTable";
import LuckyDrawSuccessModal from "./components/LuckyDrawSuccessModal";
import { generateLuckyBatch, loadLuckyDrawData, markLuckyNumberUsed, pruneExpiredLuckyDraws } from "./services/luckyDrawService";
import "./LuckyDraw.scss";

function ordinal(day) {
  const suffix = day % 10 === 1 && day % 100 !== 11 ? "st" : day % 10 === 2 && day % 100 !== 12 ? "nd" : day % 10 === 3 && day % 100 !== 13 ? "rd" : "th";
  return `${day}${suffix}`;
}
function todayHeading() {
  const date = new Date();
  return `${date.toLocaleDateString("en-US", { weekday: "long" })}, ${ordinal(date.getDate())} ${date.toLocaleDateString("en-US", { month: "short", year: "numeric" })}`;
}

export default function LuckyDrawPage() {
  const { user } = useAuth();
  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [success, setSuccess] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      await pruneExpiredLuckyDraws();
      const data = await loadLuckyDrawData();
      setDraws(data.draws);
    } catch (e) {
      setError(e.message || "Unable to load Lucky Draw data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const today = (() => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  })();
  const todayDraws = useMemo(() => draws.filter((draw) => {
    const date = new Date(draw.createdAt || 0);
    const created = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    return created === today;
  }), [draws, today]);
  const latestToday = todayDraws[0];
  const allComplete = Boolean(latestToday && Object.keys(latestToday.batches || {}).length >= Number(latestToday.batchesPlanned || 0));

  const generate = async (values, mode) => {
    setSaving(true);
    setError("");
    try {
      const result = await generateLuckyBatch({
        ...values, mode,
        actor: { uid: user?.uid, name: user?.displayName || user?.email, role: user?.role },
      });
      setSuccess(result);
      await refresh();
    } catch (e) {
      setError(e.message || "Lucky numbers could not be generated.");
    } finally {
      setSaving(false);
    }
  };

  const closeSuccess = () => {
    setSuccess(null);
    setFormOpen(false);
    refresh();
  };

  const toggleNumber = async (drawId, batchKey, number) => {
    try {
      const updated = await markLuckyNumberUsed(drawId, batchKey, number);
      setDraws((current) => current.map((draw) => draw.key !== drawId ? draw : ({
        ...draw,
        batches: {
          ...draw.batches,
          [batchKey]: {
            ...draw.batches[batchKey],
            numbers: {
              ...draw.batches[batchKey].numbers,
              [String(number)]: updated,
            },
          },
        },
      })));
    } catch (e) {
      setError(e.message || "Unable to update token status.");
    }
  };

  return <PageContainer>
    
    <section className="lucky-draw-page">
      <div className="lucky-draw-top">
        <h2>Lucky Draw Tokens for <span className="text-warning"> {todayHeading()}</span></h2>
        <Button variant="action" disabled={allComplete || loading} onClick={() => setFormOpen(true)}>
          <i className="bi bi-person-plus me-2" /> Lucky Draw
        </Button>
        {allComplete && <span className="lucky-draw-complete"><i className="bi bi-check-circle-fill me-1" /> Today's batches completed</span>}
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      {loading ? <div className="lucky-draw-loading">Loading lucky draw information…</div> : draws.length ? draws.map((draw) => (
        <section className="lucky-draw-record" key={draw.key}>
          {Object.entries(draw.batches || {}).sort(([a], [b]) => Number(a.split("-")[1]) - Number(b.split("-")[1])).map(([batchKey, batch]) => (
            <div className="lucky-draw-batch" key={`${draw.key}-${batchKey}`}>
              <h3>{batchKey}</h3>
              <div className="lucky-draw-numbers">
                {Object.values(batch.numbers || {}).sort((a, b) => Number(a.number) - Number(b.number)).map((token) => (
                  <LuckyNumberCard key={token.number} number={token.number} disabled={token.disabled}
                    onClick={() => toggleNumber(draw.key, batchKey, token.number)} />
                ))}
              </div>
            </div>
          ))}
        </section>
      )) : <div className="lucky-draw-empty">No lucky tokens have been generated yet. Click Lucky Draw to begin.</div>}
      <LuckyDrawHistoryTable rows={draws} />
      <p className="lucky-draw-footnote"><i className="bi bi-info-circle me-1" /> Records older than 5 days are automatically removed. Previously generated numbers remain reserved and will never be generated again.</p>
    </section>
    <LuckyDrawForm open={formOpen} onClose={() => setFormOpen(false)} onGenerate={generate} loading={saving} />
    <LuckyDrawSuccessModal result={success} onClose={closeSuccess} />
  </PageContainer>;
}
