import React from "react";
import { Outlet } from "react-router-dom";
import MainLayout from "../components/layout/MainLayout";
export function PrivateRoutes() { return <MainLayout><Outlet /></MainLayout>; }
