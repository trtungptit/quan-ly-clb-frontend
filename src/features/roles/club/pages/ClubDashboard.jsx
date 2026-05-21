import { useState, useEffect } from "react";
import { useAuth } from "../../../../context/AuthContext";
import { getMembers } from "../../../../services/memberService";
import { getAccounts } from "../../../../services/accountService";
import { getGroups, getDepartments } from "../../../../services/unitService";
import { getAnnualPrograms } from "../../../../services/annualProgramService";
import { getProgramParticipations } from "../../../../services/programRegistrationService";
import { getMyNotifications } from "../../../../services/notificationService";
import { getAchievements } from "../../../../services/achievementService";
import "../../member/styles/member-activity-management.css";

function ClubDashboard() {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({
    members: 0, accounts: 0, groups: 0, departments: 0,
    programs: 0, pendingRegs: 0, unreadNotifs: 0, achievements: 0
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const [
          membersData,
          accountsData,
          groupsData,
          deptsData,
          programsData,
          programRegsData,
          notificationsData,
          achievementsData
        ] = await Promise.all([
          getMembers(),
          getAccounts(),
          getGroups(),
          getDepartments(),
          getAnnualPrograms(),
          getProgramParticipations(),
          currentUser?.memberId ? getMyNotifications(currentUser.memberId) : Promise.resolve([]),
          getAchievements()
        ]);

        setStats({
          members: membersData.filter(m => String(m.status).toLowerCase() === "active").length,
          accounts: accountsData.filter(a => String(a.status).toLowerCase() === "active").length,
          groups: groupsData.filter(g => String(g.status).toLowerCase() !== "deleted").length,
          departments: deptsData.filter(d => String(d.status).toLowerCase() !== "deleted").length,
          programs: programsData.filter(p => String(p.status).toLowerCase() === "active").length,
          pendingRegs: programRegsData.filter(r => String(r.status).toLowerCase() === "pending").length,
          unreadNotifs: notificationsData.filter(n => String(n.readStatus || n.status).toLowerCase() === "unread").length,
          achievements: achievementsData.filter(a => String(a.status).toLowerCase() !== "deleted").length
        });
      } catch (err) {
        console.error("Lỗi lấy thông tin thống kê dashboard", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [currentUser]);

  const cardItems = [
    { label: "Thành viên Active", value: stats.members },
    { label: "Tài khoản Active", value: stats.accounts },
    { label: "Số nhóm", value: stats.groups },
    { label: "Số ban", value: stats.departments },
    { label: "Chương trình Active", value: stats.programs },
    { label: "Đơn chờ duyệt", value: stats.pendingRegs },
    { label: "Phản hồi chưa đọc", value: stats.unreadNotifs },
    { label: "Thành tích đã cấp", value: stats.achievements },
  ];

  return (
    <main className="member-activity-page" style={{ padding: "24px", backgroundColor: "#f9fafb" }}>
          <div style={{ marginBottom: "28px" }}>
            <h1 style={{ color: "#d81b60", margin: "0 0 6px 0", fontSize: "24px" }}>Tổng quan Câu lạc bộ</h1>
            <p style={{ color: "#666", margin: 0, fontSize: "14px" }}>Thống kê nhanh các số liệu quan trọng của hệ thống</p>
          </div>

          {loading ? (
             <div style={{ color: "#1976d2", padding: "12px 0" }}>Đang tải số liệu thống kê...</div>
          ) : (
             <div style={{
               display: "grid",
               gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
               gap: "20px"
             }}>
               {cardItems.map((item, idx) => (
                 <div key={idx} style={{
                   backgroundColor: "#fff",
                   padding: "24px 20px",
                   borderRadius: "12px",
                   border: "1px solid #f0f0f0",
                   boxShadow: "0 2px 6px rgba(0,0,0,0.05)"
                 }}>
                   <div style={{ fontSize: "13px", color: "#888", fontWeight: "500", marginBottom: "10px", letterSpacing: "0.3px" }}>
                     {item.label}
                   </div>
                   <div style={{ fontSize: "36px", fontWeight: "700", color: "#d81b60", lineHeight: 1 }}>
                     {item.value}
                   </div>
                 </div>
               ))}
             </div>
          )}
        </main>
  );
}

export default ClubDashboard;
