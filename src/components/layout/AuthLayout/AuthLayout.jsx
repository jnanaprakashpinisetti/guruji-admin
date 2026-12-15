import React from "react";
export default function AuthLayout({ children }) {
  return (
    <main className="admin-auth-layout">
      <section className="admin-auth-panel">
        <div className="admin-sidebar__brand mb-4">
          <span className="admin-sidebar__logo">G</span>
          <span>Guruji Admin</span>
        </div>
        {children}
      </section>
    </main>
  );
}
