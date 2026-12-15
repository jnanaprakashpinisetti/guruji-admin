import React from "react";
import { PageContainer, PageHeader } from "../../../components/componentRegistry";

export default function LoginTrackerPage() {
  return (
    <PageContainer>
      <PageHeader title="Login Tracker" />
      <section className="admin-development-state" role="status">
        <div className="admin-development-state__icon">
          <i className="bi bi-cone-striped" aria-hidden="true" />
        </div>
        <h2>Login Tracker page is under development</h2>
        <p>This page (Login Tracker) is under development. It will come soon.</p>
      </section>
    </PageContainer>
  );
}
