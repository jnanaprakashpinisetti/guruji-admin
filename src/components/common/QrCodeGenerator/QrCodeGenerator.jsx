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
      <Button size="sm" onClick={download} disabled={!dataUrl}>
        <i className="bi bi-download me-1" />
        Download PNG
      </Button>
    </section>
  );
}
