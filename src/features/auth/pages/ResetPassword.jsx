import React from "react";
import { Link } from "react-router-dom";
import { AuthLayout } from "../../../components/componentRegistry.js";
export default function ResetPassword() {
  return (
    <AuthLayout>
      <h1 className="h3">Password reset</h1>
      <p className="text-muted">
        Use the password reset link sent to your registered email. Firebase
        handles the secure reset action.
      </p>
      <Link to="/login">Return to sign in</Link>
    </AuthLayout>
  );
}
