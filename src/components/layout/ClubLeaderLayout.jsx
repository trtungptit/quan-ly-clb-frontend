// ============================================================
// components/layout/ClubLeaderLayout.jsx
// Layout dùng chung cho tất cả route /club/*
// Render ClubLeaderSidebar + Topbar + <Outlet />.
// ============================================================

import { Outlet } from "react-router-dom";
import ClubLeaderSidebar from "./ClubLeaderSidebar";
import Topbar from "./Topbar";
import "../../features/roles/member/styles/member-dashboard.css";

function ClubLeaderLayout() {
  return (
    <div className="member-layout">
      <ClubLeaderSidebar />
      <div className="member-main">
        <Topbar />
        <Outlet />
      </div>
    </div>
  );
}

export default ClubLeaderLayout;
