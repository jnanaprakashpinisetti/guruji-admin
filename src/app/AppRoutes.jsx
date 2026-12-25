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
import DashboardPage from "../pages/Dashboard/DashboardPage";
import NotFoundPage from "../pages/misc/NotFoundPage";
import AdminPage from "../pages/Admin/AdminPage";
import DonationsPage from "../pages/Donations/DonationsPage";
import DonorHistoryPage from "../pages/DonorHistory/DonorHistoryPage";
import ApprovalsPage from "../pages/Approvals/ApprovalsPage";
import ReportsPage from "../pages/Reports/ReportsPage";
import LoginTrackerPage from "../pages/LoginTracker/LoginTrackerPage";
import EmployeesPage from "../pages/Employees/EmployeesPage";
import ExistingPage from "../pages/Existing/ExistingPage";
import SalariesPage from "../pages/Salaries/SalariesPage";
import LeavePage from "../pages/Leave/LeavePage";
import AttendancePage from "../pages/Attendance/AttendancePage";
import VolunteersPage from "../pages/Volunteers/VolunteersPage";
import DevoteesPage from "../pages/Devotees/DevoteesPage";
import VipDevoteesPage from "../pages/VipDevotees/VipDevoteesPage";
import StayingPage from "../pages/Staying/StayingPage";
import SarvaDarshanamPage from "../pages/SarvaDarshanam/SarvaDarshanamPage";
import SpecialDarshanamPage from "../pages/SpecialDarshanam/SpecialDarshanamPage";
import VipDarshanamPage from "../pages/VipDarshanam/VipDarshanamPage";
import MounaDarshanamPage from "../pages/MounaDarshanam/MounaDarshanamPage";
import LuckyDrawPage from "../pages/LuckyDraw/LuckyDraw";
import EventsPage from "../pages/Events/EventsPage";
import OldEventsPage from "../pages/OldEvents/OldEventsPage";
import AnnadanaPage from "../pages/Annadana/AnnadanaPage";
import EducationPage from "../pages/Education/EducationPage";
import GirlBabyPage from "../pages/GirlBaby/GirlBabyPage";
import SwargaPrapthiPage from "../pages/SwargaPrapthi/SwargaPrapthiPage";
import DivyangPage from "../pages/Divyang/DivyangPage";
import HealthCarePage from "../pages/HealthCare/HealthCarePage";
import EmergencyReliefPage from "../pages/EmergencyRelief/EmergencyReliefPage";
import OthersPage from "../pages/Others/OthersPage";
import PettyCashPage from "../pages/PettyCash/PettyCashPage";
import MaintenancePage from "../pages/Maintenance/MaintenancePage";
import DevelopmentPage from "../pages/Development/DevelopmentPage";
import NewAssetsPage from "../pages/NewAssets/NewAssetsPage";
import ExpenseRequestsPage from "../pages/ExpenseRequests/ExpenseRequestsPage";
import AssetsPage from "../pages/Assets/AssetsPage";
import DisposalPage from "../pages/Disposal/DisposalPage";
import FacilitiesPage from "../pages/Facilities/FacilitiesPage";
import TasksPage from "../pages/Tasks/TasksPage";
import WebsitePage from "../pages/Website/WebsitePage";
import QrToolsPage from "../pages/QrTools/QrToolsPage";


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
            <Route path="/staying" element={<StayingPage />} />
            <Route path="/darshana/sarva" element={<SarvaDarshanamPage />} />
            <Route path="/darshana/special" element={<SpecialDarshanamPage />} />
            <Route path="/darshana/vip" element={<VipDarshanamPage />} />
            <Route path="/darshana/mouna" element={<MounaDarshanamPage />} />
            <Route path="/darshana/lucky-draw" element={<LuckyDrawPage />} />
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
