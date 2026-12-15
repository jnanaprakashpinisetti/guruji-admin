import React from "react";
import { Link } from "react-router-dom";
export default function AccessDenied() {
  return (
    <div className="soms-page text-center py-5">
      <i className="bi bi-shield-lock fs-1 text-warning" />
      <h1 className="h3 mt-3">Access denied</h1>
      <p className="text-muted">
        You do not have permission to view this page.
      </p>
      <Link className="soms-btn soms-btn--primary" to="/dashboard">
        Back to dashboard
      </Link>
    </div>
  );
}
