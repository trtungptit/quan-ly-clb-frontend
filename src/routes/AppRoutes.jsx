import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

// Auth and core
import LoginPage from "../features/auth/pages/loginPage.jsx";
import ForbiddenPage from "../features/auth/pages/ForbiddenPage.jsx";
import PrivateRoute from "../components/guards/PrivateRoute.jsx";

// Layouts
import MemberLayout from "../components/layout/MemberLayout.jsx";
import ManagerLayout from "../components/layout/ManagerLayout.jsx";
import ClubLeaderLayout from "../components/layout/ClubLeaderLayout.jsx";

// Constants
import { MEMBER_ROLES, MANAGER_ROLES, CLUB_LEADER_ROLES } from "../constants/roles.js";

// Member pages
import MemberDashboard from "../features/roles/member/pages/MemberDashboard.jsx";
import MemberActivityManagement from "../features/roles/member/pages/MemberActivityManagement.jsx";
import MemberNotification from "../features/roles/member/pages/MemberNotification.jsx";
import MemberRegisterGroup from "../features/roles/member/pages/MemberRegisterGroup.jsx";
import MemberAchievement from "../features/roles/member/pages/MemberAchievement.jsx";
import UnitChatPage from "../features/chat/UnitChatPage.jsx";
import MemberCLB from "../features/roles/member/pages/MemberCLB.jsx";
import MemberProfile from "../features/roles/member/pages/MemberProfile.jsx";
// Manager pages
import ManagerDashboard from "../features/roles/manager/pages/ManagerDashboard.jsx";
import ManagerUnitRegistrations from "../features/roles/manager/pages/ManagerUnitRegistrations.jsx";
import ManagerActivityManagement from "../features/roles/manager/pages/ManagerActivityManagement.jsx";
import ManagerActivityRegistrations from "../features/roles/manager/pages/ManagerActivityRegistrations.jsx";
import ManagerMembers from "../features/roles/manager/pages/ManagerMembers.jsx";
import ManagerAchievement from "../features/roles/manager/pages/ManagerAchievement.jsx";
import ManagerCLB from "../features/roles/manager/pages/ManagerCLB.jsx";
import ManagerNotifications from "../features/roles/manager/pages/ManagerNotifications.jsx";
import ManagerProfile from "../features/roles/manager/pages/ManagerProfile.jsx";

// Club pages
import ClubDashboard from "../features/roles/club/pages/ClubDashboard.jsx";
import ClubMembers from "../features/roles/club/pages/ClubMembers.jsx";
import ClubAccounts from "../features/roles/club/pages/ClubAccounts.jsx";
import ClubUnits from "../features/roles/club/pages/ClubUnits.jsx";
import ClubAnnualPrograms from "../features/roles/club/pages/ClubAnnualPrograms.jsx";
import ClubProgramRegistrations from "../features/roles/club/pages/ClubProgramRegistrations.jsx";
import ClubAchievements from "../features/roles/club/pages/ClubAchievements.jsx";
import ClubNotifications from "../features/roles/club/pages/ClubNotifications.jsx";
import ClubProfile from "../features/roles/club/pages/ClubProfile.jsx";
import ClubActivityPoints from "../features/roles/club/pages/ClubActivityPoints.jsx";


// Admin
import AdminDashboard from "../features/roles/admin/pages/AdminDashboard.jsx";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forbidden" element={<ForbiddenPage />} />


        {/* Member routes */}
        <Route path="/member" element={<Navigate to="/member/dashboard" replace />} />
        <Route element={<PrivateRoute allowedRoles={MEMBER_ROLES} />}>
          <Route element={<MemberLayout />}>
            <Route path="/member/dashboard" element={<MemberDashboard />} />
            <Route path="/member/activity-management" element={<MemberActivityManagement />} />
            <Route path="/member/notification" element={<MemberNotification />} />
            <Route path="/member/register-group" element={<MemberRegisterGroup />} />
            <Route path="/member/achievement" element={<MemberAchievement />} />
            <Route path="/member/message" element={<UnitChatPage />} />
            <Route path="/member/messages" element={<UnitChatPage />} />
            <Route path="/member/clb" element={<MemberCLB />} />
            <Route path="/member/profile" element={<MemberProfile />} />
            <Route path="/member/clb-management" element={<Navigate to="/member/clb" replace />} />
            <Route path="/member/clb-tracking" element={<Navigate to="/member/clb" replace />} />
            <Route path="/member/complaint" element={<Navigate to="/member/notification" replace />} />
          </Route>
        </Route>

        {/* Manager routes */}
        <Route path="/manager" element={<Navigate to="/manager/unit-registrations" replace />} />
        <Route element={<PrivateRoute allowedRoles={MANAGER_ROLES} />}>
          <Route element={<ManagerLayout />}>
            <Route path="/manager/dashboard" element={<ManagerDashboard />} />
            <Route path="/manager/unit-registrations" element={<ManagerUnitRegistrations />} />
            <Route path="/manager/activities" element={<ManagerActivityManagement />} />
            <Route path="/manager/activity-registrations" element={<ManagerActivityRegistrations />} />
            <Route path="/manager/members" element={<ManagerMembers />} />
            <Route path="/manager/achievements" element={<ManagerAchievement />} />
            <Route path="/manager/clb" element={<ManagerCLB />} />
            <Route path="/manager/notifications" element={<ManagerNotifications />} />
            <Route path="/manager/messages" element={<UnitChatPage />} />
            <Route path="/manager/profile" element={<ManagerProfile />} />
          </Route>
        </Route>

        {/* Club Leader routes */}
        <Route path="/club" element={<Navigate to="/club/dashboard" replace />} />
        <Route element={<PrivateRoute allowedRoles={CLUB_LEADER_ROLES} />}>
          <Route element={<ClubLeaderLayout />}>
            <Route path="/club/dashboard" element={<ClubDashboard />} />
            <Route path="/club/members" element={<ClubMembers />} />
            <Route path="/club/accounts" element={<ClubAccounts />} />
            <Route path="/club/units" element={<ClubUnits />} />
            <Route path="/club/annual-programs" element={<ClubAnnualPrograms />} />
            <Route path="/club/program-registrations" element={<ClubProgramRegistrations />} />
            <Route path="/club/achievements" element={<ClubAchievements />} />
            <Route path="/club/notifications" element={<ClubNotifications />} />
            <Route path="/club/messages" element={<UnitChatPage />} />
            <Route path="/club/activity-points" element={<ClubActivityPoints />} />
            <Route path="/club/profile" element={<ClubProfile />} />
          </Route>
        </Route>

        {/* Admin routes */}
        <Route element={<PrivateRoute allowedRoles={["admin"]} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
