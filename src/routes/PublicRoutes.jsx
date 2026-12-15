import React from "react";
import { Navigate, Outlet } from "react-router-dom";
export function PublicRoutes({ user }) { return user ? <Navigate to="/dashboard" replace /> : <Outlet />; }
