import React, { useEffect, useId, useRef, useState } from "react";
import Button from "../Button/Button.jsx";
export default function QrCodeScanner({
  onScan,
  onError,
  fps = 10,
  qrbox = 240,
}) {
  const elementId = `guruji-qr-reader-${useId().replace(/:/g, "")}`;
  const scannerRef = useRef(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const stop = async () => {
    const scanner = scannerRef.current;
    if (!scanner) {
      setRunning(false);
      return;
    }
    try {
      if (scanner.isScanning) await scanner.stop();
      await scanner.clear();
    } catch (err) {
      onError?.(err);
    }
    scannerRef.current = null;
    setRunning(false);
  };
  const start = async () => {
    setError("");
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scanner = new Html5Qrcode(elementId);
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        { fps, qrbox: { width: qrbox, height: qrbox } },
        (decodedText) => {
          onScan?.(decodedText);
          stop();
        },
        () => {}
      );
      setRunning(true);
    } catch (err) {
      setError(
        err.message ||
          "Unable to start camera. Allow camera access and use HTTPS or localhost."
      );
      onError?.(err);
      await stop();
    }
  };
  useEffect(
    () => () => {
      const scanner = scannerRef.current;
      if (scanner?.isScanning)
        scanner
          .stop()
          .then(() => scanner.clear())
          .catch(() => {});
    },
    []
  );
  return (
    <section className="admin-card p-3">
      <div id={elementId} className="admin-qr-scanner" />
      {error && (
        <p className="text-danger small mt-2" role="alert">
          {error}
        </p>
      )}
      <div className="d-flex gap-2 mt-3">
        {!running ? (
          <Button size="sm" onClick={start}>
            <i className="bi bi-camera me-1" />
            Start scanner
          </Button>
        ) : (
          <Button size="sm" variant="secondary" onClick={stop}>
            <i className="bi bi-stop-circle me-1" />
            Stop scanner
          </Button>
        )}
      </div>
    </section>
  );
}
