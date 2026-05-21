import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getCheckInSession, submitCheckIn } from "../../services/checkInService";
import "./checkin.css";

function CheckInPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [checkInStatus, setCheckInStatus] = useState(null); // null | "success" | "duplicate" | "error"
  const [checkInMessage, setCheckInMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadSession = async () => {
      try {
        setLoading(true);
        const data = await getCheckInSession(token);
        setSession(data);
      } catch (err) {
        setError("QR điểm danh không hợp lệ hoặc đã hết hạn.");
        console.error("Lỗi tải phiên điểm danh:", err);
      } finally {
        setLoading(false);
      }
    };
    if (token) loadSession();
  }, [token]);

  const handleCheckIn = async () => {
    if (!currentUser) return;
    const memberId = currentUser.memberId || null;
    const userId = currentUser.userId || null;

    if (!memberId && !userId) {
      setError("Không tìm thấy thông tin tài khoản để điểm danh.");
      return;
    }

    try {
      setSubmitting(true);
      const result = await submitCheckIn(token, { memberId, userId });
      const points = result?.pointsEarned || result?.points || 1;
      setCheckInStatus("success");
      setCheckInMessage(`Điểm danh thành công! +${points} điểm hoạt động`);
    } catch (err) {
      const msg = err.message || "";
      if (msg.includes("đã điểm danh") || msg.includes("already") || msg.includes("duplicate")) {
        setCheckInStatus("duplicate");
        setCheckInMessage("Bạn đã điểm danh trước đó.");
      } else {
        setCheckInStatus("error");
        setCheckInMessage("Điểm danh thất bại: " + msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="checkin-page">
        <div className="checkin-card">
          <div className="checkin-loading">Đang tải thông tin điểm danh...</div>
        </div>
      </div>
    );
  }

  if (error && !session) {
    return (
      <div className="checkin-page">
        <div className="checkin-card">
          <div className="checkin-icon checkin-icon--error">✗</div>
          <h2 className="checkin-title">QR không hợp lệ</h2>
          <p className="checkin-desc checkin-error">{error}</p>
          <button className="checkin-btn" onClick={() => navigate("/login")}>Về trang chủ</button>
        </div>
      </div>
    );
  }

  const sessionName = session?.activityName || session?.programName || session?.name || "Sự kiện";
  const sessionDate = session?.activityDate || session?.programDate || session?.date || "";
  const expiresAt = session?.expiresAt || session?.expiredAt || "";

  if (!currentUser) {
    return (
      <div className="checkin-page">
        <div className="checkin-card">
          <div className="checkin-icon">📋</div>
          <h2 className="checkin-title">Điểm danh: {sessionName}</h2>
          {sessionDate && <p className="checkin-desc">Ngày: <strong>{sessionDate}</strong></p>}
          {expiresAt && <p className="checkin-desc">Hết hạn lúc: <strong>{new Date(expiresAt).toLocaleString("vi-VN")}</strong></p>}
          <p className="checkin-desc checkin-warning">Vui lòng đăng nhập để điểm danh.</p>
          <button
            className="checkin-btn"
            onClick={() => navigate(`/login?redirect=/check-in/${token}`)}
          >
            Đăng nhập để điểm danh
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkin-page">
      <div className="checkin-card">
        {checkInStatus === null ? (
          <>
            <div className="checkin-icon">📋</div>
            <h2 className="checkin-title">{sessionName}</h2>
            {sessionDate && <p className="checkin-desc">Ngày: <strong>{sessionDate}</strong></p>}
            {expiresAt && <p className="checkin-desc">Hết hạn lúc: <strong>{new Date(expiresAt).toLocaleString("vi-VN")}</strong></p>}
            <p className="checkin-user">
              Điểm danh với tài khoản: <strong>{currentUser.username || currentUser.fullName}</strong>
            </p>
            <button
              className="checkin-btn checkin-btn--primary"
              onClick={handleCheckIn}
              disabled={submitting}
            >
              {submitting ? "Đang xử lý..." : "✔ Điểm danh"}
            </button>
          </>
        ) : checkInStatus === "success" ? (
          <>
            <div className="checkin-icon checkin-icon--success">✔</div>
            <h2 className="checkin-title" style={{ color: "#2e7d32" }}>{checkInMessage}</h2>
            <p className="checkin-desc">Kết quả điểm danh đã được ghi nhận.</p>
            <button className="checkin-btn" onClick={() => navigate("/member/dashboard")}>Về trang chính</button>
          </>
        ) : checkInStatus === "duplicate" ? (
          <>
            <div className="checkin-icon checkin-icon--warn">ℹ</div>
            <h2 className="checkin-title" style={{ color: "#e65100" }}>{checkInMessage}</h2>
            <button className="checkin-btn" onClick={() => navigate("/member/dashboard")}>Về trang chính</button>
          </>
        ) : (
          <>
            <div className="checkin-icon checkin-icon--error">✗</div>
            <h2 className="checkin-title" style={{ color: "#c62828" }}>{checkInMessage}</h2>
            <button className="checkin-btn checkin-btn--primary" onClick={() => setCheckInStatus(null)}>Thử lại</button>
          </>
        )}
      </div>
    </div>
  );
}

export default CheckInPage;
