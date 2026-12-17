import React from "react";
export default function AuthLayout({ children }) {
  return (
    <main className="admin-auth-layout">
      <section className="admin-auth-panel">
        {children}
      </section>
    </main>
  );
}
