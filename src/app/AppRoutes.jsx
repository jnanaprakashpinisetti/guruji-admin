import React, { Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Loader } from "../components";
import { useAuth } from "../hooks/useAuth";
import ProtectedRoute from "../authorization/ProtectedRoute";
import { PublicRoutes } from "../routes/PublicRoutes";
import { PrivateRoutes } from "../routes/PrivateRoutes";
import Login from "../features/auth/pages/Login";
import ForgotPassword from "../features/auth/pages/ForgotPassword";
import ResetPassword from "../features/auth/pages/ResetPassword";
import DashboardPage from "../features/dashboard/pages/DashboardPage";
import NotFoundPage from "../features/misc/pages/NotFoundPage";

function AppRouteContent() {
  const { user, loading } = useAuth();
  if (loading) return <Loader label="Preparing your workspace..." fullPage />;
  return (
    <Suspense fallback={<Loader fullPage />}>
      <Routes>
        <Route element={<PublicRoutes user={user} />}>
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<PrivateRoutes />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
export default function AppRoutes() {
  return <AppRouteContent />;
}
