import React from "react";
import { Outlet } from "react-router-dom";
import Header from "../Header";
import Sidebar from "../Sidebar";
export default function MainLayout({ children }) {
  return (
    <div className="admin-app-shell">
      <Sidebar />
      <div className="admin-app-main">
        <Header />
        <div className="admin-app-content">{children || <Outlet />}</div>
      </div>
    </div>
  );
}
