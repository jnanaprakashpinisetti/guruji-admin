import { formatDateTime } from "../../../utils/dateFormat";
import React from "react";
import { Modal, Button } from "../../../components/componentRegistry";
import LuckyNumberCard from "./LuckyNumberCard";

export default function LuckyDrawDetailsModal({ draw, onClose }) {
  if (!draw) return null;
  const batches = Object.entries(draw.batches || {}).sort(([a], [b]) => Number(a.match(/\d+/)?.[0] || 0) - Number(b.match(/\d+/)?.[0] || 0));
  return (
    <Modal open={Boolean(draw)} onClose={onClose} title="Lucky Draw Token Details" size="lg" closeOnBackdrop={false}
      footer={<Button onClick={onClose}>Close</Button>}>
      <div className="small text-muted mb-3">
        {formatDateTime(draw.createdAt)} · {draw.generatedByName || draw.createdByName || "Unknown"} · {draw.generatedByRole || draw.createdByRole || "—"}
        {draw.closed && <span className="badge bg-secondary ms-2">Darshana Closed</span>}
      </div>
      {batches.map(([batchKey, batch]) => {
        const tokens = Object.values(batch.numbers || {}).sort((a, b) => Number(a.number) - Number(b.number));
        return <section className="lucky-draw-detail-batch modalBatch" key={batchKey}>
          <h3>{batchKey} <small>{tokens.filter((item) => item.disabled).length}/{tokens.length} completed</small></h3>
          <div className="lucky-draw-numbers">
            {tokens.map((token) => <LuckyNumberCard key={token.number} number={token.number} disabled={token.disabled} />)}
          </div>
        </section>;
      })}
    </Modal>
  );
}
