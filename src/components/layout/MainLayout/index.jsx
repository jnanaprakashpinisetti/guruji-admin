import React from "react";
import { Outlet } from "react-router-dom";
import Header from "../Header";
import Sidebar from "../Sidebar";
export default function MainLayout({ children }) {
  return (
    <div className="soms-app-shell">
      <Sidebar />
      <div className="soms-app-main">
        <Header />
        <div className="soms-app-content">{children || <Outlet />}</div>
      </div>
    </div>
  );
}
