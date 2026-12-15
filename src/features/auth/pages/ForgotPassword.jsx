import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  AuthLayout,
  Button,
  FormField,
  Input,
  Alert,
} from "../../../components/componentRegistry.js";
import { requestPasswordReset } from "../../../firebase/firebaseAuth";
export default function ForgotPassword() {
  const [email, setEmail] = useState(""),
    [loading, setLoading] = useState(false),
    [message, setMessage] = useState(""),
    [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    try {
      await requestPasswordReset(email);
      setMessage(
        "If the account exists, a password reset email has been sent."
      );
    } catch (err) {
      setError(err.message || "Unable to send reset email.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <AuthLayout>
      <h1 className="h3">Reset password</h1>
      <p className="text-muted">
        Enter your account email to receive a reset link.
      </p>
      {message && <Alert variant="success">{message}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}
      <form onSubmit={submit} className="d-grid gap-3">
        <FormField label="Email address" required>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </FormField>
        <Button type="submit" block loading={loading}>
          Send reset link
        </Button>
      </form>
      <Link to="/login" className="d-inline-block mt-3">
        Back to sign in
      </Link>
    </AuthLayout>
  );
}
