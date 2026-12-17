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
import { auth, database } from "../../firebase/firebaseConfig";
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
      const configuredBootstrapEmail = String(
        import.meta.env.VITE_BOOTSTRAP_SUPER_ADMIN_EMAIL || ""
      )
        .trim()
        .toLowerCase();
      if (
        signedIn?.email?.toLowerCase() === configuredBootstrapEmail &&
        database
      ) {
        // Safely bootstrap or repair the designated account's legacy profile.
        // The service verifies the exact email and refuses if another SA exists.
        await bootstrapCurrentUserAsSuperAdmin();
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
      <h1 className="h3 text-center">Sign In</h1>

      {error && <Alert variant="danger">{error}</Alert>}
      <form onSubmit={submit} className="bg-dark p-4 rounded-3 mb-3">
        <FormField label="Username or email" required>
          <Input
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            autoComplete="username"
            required
            placeholder="Enter username or name@example.com"
            className="mb-3"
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
            className="mb-3"
          />
        </FormField>
        <div className="mt-2 text-center">
          <Button type="submit" loading={loading || pendingRedirect}>
            Sign in
          </Button>

          <Link to="/forgot-password" className="small d-block mt-3">
            Forgot password?
          </Link>
        </div>
      </form>
      <div className="text-center">
        <h4>Login Options</h4>
        <p className="text-muted">
          Login using your username or email address.
        </p>
      </div>
    </AuthLayout>
  );
}
