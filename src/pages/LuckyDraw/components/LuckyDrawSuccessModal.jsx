import React from "react";
import { Button, Modal } from "../../../components/componentRegistry";

export default function LuckyDrawSuccessModal({ result, onClose }) {
  if (!result) return null;
  const message = result.remainingBatches === 0
    ? `Total ${result.totalTokens} Tokens Created. All ${result.completedBatches} Batches are complete.`
    : `Batch-${result.createdBatchNumbers?.[0]?.batch} Lucky numbers ${result.totalTokens} created, Remaining ${result.remainingBatches} batches balance.`;
  return <Modal open={Boolean(result)} onClose={onClose} title="Lucky Draw Generated Successfully" size="sm" closeOnBackdrop={false}
    footer={<Button variant="action" onClick={onClose}>OK</Button>}>
    <div className="lucky-draw-success"><i className="bi bi-check-circle-fill" /><h3>{message}</h3><p className="text-muted mb-0">The generated numbers have been saved successfully.</p></div>
  </Modal>;
}
