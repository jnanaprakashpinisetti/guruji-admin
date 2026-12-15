import React from "react";
import { PageContainer, PageHeader } from "../../../components/componentRegistry";

export default function OldEventsPage() {
  return (
    <PageContainer>
      <PageHeader title="Old Events" />
      <section className="admin-development-state" role="status">
        <div className="admin-development-state__icon">
          <i className="bi bi-cone-striped" aria-hidden="true" />
        </div>
        <h2>Old Events page is under development</h2>
        <p>This page (Old Events) is under development. It will come soon.</p>
      </section>
    </PageContainer>
  );
}
