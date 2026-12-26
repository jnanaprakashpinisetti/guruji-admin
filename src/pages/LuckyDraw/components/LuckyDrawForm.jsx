import React, { useState } from "react";
import {
  Button,
  FormField,
  Input,
  Modal,
} from "../../../components/componentRegistry";

export default function LuckyDrawForm({ open, onClose, onGenerate, loading }) {
  const [values, setValues] = useState({
    from: "",
    to: "",
    batches: "",
    tokensPerBatch: "",
  });
  const [error, setError] = useState("");

  const update = (name) => (event) => {
    const value = event.target.value.replace(/\D/g, "");
    setValues((old) => ({ ...old, [name]: value }));
    setError("");
  };
  const validate = () => {
    const from = Number(values.from),
      to = Number(values.to);
    const batches = Number(values.batches),
      tokens = Number(values.tokensPerBatch);
    if (!values.from || !values.to || !values.batches || !values.tokensPerBatch)
      return "Please complete all required fields.";
    if (from < 0 || to > 999 || from >= to)
      return "Enter a valid range. From must be less than To (maximum 3 digits).";
    if (batches < 1 || batches > 99) return "Batches must be between 1 and 99.";
    if (tokens < 1 || tokens > 10)
      return "Tokens per batch must be between 1 and 10.";
    return "";
  };
  const submit = (mode) => {
    const message = validate();
    if (message) {
      setError(message);
      return;
    }
    onGenerate(
      {
        ...values,
        from: Number(values.from),
        to: Number(values.to),
        batches: Number(values.batches),
        tokensPerBatch: Number(values.tokensPerBatch),
      },
      mode
    );
  };
  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title="Lucky Draw Setup"
        size="md"
        closeOnBackdrop={false}
        footer={
          <>
            <Button variant="secondary" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            {/* <Button onClick={() => submit("batch")} loading={loading}>
              Generate Batch
            </Button> */}
            <Button
              variant="action"
              onClick={() => submit("all")}
              loading={loading}
            >
              Generate All
            </Button>
          </>
        }
      >
        <form className="row g-3" onSubmit={(e) => e.preventDefault()}>
          <div className="col-6">
            <FormField label="From" required>
              <Input
                type="text"
                inputMode="numeric"
                maxLength={3}
                value={values.from}
                onChange={update("from")}
                placeholder="1"
              />
            </FormField>
          </div>
          <div className="col-6">
            <FormField label="To" required>
              <Input
                type="text"
                inputMode="numeric"
                maxLength={3}
                value={values.to}
                onChange={update("to")}
                placeholder="500"
              />
            </FormField>
          </div>
          <div className="col-6">
            <FormField label="Batches" required>
              <Input
                type="text"
                inputMode="numeric"
                maxLength={2}
                value={values.batches}
                onChange={update("batches")}
                placeholder="10"
              />
            </FormField>
          </div>
          <div className="col-6">
            <FormField
              label="Tokens for Batch"
              required
              hint="Maximum 10 tokens per batch"
            >
              <Input
                type="number"
                inputMode="numeric"
                min={1}
                max={10}
                value={values.tokensPerBatch}
                onChange={update("tokensPerBatch")}
                placeholder="10"
              />
            </FormField>
          </div>
          {error && (
            <div className="col-12">
              <div className="alert alert-danger mb-0">{error}</div>
            </div>
          )}
          <div className="col-12">
            <p className="small text-muted mb-0">
              Numbers already generated in previous draws are excluded
              permanently.
            </p>
          </div>
        </form>
      </Modal>
    </>
  );
}
