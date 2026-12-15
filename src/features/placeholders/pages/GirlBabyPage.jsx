import React from "react";
import { PageContainer, PageHeader } from "../../../components/componentRegistry";

export default function GirlBabyPage() {
  return (
    <PageContainer>
      <PageHeader title="Girl Baby" />
      <section className="admin-development-state" role="status">
        <div className="admin-development-state__icon">
          <i className="bi bi-cone-striped" aria-hidden="true" />
        </div>
        <h2>Girl Baby page is under development</h2>
        <p>This page (Girl Baby) is under development. It will come soon.</p>
      </section>
    </PageContainer>
  );
}
