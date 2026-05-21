// ============================================================
// components/layout/MemberLayout.jsx
// Layout dùng chung cho tất cả route /member/*
// Render Sidebar + Topbar + <Outlet /> để tránh lặp code.
// Các page member không cần import Sidebar/Topbar nữa.
// ============================================================

import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import "../../features/roles/member/styles/member-dashboard.css";

function MemberLayout() {
  return (
    <div className="member-layout">
      <Sidebar />
      <div className="member-main">
        <Topbar />
        <Outlet />
      </div>
    </div>
  );
}

export default MemberLayout;
