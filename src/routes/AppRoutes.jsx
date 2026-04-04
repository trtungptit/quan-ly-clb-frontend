import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "../features/auth/pages/loginPage.jsx";
import MemberDashboard from "../features/roles/member/pages/MemberDashboard.jsx";
import ManagerDashboard from "../features/roles/manager/pages/ManagerDashboard.jsx";
import AdminDashboard from "../features/roles/admin/pages/AdminDashboard.jsx";
import MemberActivityManagement from "../features/roles/member/pages/MemberActivityManagement.jsx";
import MemberCLBManagement from "../features/roles/member/pages/MemberCLBManagement.jsx";
import MemberMessage from "../features/roles/member/pages/MemberMessage.jsx";
import MemberAchievement from "../features/roles/member/pages/MemberAchievement.jsx";
import MemberNotification from "../features/roles/member/pages/MemberNotification.jsx";
import MemberComplaint from "../features/roles/member/pages/MemberComplaint.jsx";
import MemberRegisterGroup from "../features/roles/member/pages/MemberRegisterGroup.jsx";
function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<LoginPage />} />

        <Route path="/member/dashboard" element={<MemberDashboard />} />
        <Route
          path="/member/activity-management"
          element={<MemberActivityManagement />}
        />
        <Route
          path="/member/clb-management"
          element={<MemberCLBManagement />}
        />
        <Route path="/member/notification" element={<MemberNotification />} />
        <Route
          path="/member/register-group"
          element={<MemberRegisterGroup />}
        />
        <Route path="/member/achievement" element={<MemberAchievement />} />
        <Route path="/member/message" element={<MemberMessage />} />
        <Route path="/member/complaint" element={<MemberComplaint />} />
        <Route path="/manager/dashboard" element={<ManagerDashboard />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
