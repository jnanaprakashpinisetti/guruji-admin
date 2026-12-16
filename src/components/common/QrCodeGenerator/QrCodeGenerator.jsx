import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import Button from "../Button/Button.jsx";
export default function QrCodeGenerator({
  value = "",
  filename = "guruji-qr.png",
  title = "QR Code",
}) {
  const [dataUrl, setDataUrl] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    if (!String(value).trim()) {
      setDataUrl("");
      setError("");
      return () => {
        active = false;
      };
    }
    QRCode.toDataURL(String(value), {
      errorCorrectionLevel: "H",
      margin: 2,
      width: 320,
      color: { dark: "#111827", light: "#FFFFFF" },
    })
      .then((url) => {
        if (active) {
          setDataUrl(url);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to generate QR code.");
      });
    return () => {
      active = false;
    };
  }, [value]);
  const download = () => {
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = filename;
    link.click();
  };
  const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
  const print = () => {
    if (!dataUrl) return;
    const printWindow = window.open("", "_blank", "noopener,noreferrer,width=520,height=620");
    if (!printWindow) return;
    printWindow.document.write(`<!doctype html><html><head><title>${title}</title><style>body{font-family:Arial,sans-serif;text-align:center;padding:32px}img{width:320px;height:320px;max-width:100%}</style></head><body><h2>${escapeHtml(title)}</h2><img src="${dataUrl}" alt="QR code"/><p>${escapeHtml(value)}</p><script>window.onload=()=>window.print()<\/script></body></html>`);
    printWindow.document.close();
  };
  const share = async () => {
    if (!dataUrl) return;
    try {
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      const file = new File([blob], filename, { type: "image/png" });
      if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        await navigator.share({ title, text: "Guruji Admin QR code", files: [file] });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(String(value));
      } else {
        download();
      }
    } catch (shareError) {
      if (shareError?.name !== "AbortError") setError(shareError.message || "Unable to share QR code.");
    }
  };
  return (
    <section
      className="admin-card p-3 d-inline-flex flex-column align-items-center gap-2"
      aria-label={title}
    >
      <strong>{title}</strong>
      {error && <p className="text-danger small mb-0">{error}</p>}
      {dataUrl ? (
        <img
          src={dataUrl}
          alt={`QR code for ${value}`}
          width="220"
          height="220"
        />
      ) : (
        <p className="text-muted small mb-0">
          Enter content to generate a QR code.
        </p>
      )}
      <div className="d-flex gap-2 flex-wrap justify-content-center">
        <Button size="sm" onClick={download} disabled={!dataUrl}><i className="bi bi-download me-1" />Download PNG</Button>
        <Button size="sm" variant="secondary" onClick={print} disabled={!dataUrl}><i className="bi bi-printer me-1" />Print</Button>
        <Button size="sm" variant="ghost" onClick={share} disabled={!dataUrl}><i className="bi bi-share me-1" />Share</Button>
      </div>
    </section>
  );
}
