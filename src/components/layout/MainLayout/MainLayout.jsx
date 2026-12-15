import React from "react";
import { Outlet } from "react-router-dom";
import Header from "../Header/Header.jsx";
import Sidebar from "../Sidebar/Sidebar.jsx";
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
