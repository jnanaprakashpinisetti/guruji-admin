import React, { useState } from "react";
import { PageContainer, PageHeader, FormField, Input, QrCodeGenerator, QrCodeScanner, Alert } from "../components/componentRegistry";
export default function QrToolsPage() {
  const [value, setValue] = useState("");
  const [scanned, setScanned] = useState("");
  return <PageContainer>
    <PageHeader title="QR Code Tools" subtitle="Generate downloadable QR codes or scan codes using your device camera." />
    <div className="row g-4">
      <div className="col-12 col-lg-6">
        <section className="admin-card p-3 h-100">
          <h2 className="h5 mb-3">Generate QR code</h2>
          <FormField label="Text, URL or record reference" hint="Avoid placing passwords, private tokens or sensitive personal data inside a QR code.">
            <Input value={value} onChange={(event) => setValue(event.target.value)} placeholder="https://example.com or record ID" />
          </FormField>
          <div className="mt-3">{value.trim() ? <QrCodeGenerator value={value} filename="guruji-qr-code.png" /> : <p className="text-muted small">Enter a value to preview your QR code.</p>}</div>
        </section>
      </div>
      <div className="col-12 col-lg-6">
        <section className="admin-card p-3 h-100">
          <h2 className="h5 mb-3">Scan QR code</h2>
          <QrCodeScanner onScan={setScanned} />
          {scanned && <div className="mt-3"><Alert variant="success">QR code scanned successfully.</Alert><div className="text-break small">{scanned}</div></div>}
        </section>
      </div>
    </div>
  </PageContainer>;
}
