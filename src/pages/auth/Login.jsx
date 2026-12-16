import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AuthLayout,
  Button,
  FormField,
  Input,
  Alert,
} from "../../components/componentRegistry.js";
import { loginWithIdentifier } from "../../firebase/firebaseAuth";
import {
  recordLoginSecurityEvent,
  bootstrapCurrentUserAsSuperAdmin,
} from "../../services/users/userManagementService";
import { get, ref } from "firebase/database";
import { auth, database } from "../../firebase/firebaseConfig";
import { databasePath } from "../../config/databasePaths";
import { useAuth } from "../../hooks/useAuth";

export default function Login() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pendingRedirect, setPendingRedirect] = useState(false);
  const { user, authError, clearAuthError, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!pendingRedirect || !user) return;
    // Login telemetry must never prevent a valid session from opening.
    recordLoginSecurityEvent(user.uid).catch((telemetryError) => {
      console.warn("Login activity could not be recorded:", telemetryError);
    });
    navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    setPendingRedirect(false);
  }, [pendingRedirect, user, navigate, location.state]);

  useEffect(() => {
    if (authError) {
      setError(authError);
      setPendingRedirect(false);
      setLoading(false);
    }
  }, [authError]);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    clearAuthError?.();
    setLoading(true);
    try {
      await loginWithIdentifier(identifier, password);
      // The first designated account may bootstrap itself exactly once.
      // All subsequent Super Admin creation is restricted to an existing SA.
      const signedIn = auth?.currentUser;
      const configuredBootstrapEmail = String(import.meta.env.VITE_BOOTSTRAP_SUPER_ADMIN_EMAIL || "").trim().toLowerCase();
      if (signedIn?.email?.toLowerCase() === configuredBootstrapEmail && database) {
        const profileSnapshot = await get(ref(database, databasePath("Users", signedIn.uid)));
        if (!profileSnapshot.exists()) await bootstrapCurrentUserAsSuperAdmin();
      }
      // Re-hydrate explicitly after the bootstrap write to avoid an auth-state
      // callback racing the first profile read.
      await refreshUser();
      clearAuthError?.();
      setError("");
      // Wait for AuthProvider to finish loading the user's RTDB profile.
      setPendingRedirect(true);
    } catch (err) {
      setError(err.message || "Unable to sign in.");
      setLoading(false);
    }
  };
  return (
    <AuthLayout>
      <h1 className="h3">Welcome back</h1>
      <p className="text-muted">
        Sign in using your username or email address.
      </p>
      {error && <Alert variant="danger">{error}</Alert>}
      <form onSubmit={submit} className="d-grid gap-3">
        <FormField label="Username or email" required>
          <Input
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            autoComplete="username"
            required
            placeholder="Enter username or name@example.com"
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
        <Button type="submit" block loading={loading || pendingRedirect}>
          Sign in
        </Button>
      </form>
    </AuthLayout>
  );
}
