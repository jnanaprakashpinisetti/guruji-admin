import React, { Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Loader } from "../components/componentRegistry";
import ProtectedRoute from "../authorization/ProtectedRoute/ProtectedRoute";
import { PublicRoutes } from "../routes/PublicRoutes";
import { PrivateRoutes } from "../routes/PrivateRoutes";
import Login from "../features/auth/pages/Login";
import ForgotPassword from "../features/auth/pages/ForgotPassword";
import ResetPassword from "../features/auth/pages/ResetPassword";
import DashboardPage from "../features/dashboard/pages/DashboardPage";
import NotFoundPage from "../features/misc/pages/NotFoundPage";
import AdminPage from "../features/placeholders/pages/AdminPage";
import DonationsPage from "../features/placeholders/pages/DonationsPage";
import DonorHistoryPage from "../features/placeholders/pages/DonorHistoryPage";
import ApprovalsPage from "../features/placeholders/pages/ApprovalsPage";
import ReportsPage from "../features/placeholders/pages/ReportsPage";
import LoginTrackerPage from "../features/placeholders/pages/LoginTrackerPage";
import EmployeesPage from "../features/placeholders/pages/EmployeesPage";
import ExistingPage from "../features/placeholders/pages/ExistingPage";
import SalariesPage from "../features/placeholders/pages/SalariesPage";
import LeavePage from "../features/placeholders/pages/LeavePage";
import AttendancePage from "../features/placeholders/pages/AttendancePage";
import VolunteersPage from "../features/placeholders/pages/VolunteersPage";
import DevoteesPage from "../features/placeholders/pages/DevoteesPage";
import VipDevoteesPage from "../features/placeholders/pages/VipDevoteesPage";
import SarvaDarshanamPage from "../features/placeholders/pages/SarvaDarshanamPage";
import SpecialDarshanamPage from "../features/placeholders/pages/SpecialDarshanamPage";
import VipDarshanamPage from "../features/placeholders/pages/VipDarshanamPage";
import MounaDarshanamPage from "../features/placeholders/pages/MounaDarshanamPage";
import EventsPage from "../features/placeholders/pages/EventsPage";
import OldEventsPage from "../features/placeholders/pages/OldEventsPage";
import AnnadanaPage from "../features/placeholders/pages/AnnadanaPage";
import EducationPage from "../features/placeholders/pages/EducationPage";
import GirlBabyPage from "../features/placeholders/pages/GirlBabyPage";
import SwargaPrapthiPage from "../features/placeholders/pages/SwargaPrapthiPage";
import DivyangPage from "../features/placeholders/pages/DivyangPage";
import HealthCarePage from "../features/placeholders/pages/HealthCarePage";
import EmergencyReliefPage from "../features/placeholders/pages/EmergencyReliefPage";
import OthersPage from "../features/placeholders/pages/OthersPage";
import PettyCashPage from "../features/placeholders/pages/PettyCashPage";
import MaintenancePage from "../features/placeholders/pages/MaintenancePage";
import DevelopmentPage from "../features/placeholders/pages/DevelopmentPage";
import NewAssetsPage from "../features/placeholders/pages/NewAssetsPage";
import ExpenseRequestsPage from "../features/placeholders/pages/ExpenseRequestsPage";
import AssetsPage from "../features/placeholders/pages/AssetsPage";
import DisposalPage from "../features/placeholders/pages/DisposalPage";
import FacilitiesPage from "../features/placeholders/pages/FacilitiesPage";
import TasksPage from "../features/placeholders/pages/TasksPage";
import WebsitePage from "../features/placeholders/pages/WebsitePage";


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
