import { useState, useEffect } from "react";
import { useAuth } from "../../../../context/AuthContext";
import { getAchievementsByMember } from "../../../../services/achievementService";
import MemberActivityPoints from "../components/MemberActivityPoints";
import "../styles/member-achievement.css";

function MemberAchievement() {
  const { currentUser } = useAuth();
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadAchievements() {
      if (!currentUser?.memberId) {
        setAchievements([]);
        return;
      }

      try {
        setLoading(true);
        const myAchievements = await getAchievementsByMember(currentUser.memberId);
        if (!cancelled) setAchievements(Array.isArray(myAchievements) ? myAchievements : []);
      } catch (error) {
        console.error("Không thể tải thành tích cá nhân:", error);
        if (!cancelled) setAchievements([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAchievements();
    return () => { cancelled = true; };
  }, [currentUser?.memberId]);

  return (
    <main className="member-achievement-page" style={{ padding: "24px" }}>
      <div className="member-achievement-page__header">
        <div>
          <h1>Thành tích cá nhân</h1>
          <p>Xem các danh hiệu, chứng nhận bạn đã đạt được trong CLB</p>
        </div>
      </div>

      <div style={{ marginBottom: "24px", maxWidth: "420px" }}>
        <MemberActivityPoints />
      </div>

      {loading && <div style={{ color: "#1976d2", padding: "12px", marginTop: "16px" }}>Đang tải thành tích của bạn...</div>}

      {!loading && (
        <div className="act-card" style={{ marginTop: "24px" }}>
          <table className="custom-table" style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "#f9f9f9", textAlign: "left" }}>
                <th style={{ padding: "12px", borderBottom: "1px solid #eee" }}>Thành tích</th>
                <th style={{ padding: "12px", borderBottom: "1px solid #eee" }}>Mô tả</th>
                <th style={{ padding: "12px", borderBottom: "1px solid #eee" }}>Chương trình / Hoạt động</th>
                <th style={{ padding: "12px", borderBottom: "1px solid #eee" }}>Ngày ghi nhận</th>
                <th style={{ padding: "12px", borderBottom: "1px solid #eee" }}>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {achievements.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: "24px", textAlign: "center", color: "#666" }}>
                    Bạn chưa có thành tích nào.
                  </td>
                </tr>
              ) : (
                achievements.map((ach) => {
                  const achievementId = ach.achievementId || ach.id;
                  const title = ach.title || ach.achievementName;
                  const description = ach.description || "---";
                  const programName = ach.programName || ach.program?.name || "---";
                  const achievementDate = ach.achievementDate || ach.createdAt || ach.awardDate || ach.createdDate || "---";

                  return (
                    <tr key={achievementId}>
                      <td style={{ padding: "12px", borderBottom: "1px solid #eee", fontWeight: "500", color: "#d81b60" }}>
                        {title}
                      </td>
                      <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>
                        {description}
                      </td>
                      <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>
                        {programName}
                      </td>
                      <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>
                        {achievementDate}
                      </td>
                      <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>
                        <span className="act-badge badge-group" style={{ backgroundColor: "#e8f5e9", color: "#2e7d32" }}>Đã trao</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

export default MemberAchievement;
