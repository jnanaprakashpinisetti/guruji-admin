import React from "react";
import { PageContainer, PageHeader } from "../../../components/componentRegistry";

export default function DonationsPage() {
  return (
    <PageContainer>
      <PageHeader title="Donations" />
      <section className="admin-development-state" role="status">
        <div className="admin-development-state__icon">
          <i className="bi bi-cone-striped" aria-hidden="true" />
        </div>
        <h2>Donations page is under development</h2>
        <p>This page (Donations) is under development. It will come soon.</p>
      </section>
    </PageContainer>
  );
}
