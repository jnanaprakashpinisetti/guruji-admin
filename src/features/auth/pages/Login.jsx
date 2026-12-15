import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthLayout } from "../../../components/componentRegistry.js";
import { Button, FormField, Input, Alert } from "../../../components/componentRegistry.js";
import { loginWithEmail } from "../../../firebase/firebaseAuth";
export default function Login() {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [loading, setLoading] = useState(false),
    [error, setError] = useState("");
  const navigate = useNavigate(),
    location = useLocation();
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await loginWithEmail(email, password);
      navigate(location.state?.from?.pathname || "/dashboard", {
        replace: true,
      });
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <AuthLayout>
      <h1 className="h3">Welcome back</h1>
      <p className="text-muted">Sign in to continue to your workspace.</p>
      {error && <Alert variant="danger">{error}</Alert>}
      <form onSubmit={submit} className="d-grid gap-3">
        <FormField label="Email address" required>
          <Input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="name@example.com"
          />
        </FormField>
        <FormField label="Password" required>
          <Input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Enter password"
          />
        </FormField>
        <div className="text-end">
          <Link to="/forgot-password" className="small">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" block loading={loading}>
          Sign in
        </Button>
      </form>
    </AuthLayout>
  );
}
