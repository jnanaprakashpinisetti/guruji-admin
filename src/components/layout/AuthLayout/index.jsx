import React from "react";
export default function AuthLayout({ children }) {
  return (
    <main className="soms-auth-layout">
      <section className="soms-auth-panel">
        <div className="soms-sidebar__brand mb-4">
          <span className="soms-sidebar__logo">G</span>
          <span>Guruji Admin</span>
        </div>
        {children}
      </section>
    </main>
  );
}
