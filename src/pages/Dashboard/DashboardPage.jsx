import React from "react";
import { PageContainer, PageHeader, Card } from "../../components/componentRegistry.js";
import { useAuth } from "../../hooks/useAuth";
import { ROLES, ROLE_LABELS } from "../../authorization/roles";
import AdminDashboardOverview from "./components/AdminDashboardOverview";

export default function DashboardPage() {
  const { user } = useAuth();

  // Keep the existing restricted workspace experience for limited-access roles.
  // The organisation-wide financial and operational overview is shown to admin roles.
  if ([ROLES.GUEST, ROLES.EMPLOYEE, ROLES.VOLUNTEER].includes(user?.role)) {
    return (
      <PageContainer>
        <PageHeader
          title="Welcome"
          subtitle={`You are signed in as ${ROLE_LABELS[user?.role] || "a user"}.`}
        />
        <Card title="Your workspace">
          <p className="text-muted mb-0">
            Your dashboard is ready. Available modules are determined by your assigned role and permissions.
          </p>
        </Card>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        title="Dashboard"
        subtitle={`Welcome, ${user?.displayName || "Administrator"}. Here's your organisation overview.`}
      />
      <AdminDashboardOverview />
    </PageContainer>
  );
}
