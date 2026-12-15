import React from "react";
import { Outlet } from "react-router-dom";
import MainLayout from "../components/layout/MainLayout/MainLayout.jsx";
export function PrivateRoutes() { return <MainLayout><Outlet /></MainLayout>; }
