import React, { useEffect, useState } from "react";
import { PageContainer, PageHeader, StatCard, Card, StatusBadge, Alert } from "../../components/componentRegistry.js";
import { useAuth } from "../../hooks/useAuth";
import { listManagedUsers, listRecentLoginEvents } from "../../services/users/userManagementService";
import { ROLES, ROLE_LABELS } from "../../authorization/roles";

export default function DashboardPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [logins, setLogins] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    if (user?.role === ROLES.GUEST) return;
    Promise.all([listManagedUsers(), listRecentLoginEvents(8)])
      .then(([userRows, loginRows]) => { setUsers(userRows); setLogins(loginRows); })
      .catch((e) => setError(e.message || "Dashboard data could not be loaded."));
  }, [user?.role]);
  if ([ROLES.GUEST, ROLES.EMPLOYEE, ROLES.VOLUNTEER].includes(user?.role)) return <PageContainer><PageHeader title="Welcome" subtitle={`You are signed in as ${ROLE_LABELS[user?.role] || "a user"}.`} /><Card title="Your workspace"><p className="text-muted mb-0">Your dashboard is ready. Available modules are determined by your assigned role and permissions.</p></Card></PageContainer>;
  const active = users.filter((item) => item.status === "active" && (!item.accessExpiresAt || item.accessExpiresAt > Date.now())).length;
  const volunteers = users.filter((item) => item.role === ROLES.VOLUNTEER && item.status === "active").length;
  const guests = users.filter((item) => item.role === ROLES.GUEST && item.status === "active").length;
  const expiring = users.filter((item) => item.accessExpiresAt && item.accessExpiresAt > Date.now() && item.accessExpiresAt < Date.now() + 7 * 86400000).length;
  return <PageContainer>
    <PageHeader title="Dashboard" subtitle={`Welcome, ${user?.displayName || "Administrator"}. Here's your administration overview.`} />
    {error && <Alert variant="warning">{error}</Alert>}
    <div className="row g-3 mb-4">
      {[
        { label: "Total accounts", value: users.length, icon: <i className="bi bi-people" />, description: "Registered users" },
        { label: "Active accounts", value: active, icon: <i className="bi bi-person-check" />, description: "Currently enabled" },
        { label: "Volunteers", value: volunteers, icon: <i className="bi bi-heart" />, description: "Active volunteer accounts" },
        { label: "Expiring in 7 days", value: expiring, icon: <i className="bi bi-hourglass-split" />, description: `${guests} active guest accounts` },
      ].map((item) => <div className="col-12 col-sm-6 col-xl-3" key={item.label}><StatCard {...item} /></div>)}
    </div>
    <div className="row g-3">
      <div className="col-xl-7"><Card title="Recent sign-in activity" actions={<StatusBadge status="active">Security log</StatusBadge>}>
        {logins.length ? <div className="table-responsive"><table className="table admin-table mb-0"><thead><tr><th>Account UID</th><th>Device</th><th>Browser / OS</th><th>Time</th></tr></thead><tbody>{logins.map((item) => <tr key={item.id}><td>{item.uid}</td><td>{item.device || "—"}</td><td>{item.browser || "—"} / {item.os || "—"}</td><td>{item.createdAt ? new Date(item.createdAt).toLocaleString() : "—"}</td></tr>)}</tbody></table></div> : <p className="text-muted mb-0">No sign-in activity has been recorded yet.</p>}
      </Card></div>
      <div className="col-xl-5"><Card title="Access management">
        <div className="d-flex justify-content-between py-2 border-bottom"><span>Current role</span><strong>{ROLE_LABELS[user?.role] || user?.role || "Unassigned"}</strong></div>
        <div className="d-flex justify-content-between py-2 border-bottom"><span>Your user ID</span><strong>{user?.profile?.staffId || "—"}</strong></div>
        <div className="d-flex justify-content-between py-2"><span>Access expiry</span><strong>{user?.accessExpiresAt ? new Date(user.accessExpiresAt).toLocaleDateString() : "No expiry"}</strong></div>
        <p className="small text-muted mt-3 mb-0">IP address and precise location require a trusted server-side capture service and explicit location consent. Browser metadata is diagnostic, not tamper-proof.</p>
      </Card></div>
    </div>
  </PageContainer>;
}
