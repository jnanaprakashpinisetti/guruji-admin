import React from "react";
import { Link } from "react-router-dom";
export default function NotFoundPage() {
  return (
    <div className="admin-page text-center py-5">
      <h1 className="display-4">404</h1>
      <p className="text-muted">The page you are looking for does not exist.</p>
      <Link className="admin-btn admin-btn--primary" to="/dashboard">
        Go to dashboard
      </Link>
    </div>
  );
}
