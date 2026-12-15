import React from "react";
import {
  PageContainer,
  PageHeader,
  StatCard,
  Card,
  StatusBadge,
} from "../../../components/componentRegistry.js";
import { formatCurrency } from "../../../utils/formatters";
export default function DashboardPage() {
  const stats = [
    {
      label: "Total Donations",
      value: formatCurrency(0),
      icon: <i className="bi bi-heart" />,
    },
    {
      label: "Active Beneficiaries",
      value: "0",
      icon: <i className="bi bi-people" />,
    },
    {
      label: "Pending Approvals",
      value: "0",
      icon: <i className="bi bi-hourglass-split" />,
    },
    {
      label: "Active Volunteers",
      value: "0",
      icon: <i className="bi bi-person-check" />,
    },
  ];
  return (
    <PageContainer>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of your organization's activity."
      />
      <div className="row g-3 mb-4">
        {stats.map((item) => (
          <div className="col-12 col-sm-6 col-xl-3" key={item.label}>
            <StatCard {...item} />
          </div>
        ))}
      </div>
      <Card
        title="Workspace status"
        actions={<StatusBadge status="active">System ready</StatusBadge>}
      >
        <p className="text-muted mb-0">
          Your administrative workspace is ready. Connect your feature modules
          and configure role permissions before inviting users.
        </p>
      </Card>
    </PageContainer>
  );
}
