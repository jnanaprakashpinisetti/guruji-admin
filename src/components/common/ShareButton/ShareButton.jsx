import React, { useState } from "react";
import {
  downloadFile,
  elementToFile,
  openWhatsAppShare,
  shareFile,
} from "../../../services/share/shareService";
import Button from "../Button/Button.jsx";

export default function ShareButton({
  file,
  element,
  format = "pdf",
  filename = "shared-report",
  title,
  text,
  whatsappText,
  url,
  className = "",
}) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [generatedFile, setGeneratedFile] = useState(null);
  const activeFile = file || generatedFile;
  const onShareFile = async () => {
    setBusy(true);
    setMessage("");
    try {
      const prepared = file || (await elementToFile(element, format, filename));
      if (!file) setGeneratedFile(prepared);
      const result = await shareFile(prepared, { title, text });
      if (result.method === "download") setMessage(result.message);
    } catch (error) {
      if (error.name !== "AbortError")
        setMessage(error.message || "Unable to share file.");
    } finally {
      setBusy(false);
    }
  };
  const onDownload = async () => {
    try {
      const prepared =
        file ||
        generatedFile ||
        (await elementToFile(element, format, filename));
      setGeneratedFile(prepared);
      downloadFile(prepared);
    } catch (error) {
      setMessage(error.message || "Unable to export file.");
    }
  };
  return (
    <div className={className}>
      <div className="d-flex gap-2 flex-wrap">
        <Button
          size="sm"
          onClick={onShareFile}
          disabled={(!file && !element) || busy}
          loading={busy}
        >
          <i className="bi bi-share me-1" />
          Share {format.toUpperCase()}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => openWhatsAppShare({ text: whatsappText || text, url })}
        >
          <i className="bi bi-whatsapp me-1" />
          WhatsApp message
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={onDownload}
          disabled={!file && !element}
        >
          <i className="bi bi-download me-1" />
          Download
        </Button>
      </div>
      {message && (
        <small className="d-block mt-2 text-muted" role="status">
          {message}
        </small>
      )}
    </div>
  );
}
