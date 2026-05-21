import { useState, useEffect } from "react";
import {
  getMonthlyPoints,
  sendMonthlyWarning,
} from "../../../../services/activityPointService";
import {
  Trophy,
  Send,
  AlertCircle,
  CheckCircle2,
  X,
  Mail,
  MailX,
  Users,
} from "lucide-react";
import "../../member/styles/member-activity-management.css";

const MIN_POINTS = 10;

function ClubActivityPoints() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Warning send state
  const [sendingWarning, setSendingWarning] = useState(false);
  const [warningResult, setWarningResult] = useState(null); // { success, errorMsg, data }

  const loadPoints = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getMonthlyPoints(year, month);
      setPoints(
        Array.isArray(data) ? data : data?.content || data?.data || []
      );
    } catch (err) {
      setError("Không thể tải điểm hoạt động: " + (err.message || ""));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPoints();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, month]);

  const belowMinCount = points.filter(
    (p) => (p.totalPoints ?? p.points ?? p.point ?? 0) < MIN_POINTS
  ).length;

  const handleSendWarning = async () => {
    if (
      !window.confirm(
        `Bạn có chắc muốn gửi email cảnh báo cho các thành viên dưới ${MIN_POINTS} điểm trong tháng ${month}/${year} không?`
      )
    )
      return;

    try {
      setSendingWarning(true);
      setWarningResult(null);
      const response = await sendMonthlyWarning(year, month);
      // Refresh bảng điểm sau khi gửi
      await loadPoints();
      setWarningResult({ success: true, data: response });
    } catch (err) {
      setWarningResult({
        success: false,
        errorMsg: err.message || "Lỗi không xác định khi gửi cảnh báo.",
      });
    } finally {
      setSendingWarning(false);
    }
  };

  /* ────────────────────────────── helpers ────────────────────────────── */
  const safeNum = (v) => (typeof v === "number" ? v : v != null ? Number(v) : 0);

  const renderWarningResult = () => {
    if (!warningResult) return null;

    if (!warningResult.success) {
      return (
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "10px",
            padding: "14px 18px",
            borderRadius: "12px",
            marginBottom: "16px",
            background: "#ffebee",
            color: "#c62828",
            fontSize: "14px",
            fontWeight: 600,
            border: "1px solid #ffcdd2",
          }}
        >
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <div style={{ marginBottom: 4 }}>Lỗi khi gửi cảnh báo:</div>
            <div style={{ fontWeight: 400 }}>{warningResult.errorMsg}</div>
          </div>
          <button
            onClick={() => setWarningResult(null)}
            style={{
              marginLeft: "auto",
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#c62828",
              flexShrink: 0,
            }}
          >
            <X size={16} />
          </button>
        </div>
      );
    }

    // Success — parse response
    const d = warningResult.data || {};
    const totalChecked =
      safeNum(d.totalChecked) ||
      safeNum(d.checkedCount) ||
      safeNum(d.total) ||
      points.length;
    const belowCount =
      safeNum(d.belowMinCount) ||
      safeNum(d.belowCount) ||
      safeNum(d.warningCount) ||
      belowMinCount;
    const emailSentCount =
      safeNum(d.emailSentCount) ||
      safeNum(d.sentCount) ||
      safeNum(d.successCount);
    const skippedNoEmail =
      safeNum(d.skippedNoEmailCount) ||
      safeNum(d.skippedCount) ||
      safeNum(d.noEmailCount);
    const failedEmail =
      safeNum(d.failedEmailCount) ||
      safeNum(d.failedCount) ||
      safeNum(d.errorCount);

    const sentList = d.sentList || d.sent || d.successList || [];
    const skippedList = d.skippedList || d.skipped || d.noEmailList || [];
    const failedList = d.failedList || d.failed || d.errorList || [];

    return (
      <div
        style={{
          border: "1px solid #c8e6c9",
          borderRadius: "14px",
          marginBottom: "20px",
          overflow: "hidden",
          boxShadow: "0 2px 8px rgba(46,125,50,0.07)",
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "#e8f5e9",
            padding: "14px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "#2e7d32",
              fontWeight: 700,
              fontSize: "15px",
            }}
          >
            <CheckCircle2 size={18} />
            Kết quả gửi cảnh báo tháng {month}/{year}
          </div>
          <button
            onClick={() => setWarningResult(null)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#555",
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Stats */}
        <div
          style={{
            padding: "16px 20px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            gap: "12px",
          }}
        >
          {[
            {
              icon: <Users size={20} color="#1976d2" />,
              label: "Đã kiểm tra",
              value: totalChecked,
              color: "#1976d2",
              bg: "#e3f2fd",
            },
            {
              icon: <AlertCircle size={20} color="#d81b60" />,
              label: `Dưới ${MIN_POINTS} điểm`,
              value: belowCount,
              color: "#d81b60",
              bg: "#fce4ec",
            },
            {
              icon: <Mail size={20} color="#2e7d32" />,
              label: "Gửi email thành công",
              value: emailSentCount,
              color: "#2e7d32",
              bg: "#e8f5e9",
            },
            {
              icon: <MailX size={20} color="#e65100" />,
              label: "Không có email",
              value: skippedNoEmail,
              color: "#e65100",
              bg: "#fff3e0",
            },
            {
              icon: <AlertCircle size={20} color="#b71c1c" />,
              label: "Gửi lỗi",
              value: failedEmail,
              color: "#b71c1c",
              bg: "#ffebee",
            },
          ].map((stat, i) => (
            <div
              key={i}
              style={{
                background: stat.bg,
                borderRadius: "10px",
                padding: "12px 16px",
                display: "flex",
                flexDirection: "column",
                gap: "6px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                {stat.icon}
                <span style={{ fontSize: "12px", color: "#666", fontWeight: 600 }}>
                  {stat.label}
                </span>
              </div>
              <span
                style={{
                  fontSize: "22px",
                  fontWeight: 800,
                  color: stat.color,
                  lineHeight: 1,
                }}
              >
                {stat.value}
              </span>
            </div>
          ))}
        </div>

        {/* Sent list */}
        {sentList.length > 0 && (
          <div style={{ padding: "0 20px 16px" }}>
            <div
              style={{
                fontWeight: 700,
                color: "#2e7d32",
                marginBottom: "8px",
                fontSize: "14px",
              }}
            >
              ✅ Danh sách đã gửi email ({sentList.length})
            </div>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "13px",
              }}
            >
              <thead>
                <tr style={{ background: "#f1f8f2" }}>
                  <th
                    style={{
                      padding: "8px 12px",
                      textAlign: "left",
                      color: "#444",
                      borderBottom: "1px solid #c8e6c9",
                    }}
                  >
                    Tên
                  </th>
                  <th
                    style={{
                      padding: "8px 12px",
                      textAlign: "left",
                      color: "#444",
                      borderBottom: "1px solid #c8e6c9",
                    }}
                  >
                    Email
                  </th>
                  <th
                    style={{
                      padding: "8px 12px",
                      textAlign: "center",
                      color: "#444",
                      borderBottom: "1px solid #c8e6c9",
                    }}
                  >
                    Điểm
                  </th>
                </tr>
              </thead>
              <tbody>
                {sentList.map((s, i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#f9fdf9" }}>
                    <td style={{ padding: "8px 12px", borderBottom: "1px solid #e8f5e9" }}>
                      {s.memberName || s.fullName || s.name || "N/A"}
                    </td>
                    <td
                      style={{
                        padding: "8px 12px",
                        borderBottom: "1px solid #e8f5e9",
                        color: "#555",
                      }}
                    >
                      {s.email || "N/A"}
                    </td>
                    <td
                      style={{
                        padding: "8px 12px",
                        borderBottom: "1px solid #e8f5e9",
                        textAlign: "center",
                        fontWeight: 700,
                        color: "#d81b60",
                      }}
                    >
                      {s.totalPoints ?? s.points ?? s.point ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Skipped / Failed list */}
        {(skippedList.length > 0 || failedList.length > 0) && (
          <div style={{ padding: "0 20px 16px" }}>
            <div
              style={{
                fontWeight: 700,
                color: "#e65100",
                marginBottom: "8px",
                fontSize: "14px",
              }}
            >
              ⚠️ Danh sách không gửi được ({skippedList.length + failedList.length})
            </div>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "13px",
              }}
            >
              <thead>
                <tr style={{ background: "#fff8f0" }}>
                  <th
                    style={{
                      padding: "8px 12px",
                      textAlign: "left",
                      color: "#444",
                      borderBottom: "1px solid #ffe0b2",
                    }}
                  >
                    Tên
                  </th>
                  <th
                    style={{
                      padding: "8px 12px",
                      textAlign: "left",
                      color: "#444",
                      borderBottom: "1px solid #ffe0b2",
                    }}
                  >
                    Lý do
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  ...skippedList.map((s) => ({
                    ...s,
                    _reason: s.reason || "Không có địa chỉ email",
                  })),
                  ...failedList.map((s) => ({
                    ...s,
                    _reason: s.reason || s.error || "Lỗi khi gửi email",
                  })),
                ].map((s, i) => (
                  <tr key={i} style={{ background: i % 2 === 0 ? "#fff" : "#fffdf9" }}>
                    <td style={{ padding: "8px 12px", borderBottom: "1px solid #fff3e0" }}>
                      {s.memberName || s.fullName || s.name || "N/A"}
                    </td>
                    <td
                      style={{
                        padding: "8px 12px",
                        borderBottom: "1px solid #fff3e0",
                        color: "#b71c1c",
                        fontSize: "12px",
                      }}
                    >
                      {s._reason}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Simple success message when no detail lists */}
        {sentList.length === 0 &&
          skippedList.length === 0 &&
          failedList.length === 0 && (
            <div
              style={{
                padding: "0 20px 16px",
                fontSize: "14px",
                color: "#555",
              }}
            >
              Backend đã xử lý xong. Kiểm tra email của các thành viên dưới{" "}
              {MIN_POINTS} điểm.
            </div>
          )}
      </div>
    );
  };

  /* ──────────────────────────────── JSX ──────────────────────────────── */
  return (
    <main className="member-activity-page" style={{ padding: "24px" }}>
      {/* Page header */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "24px" }}>
        <Trophy size={28} style={{ color: "#d81b60" }} />
        <div>
          <h1 style={{ color: "#d81b60", margin: 0, fontSize: "26px", fontWeight: 800 }}>
            Điểm hoạt động tháng
          </h1>
          <p style={{ margin: 0, color: "#666", fontSize: "15px" }}>
            Theo dõi và quản lý điểm hoạt động của các thành viên
          </p>
        </div>
      </div>

      {/* Controls: tháng / năm / nút */}
      <div
        style={{
          display: "flex",
          gap: "12px",
          marginBottom: "20px",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <label style={{ fontWeight: 600, color: "#555" }}>Tháng:</label>
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            style={{
              padding: "8px 14px",
              borderRadius: "10px",
              border: "1px solid #e0e0e0",
              outline: "none",
            }}
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                Tháng {m}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <label style={{ fontWeight: 600, color: "#555" }}>Năm:</label>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            style={{
              padding: "8px 14px",
              borderRadius: "10px",
              border: "1px solid #e0e0e0",
              outline: "none",
            }}
          >
            {[2023, 2024, 2025, 2026, 2027].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <button
          className="act-btn-primary"
          style={{ padding: "8px 20px" }}
          onClick={loadPoints}
          disabled={loading}
        >
          {loading ? "Đang tải..." : "Tải dữ liệu"}
        </button>

        {/* ── Nút gửi cảnh báo ── */}
        <button
          className="act-btn-cancel"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "7px",
            padding: "8px 20px",
            fontWeight: 700,
          }}
          onClick={handleSendWarning}
          disabled={sendingWarning}
          title={
            belowMinCount === 0
              ? "Tất cả thành viên đã đạt điểm tối thiểu"
              : `Gửi email cảnh báo tới thành viên dưới ${MIN_POINTS} điểm`
          }
        >
          <Send size={15} />
          {sendingWarning ? "Đang gửi..." : "Gửi email cảnh báo điểm thấp"}
          {belowMinCount > 0 && !sendingWarning && (
            <span
              style={{
                background: "#d81b60",
                color: "#fff",
                borderRadius: "12px",
                padding: "1px 7px",
                fontSize: "11px",
                fontWeight: 800,
              }}
            >
              {belowMinCount}
            </span>
          )}
        </button>
      </div>

      {/* Kết quả gửi cảnh báo */}
      {renderWarningResult()}

      {/* Error block */}
      {error && (
        <div
          style={{
            background: "#ffebee",
            color: "#c62828",
            padding: "12px 16px",
            borderRadius: "10px",
            marginBottom: "16px",
          }}
        >
          {error}
        </div>
      )}

      {/* Bảng điểm */}
      {!loading && points.length === 0 ? (
        <div className="act-empty">
          Không có dữ liệu điểm tháng {month}/{year}.
        </div>
      ) : (
        <div className="act-card" style={{ padding: 0, overflow: "hidden" }}>
          {/* Summary bar */}
          <div
            style={{
              padding: "14px 24px",
              background: "#fff7f8",
              borderBottom: "1px solid #f3dfe3",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontWeight: 700, color: "#555" }}>
              {points.length} thành viên |{" "}
              <span style={{ color: "#d81b60" }}>{belowMinCount} người cần nhắc nhở</span>
            </span>
            <span style={{ fontSize: "13px", color: "#888" }}>
              Điểm tối thiểu: {MIN_POINTS} điểm/tháng
            </span>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#fdf0f3" }}>
                {["Thành viên", "Email", "Nhóm / Ban", "Điểm tháng", "Trạng thái"].map(
                  (h) => (
                    <th
                      key={h}
                      style={{
                        padding: "12px 16px",
                        textAlign:
                          h === "Điểm tháng" || h === "Trạng thái"
                            ? "center"
                            : "left",
                        fontWeight: 700,
                        color: "#555",
                        borderBottom: "1px solid #f3dfe3",
                      }}
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan="5"
                    style={{ padding: "24px", textAlign: "center", color: "#888" }}
                  >
                    Đang tải...
                  </td>
                </tr>
              ) : (
                points.map((item, idx) => {
                  const totalPts =
                    item.totalPoints ?? item.points ?? item.point ?? 0;
                  const isOk = totalPts >= MIN_POINTS;
                  return (
                    <tr
                      key={item.memberId || idx}
                      style={{ background: idx % 2 === 0 ? "#fff" : "#fffafb" }}
                    >
                      <td
                        style={{
                          padding: "12px 16px",
                          borderBottom: "1px solid #f7e8eb",
                          fontWeight: 600,
                          color: "#333",
                        }}
                      >
                        {item.memberName || item.fullName || "N/A"}
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          borderBottom: "1px solid #f7e8eb",
                          color: "#555",
                          fontSize: "14px",
                        }}
                      >
                        {item.email || "N/A"}
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          borderBottom: "1px solid #f7e8eb",
                          color: "#666",
                          fontSize: "14px",
                        }}
                      >
                        {item.unitName ||
                          item.groupName ||
                          item.departmentName ||
                          "N/A"}
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          borderBottom: "1px solid #f7e8eb",
                          textAlign: "center",
                        }}
                      >
                        <span
                          style={{
                            fontWeight: 800,
                            fontSize: "18px",
                            color: isOk ? "#2e7d32" : "#d81b60",
                          }}
                        >
                          {totalPts}
                        </span>
                      </td>
                      <td
                        style={{
                          padding: "12px 16px",
                          borderBottom: "1px solid #f7e8eb",
                          textAlign: "center",
                        }}
                      >
                        {isOk ? (
                          <span
                            className="act-badge badge-group"
                            style={{ background: "#e8f5e9", color: "#2e7d32" }}
                          >
                            Đạt
                          </span>
                        ) : (
                          <span className="act-badge badge-pending">
                            Cần nhắc nhở
                          </span>
                        )}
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

export default ClubActivityPoints;
