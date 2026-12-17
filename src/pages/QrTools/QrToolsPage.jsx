import React, { useState } from "react";
import { PERMISSIONS } from "../../authorization/permissions";
import { usePermissions } from "../../hooks/usePermissions";
import { PageContainer, PageHeader, FormField, Input, QrCodeGenerator, QrCodeScanner, Alert } from "../../components/componentRegistry";
export default function QrToolsPage() {
  const [value, setValue] = useState("");
  const [scanned, setScanned] = useState("");
  const access = usePermissions();
  return <PageContainer>
    <PageHeader title="QR Code Tools" subtitle="Generate downloadable QR codes or scan codes using your device camera." />
    <div className="row g-4">
      {access.can("qr-tools.create") && <div className="col-12 col-lg-6">
        <section className="admin-card p-3 h-100">
          <h2 className="h5 mb-3">Generate QR code</h2>
          <FormField label="Text, URL or record reference" hint="Avoid placing passwords, private tokens or sensitive personal data inside a QR code.">
            <Input value={value} onChange={(event) => setValue(event.target.value)} placeholder="https://example.com or record ID" />
          </FormField>
          <div className="mt-3">{value.trim() ? <QrCodeGenerator value={value} filename="guruji-qr-code.png" /> : <p className="text-muted small">Enter a value to preview your QR code.</p>}</div>
        </section>
      </div>}
      {access.can(PERMISSIONS.QR_SCAN) && <div className="col-12 col-lg-6">
        <section className="admin-card p-3 h-100">
          <h2 className="h5 mb-3">Scan QR code</h2>
          <p className="small text-muted">Camera scanning captures the QR payload. Record-level validation will be enabled after the Darshana record schema and ticket rules are confirmed.</p>
          <QrCodeScanner onScan={setScanned} />
          {scanned && <div className="mt-3"><Alert variant="info">QR content captured. This does not confirm that a ticket or Darshana record is valid.</Alert><div className="text-break small">{scanned}</div></div>}
        </section>
      </div>}
      {!access.can("qr-tools.create") && !access.can(PERMISSIONS.QR_SCAN) && <div className="col-12"><Alert variant="warning">You have view-only access to QR tools. Ask an administrator for Generate or Scan permissions.</Alert></div>}
    </div>
  </PageContainer>;
}
