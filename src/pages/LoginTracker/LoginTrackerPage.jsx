import { formatDateTime } from "../../utils/dateFormat";
import React, { useCallback, useEffect, useState } from "react";
import { PageContainer, PageHeader, DataTable, Alert, StatusBadge, Button } from "../../components/componentRegistry";
import { listRecentLoginEvents } from "../../services/users/userManagementService";

export default function LoginTrackerPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { setRows(await listRecentLoginEvents(200)); }
    catch (e) { setError(e.message || "Unable to load sign-in events."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const columns = [
    { key: "createdAt", header: "Date & time", render: (v) => v ? formatDateTime(v) : "—" },
    { key: "uid", header: "User UID" },
    { key: "device", header: "Device" },
    { key: "browser", header: "Browser" },
    { key: "os", header: "Operating system" },
    { key: "ipAddress", header: "IP address", render: (v) => v || <span className="text-muted">Server capture required</span> },
    { key: "location", header: "Location", render: (v) => v || <span className="text-muted">Not collected</span> },
    { key: "event", header: "Event", render: (v) => <StatusBadge status="active">{v || "LOGIN"}</StatusBadge> },
  ];
  return <PageContainer>
    <PageHeader title="Login & security tracker" subtitle="Recent successful sign-ins and browser/device metadata." actions={<Button variant="secondary" onClick={load} loading={loading}><i className="bi bi-arrow-clockwise me-2" />Refresh</Button>} />
    {error && <Alert variant="warning">{error}</Alert>}
    <Alert variant="info">IP addresses require a trusted server-side function. Precise location is not collected by this client. Browser and device details are user-agent data and can be spoofed.</Alert>
    <DataTable columns={columns} data={rows} rowKey="id" loading={loading} emptyTitle="No sign-in events" emptyDescription="Sign-in activity will appear here after users log in." />
  </PageContainer>;
}
