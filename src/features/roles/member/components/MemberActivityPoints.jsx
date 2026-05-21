import { useState, useEffect } from "react";
import { useAuth } from "../../../../context/AuthContext";
import { getMemberMonthlyPoints } from "../../../../services/activityPointService";
import { AlertCircle, Star } from "lucide-react";

const MIN_POINTS = 10;

function MemberActivityPoints() {
  const { currentUser } = useAuth();
  const memberId = currentUser?.memberId;

  const now = new Date();
  const [year] = useState(now.getFullYear());
  const [month] = useState(now.getMonth() + 1);
  const [points, setPoints] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!memberId) return;
    const fetchPoints = async () => {
      try {
        setLoading(true);
        const data = await getMemberMonthlyPoints(memberId, year, month);
        const total = data?.totalPoints ?? data?.points ?? data?.point ?? 0;
        setPoints(total);
      } catch (err) {
        console.error("Không thể tải điểm hoạt động:", err);
        setPoints(0);
      } finally {
        setLoading(false);
      }
    };
    fetchPoints();
  }, [memberId, year, month]);

  if (!memberId) return null;

  return (
    <div style={{
      background: "linear-gradient(135deg, #fff0f5, #ffe4ef)",
      border: "1px solid #fce0e4",
      borderRadius: "20px",
      padding: "20px 24px",
      display: "flex",
      flexDirection: "column",
      gap: "12px",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <Star size={20} style={{ color: "#d81b60" }} />
        <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "#d81b60" }}>
          Điểm hoạt động tháng {month}/{year}
        </h3>
      </div>

      {loading ? (
        <div style={{ fontSize: "14px", color: "#888" }}>Đang tải điểm...</div>
      ) : (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span style={{
              fontSize: "42px",
              fontWeight: 900,
              color: points >= MIN_POINTS ? "#2e7d32" : "#d81b60",
              lineHeight: 1,
            }}>
              {points}
            </span>
            <span style={{ fontSize: "15px", color: "#888" }}>điểm</span>
          </div>

          {points < MIN_POINTS && (
            <div style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "8px",
              background: "#fff3e0",
              borderRadius: "10px",
              padding: "10px 14px",
              color: "#e65100",
              fontSize: "13px",
              fontWeight: 500,
            }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: "1px" }} />
              <span>Bạn cần tham gia thêm hoạt động để đạt tối thiểu {MIN_POINTS} điểm/tháng.</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default MemberActivityPoints;
