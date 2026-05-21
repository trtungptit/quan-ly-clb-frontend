// ============================================================
// components/layout/ManagerLayout.jsx
// Layout dùng chung cho tất cả route /manager/*
// Render ManagerSidebar + Topbar + <Outlet />.
// ============================================================

import { Outlet } from "react-router-dom";
import ManagerSidebar from "./ManagerSidebar";
import Topbar from "./Topbar";
import "../../features/roles/member/styles/member-dashboard.css";

function ManagerLayout() {
  return (
    <div className="member-layout">
      <ManagerSidebar />
      <div className="member-main">
        <Topbar />
        <Outlet />
      </div>
    </div>
  );
}

export default ManagerLayout;
