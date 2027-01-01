import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Accordion, Button, Modal, PageContainer } from "../../components/componentRegistry";
import { useAuth } from "../../hooks/useAuth";
import LuckyDrawForm from "./components/LuckyDrawForm";
import LuckyNumberCard from "./components/LuckyNumberCard";
import LuckyDrawHistoryTable from "./components/LuckyDrawHistoryTable";
import LuckyDrawSuccessModal from "./components/LuckyDrawSuccessModal";
import LuckyDrawDetailsModal from "./components/LuckyDrawDetailsModal";
import {
  closeLuckyDrawForDay,
  generateLuckyBatch,
  loadLuckyDrawData,
  markLuckyNumberUsed,
  pruneExpiredLuckyDraws,
} from "./services/luckyDrawService";


function ordinal(day) {
  const suffix = day % 10 === 1 && day % 100 !== 11 ? "st" : day % 10 === 2 && day % 100 !== 12 ? "nd" : day % 10 === 3 && day % 100 !== 13 ? "rd" : "th";
  return `${day}${suffix}`;
}
function todayHeading() {
  const date = new Date();
  return `${date.toLocaleDateString("en-IN", { weekday: "long" })}, ${String(date.getDate()).padStart(2,"0")}-${String(date.getMonth()+1).padStart(2,"0")}-${date.getFullYear()}`;
}
function localDayKey(value) {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function drawCounts(draw) {
  const batches = Object.values(draw.batches || {});
  const tokens = batches.flatMap((batch) => Object.values(batch.numbers || {}));
  return { issued: tokens.length, completed: tokens.filter((token) => token.disabled).length };
}

export default function LuckyDrawPage() {
  const { user } = useAuth();
  const [draws, setDraws] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [success, setSuccess] = useState(null);
  const [closeConfirmOpen, setCloseConfirmOpen] = useState(false);
  const [detailsDraw, setDetailsDraw] = useState(null);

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

  const today = localDayKey(Date.now());
  const todayDraws = useMemo(() => draws.filter((draw) => localDayKey(draw.createdAt || 0) === today), [draws, today]);
  const todayIssued = todayDraws.reduce((sum, draw) => sum + drawCounts(draw).issued, 0);
  const todayCompleted = todayDraws.reduce((sum, draw) => sum + drawCounts(draw).completed, 0);
  const todayBatches = todayDraws.reduce((sum, draw) => sum + Object.keys(draw.batches || {}).length, 0);
  const todayClosed = todayDraws.length > 0 && todayDraws.every((draw) => draw.closed);
  const allBatchesGenerated = todayDraws.length > 0 && todayDraws.every((draw) =>
    Object.keys(draw.batches || {}).length >= Number(draw.batchesPlanned || 0)
  );
  const hasTodayTokens = todayIssued > 0;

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

  const updateToken = async (drawId, batchKey, number, disabled) => {
    try {
      const updated = await markLuckyNumberUsed(drawId, batchKey, number, disabled);
      if (!updated) return;
      setDraws((current) => current.map((draw) => draw.key !== drawId ? draw : ({
        ...draw,
        batches: {
          ...draw.batches,
          [batchKey]: {
            ...draw.batches[batchKey],
            numbers: { ...draw.batches[batchKey].numbers, [String(number)]: updated },
          },
        },
      })));
    } catch (e) {
      setError(e.message || "Unable to update token status.");
    }
  };

  const closeDay = async () => {
    setSaving(true);
    try {
      await closeLuckyDrawForDay(todayDraws.map((draw) => draw.key), {
        uid: user?.uid, name: user?.displayName || user?.email, role: user?.role,
      });
      setCloseConfirmOpen(false);
      await refresh();
    } catch (e) {
      setError(e.message || "Unable to close Darshana for today.");
    } finally {
      setSaving(false);
    }
  };

  const accordionItems = todayDraws.flatMap((draw) =>
    Object.entries(draw.batches || {}).sort(([a], [b]) => (Number(a.match(/\d+/)?.[0] || 0) - Number(b.match(/\d+/)?.[0] || 0))).map(([batchKey, batch]) => {
      const tokens = Object.values(batch.numbers || {}).sort((a, b) => Number(a.number) - Number(b.number));
      const completed = tokens.filter((token) => token.disabled).length;
      return {
        key: `${draw.key}-${batchKey}`,
        title: <span className="lucky-draw-accordion-title"><strong>{batchKey}</strong><span>{tokens.length}/{completed}</span></span>,
        content: <div className="lucky-draw-numbers">
          {tokens.map((token) => <LuckyNumberCard
            key={token.number}
            number={token.number}
            disabled={token.disabled}
            onClick={() => updateToken(draw.key, batchKey, token.number, true)}
            onReactivate={() => updateToken(draw.key, batchKey, token.number, false)}
          />)}
        </div>,
      };
    })
  );

  return <PageContainer>
    <section className="lucky-draw-page">
      <div className="lucky-draw-top">
        <h2>Lucky Draw Tokens for <span className="text-warning">{todayHeading()}</span></h2>
        <Button variant="action" disabled={todayClosed || allBatchesGenerated || loading} onClick={() => setFormOpen(true)}>
          <i className="bi bi-person-plus me-2" /> Lucky Draw
        </Button>
        {todayClosed && <span className="lucky-draw-complete"><i className="bi bi-check-circle-fill me-1" /> Darshana closed for today</span>}
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      {loading ? <div className="lucky-draw-loading">Loading lucky draw information…</div> : (
        <>
          {todayDraws.length > 0 && !todayClosed && <div className="lucky-draw-today-summary">
            <div><span>Tokens Issued</span><strong>{todayIssued}</strong></div>
            <div><span>Total Darshanas</span><strong>{todayCompleted}</strong></div>
            <div><span>Batches</span><strong>{todayBatches}</strong></div>
          </div>}
          {accordionItems.length > 0 && !todayClosed
            ? <Accordion items={accordionItems} allowMultiple defaultOpen={accordionItems.map((item) => item.key)} />
            : <div className="lucky-draw-empty">{todayClosed ? "Darshana is closed for today." : "No lucky tokens have been generated today. Click Lucky Draw to begin."}</div>}
          {hasTodayTokens && !todayClosed && <div className="lucky-draw-close-action">
            <Button color="danger" variant="danger" onClick={() => setCloseConfirmOpen(true)}>
              <i className="bi bi-lock-fill me-2" /> Darshanas Closed
            </Button>
          </div>}
        </>
      )}
      <div className="lucky-draw-history-heading"><h3>Recent Lucky Draw History</h3><small>Click a row to view all generated tokens</small></div>
      <LuckyDrawHistoryTable rows={draws} onRowClick={setDetailsDraw} />
      <p className="lucky-draw-footnote"><i className="bi bi-info-circle me-1" /> Records older than 5 days are automatically removed. Previously generated numbers remain reserved and will never be generated again.</p>
    </section>

    <LuckyDrawForm open={formOpen} onClose={() => setFormOpen(false)} onGenerate={generate} loading={saving} />
    <LuckyDrawSuccessModal result={success} onClose={closeSuccess} />
    <LuckyDrawDetailsModal draw={detailsDraw} onClose={() => setDetailsDraw(null)} />
    <Modal open={closeConfirmOpen} onClose={() => setCloseConfirmOpen(false)} title="Close Darshana for today?" size="md" closeOnBackdrop={false}
      footer={<><Button variant="secondary" onClick={() => setCloseConfirmOpen(false)} disabled={saving}>No</Button><Button variant="danger" onClick={closeDay} loading={saving}>Yes, Close Darshana</Button></>}>
      <p>You have created <strong>{todayIssued} tokens</strong> in <strong>{todayBatches} batches</strong>. As of now only <strong>{todayCompleted} Members Darshana</strong> is completed. Do you want to close the Darshana for the day?</p>
    </Modal>
  </PageContainer>;
}
