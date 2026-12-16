import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { Loader } from "../../components/componentRegistry.js";
import { NAVIGATION_ITEMS } from "../../navigation/navigationConfig";
import AccessDenied from "../AccessDenied/AccessDenied";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loader fullPage />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (user.status !== "active" || (user.accessExpiresAt && Date.now() >= user.accessExpiresAt)) {
    return <Navigate to="/login" replace state={{ reason: "expired-or-inactive" }} />;
  }
  const item = NAVIGATION_ITEMS.find((entry) => entry.path === location.pathname);
  if (item && (!user.role || (item.roles && !item.roles.includes(user.role)))) {
    return <AccessDenied />;
  }
  return children || <Outlet />;
}
