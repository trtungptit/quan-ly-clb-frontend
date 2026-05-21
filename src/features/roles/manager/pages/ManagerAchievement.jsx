import { useState, useEffect } from "react";


import { useAuth } from "../../../../context/AuthContext";
import { getAchievementsByMember } from "../../../../services/achievementService";
import "../../member/styles/member-achievement.css";
import "../../member/styles/member-activity-management.css";

const STATUS_LABELS = {
  active: "Đang hoạt động",
  deleted: "Đã xóa",
};

function ManagerAchievement() {
  const { currentUser } = useAuth();
  const memberId = currentUser?.memberId;

  const [achievements, setAchievements] = useState([]);

  useEffect(() => {
    let cancelled = false;

    async function loadAchievements() {
      if (!memberId) {
        setAchievements([]);
        return;
      }

      try {
        const data = await getAchievementsByMember(memberId);
        if (!cancelled) setAchievements(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Không thể tải thành tích quản lý:", error);
        if (!cancelled) setAchievements([]);
      }
    }

    loadAchievements();
    return () => { cancelled = true; };
  }, [memberId]);

  return (
    <main className="member-achievement-page" style={{ padding: "24px" }}>
          <div className="member-achievement-page__header" style={{ marginBottom: "24px" }}>
            <div>
              <h1 style={{ color: "#d81b60", margin: "0 0 8px 0" }}>Thành tích của tôi</h1>
              <p style={{ color: "#666", margin: 0 }}>Những thành tích bạn đạt được khi tham gia các chương trình của câu lạc bộ.</p>
            </div>
          </div>

          {achievements.length === 0 ? (
            <div className="act-empty">Bạn chưa có thành tích nào.</div>
          ) : (
            <div className="act-list" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))", gap: "20px" }}>
              {achievements.map(ach => (
                <div key={ach.achievementId} className="act-card" style={{ padding: "20px", border: "1px solid #ffebee", borderRadius: "8px", backgroundColor: "#fff" }}>
                  <div className="act-card__badges" style={{ marginBottom: "12px", display: "flex", gap: "8px" }}>
                    <span className="act-badge badge-program">
                      Thành tích
                    </span>
                    <span className="act-badge badge-pending">
                      {STATUS_LABELS[ach.status] || ach.status}
                    </span>
                  </div>

                  <h3 className="act-card__title" style={{ color: "#d81b60", margin: "0 0 12px 0", fontSize: "18px" }}>⭐ {ach.achievementName || ach.title}</h3>
                  <p className="act-card__organizer" style={{ fontSize: "14px", color: "#333", margin: "0 0 8px 0" }}>🏆 Chương trình: <b>{ach.programName || "---"}</b></p>
                  <p className="act-card__desc" style={{ marginTop: "12px", fontStyle: "italic", fontSize: "14px", color: "#666", lineHeight: "1.5" }}>
                    "{ach.description}"
                  </p>

                  <div className="act-card__details" style={{ marginTop: "20px", borderTop: "1px solid #eee", paddingTop: "12px" }}>
                    <div className="act-detail-item" style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                      <span className="act-detail-label" style={{ color: "#888" }}>📅 Ngày ghi nhận</span>
                      <span style={{ fontWeight: "500" }}>{ach.achievementDate || ach.awardDate || ach.createdDate || "---"}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
  );
}

export default ManagerAchievement;
