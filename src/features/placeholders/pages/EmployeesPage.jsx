import React from "react";
import { PageContainer, PageHeader } from "../../../components/componentRegistry";

export default function EmployeesPage() {
  return (
    <PageContainer>
      <PageHeader title="Employees" />
      <section className="admin-development-state" role="status">
        <div className="admin-development-state__icon">
          <i className="bi bi-cone-striped" aria-hidden="true" />
        </div>
        <h2>Employees page is under development</h2>
        <p>This page (Employees) is under development. It will come soon.</p>
      </section>
    </PageContainer>
  );
}
