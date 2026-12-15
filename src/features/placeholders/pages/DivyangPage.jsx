import React from "react";
import { PageContainer, PageHeader } from "../../../components/componentRegistry";

export default function DivyangPage() {
  return (
    <PageContainer>
      <PageHeader title="Divyang" />
      <section className="admin-development-state" role="status">
        <div className="admin-development-state__icon">
          <i className="bi bi-cone-striped" aria-hidden="true" />
        </div>
        <h2>Divyang page is under development</h2>
        <p>This page (Divyang) is under development. It will come soon.</p>
      </section>
    </PageContainer>
  );
}
