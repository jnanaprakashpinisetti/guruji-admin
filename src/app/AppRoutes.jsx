import React, { Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Loader } from "../components/componentRegistry";
import ProtectedRoute from "../authorization/ProtectedRoute/ProtectedRoute";
import { PublicRoutes } from "../routes/PublicRoutes";
import { PrivateRoutes } from "../routes/PrivateRoutes";
import Login from "../pages/auth/Login";
import ForgotPassword from "../pages/auth/ForgotPassword";
import ResetPassword from "../pages/auth/ResetPassword";
import DashboardPage from "../pages/DashboardPage";
import NotFoundPage from "../pages/misc/NotFoundPage";
import AdminPage from "../pages/AdminPage";
import DonationsPage from "../pages/DonationsPage";
import DonorHistoryPage from "../pages/DonorHistoryPage";
import ApprovalsPage from "../pages/ApprovalsPage";
import ReportsPage from "../pages/ReportsPage";
import LoginTrackerPage from "../pages/LoginTrackerPage";
import EmployeesPage from "../pages/EmployeesPage";
import ExistingPage from "../pages/ExistingPage";
import SalariesPage from "../pages/SalariesPage";
import LeavePage from "../pages/LeavePage";
import AttendancePage from "../pages/AttendancePage";
import VolunteersPage from "../pages/VolunteersPage";
import DevoteesPage from "../pages/DevoteesPage";
import VipDevoteesPage from "../pages/VipDevoteesPage";
import SarvaDarshanamPage from "../pages/SarvaDarshanamPage";
import SpecialDarshanamPage from "../pages/SpecialDarshanamPage";
import VipDarshanamPage from "../pages/VipDarshanamPage";
import MounaDarshanamPage from "../pages/MounaDarshanamPage";
import EventsPage from "../pages/EventsPage";
import OldEventsPage from "../pages/OldEventsPage";
import AnnadanaPage from "../pages/AnnadanaPage";
import EducationPage from "../pages/EducationPage";
import GirlBabyPage from "../pages/GirlBabyPage";
import SwargaPrapthiPage from "../pages/SwargaPrapthiPage";
import DivyangPage from "../pages/DivyangPage";
import HealthCarePage from "../pages/HealthCarePage";
import EmergencyReliefPage from "../pages/EmergencyReliefPage";
import OthersPage from "../pages/OthersPage";
import PettyCashPage from "../pages/PettyCashPage";
import MaintenancePage from "../pages/MaintenancePage";
import DevelopmentPage from "../pages/DevelopmentPage";
import NewAssetsPage from "../pages/NewAssetsPage";
import ExpenseRequestsPage from "../pages/ExpenseRequestsPage";
import AssetsPage from "../pages/AssetsPage";
import DisposalPage from "../pages/DisposalPage";
import FacilitiesPage from "../pages/FacilitiesPage";
import TasksPage from "../pages/TasksPage";
import WebsitePage from "../pages/WebsitePage";
import QrToolsPage from "../pages/QrToolsPage";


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
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/donations" element={<DonationsPage />} />
            <Route path="/donor-history" element={<DonorHistoryPage />} />
            <Route path="/approvals" element={<ApprovalsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/login-tracker" element={<LoginTrackerPage />} />
            <Route path="/staff/employees" element={<EmployeesPage />} />
            <Route path="/staff/existing" element={<ExistingPage />} />
            <Route path="/staff/salaries" element={<SalariesPage />} />
            <Route path="/staff/leave" element={<LeavePage />} />
            <Route path="/staff/attendance" element={<AttendancePage />} />
            <Route path="/volunteers" element={<VolunteersPage />} />
            <Route path="/devotees" element={<DevoteesPage />} />
            <Route path="/devotees/vip" element={<VipDevoteesPage />} />
            <Route path="/darshana/sarva" element={<SarvaDarshanamPage />} />
            <Route path="/darshana/special" element={<SpecialDarshanamPage />} />
            <Route path="/darshana/vip" element={<VipDarshanamPage />} />
            <Route path="/darshana/mouna" element={<MounaDarshanamPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/old" element={<OldEventsPage />} />
            <Route path="/services/annadana" element={<AnnadanaPage />} />
            <Route path="/services/education" element={<EducationPage />} />
            <Route path="/services/girl-baby" element={<GirlBabyPage />} />
            <Route path="/services/swarga-prapthi" element={<SwargaPrapthiPage />} />
            <Route path="/services/divyang" element={<DivyangPage />} />
            <Route path="/services/health-care" element={<HealthCarePage />} />
            <Route path="/services/emergency-relief" element={<EmergencyReliefPage />} />
            <Route path="/services/others" element={<OthersPage />} />
            <Route path="/expenses/petty-cash" element={<PettyCashPage />} />
            <Route path="/expenses/maintenance" element={<MaintenancePage />} />
            <Route path="/expenses/development" element={<DevelopmentPage />} />
            <Route path="/expenses/new-assets" element={<NewAssetsPage />} />
            <Route path="/expenses/requests" element={<ExpenseRequestsPage />} />
            <Route path="/assets" element={<AssetsPage />} />
            <Route path="/assets/disposal" element={<DisposalPage />} />
            <Route path="/operations/facilities" element={<FacilitiesPage />} />
            <Route path="/operations/tasks" element={<TasksPage />} />
            <Route path="/website" element={<WebsitePage />} />
            <Route path="/tools/qr" element={<QrToolsPage />} />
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
