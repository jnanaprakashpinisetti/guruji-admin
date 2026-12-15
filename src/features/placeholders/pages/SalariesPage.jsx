import React from "react";
import { PageContainer, PageHeader } from "../../../components/componentRegistry";

export default function SalariesPage() {
  return (
    <PageContainer>
      <PageHeader title="Salaries" />
      <section className="admin-development-state" role="status">
        <div className="admin-development-state__icon">
          <i className="bi bi-cone-striped" aria-hidden="true" />
        </div>
        <h2>Salaries page is under development</h2>
        <p>This page (Salaries) is under development. It will come soon.</p>
      </section>
    </PageContainer>
  );
}
