import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../../../context/AuthContext";
import {
  getProgramParticipations,
  approveProgramRegistration,
  rejectProgramRegistration,
} from "../../../../services/programRegistrationService";
import { getAnnualPrograms } from "../../../../services/annualProgramService";
import { getMembers } from "../../../../services/memberService";
import { getAccounts } from "../../../../services/accountService";
import {
  getProgramAttendance,
  markProgramAttendance,
} from "../../../../services/attendanceService";
import "../../member/styles/member-activity-management.css";

const STATUS_LABELS = {
  pending: "Chờ duyệt",
  approved: "Đã duyệt",
  rejected: "Từ chối",
  cancelled: "Đã hủy",
  joined: "Đã tham gia",
};

function ClubProgramRegistrations() {
  const { currentUser } = useAuth();
  const userId = currentUser?.userId;

  const [registrations, setRegistrations] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [members, setMembers] = useState([]);
  const [userAccounts, setUserAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedProgramForRegs, setSelectedProgramForRegs] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");

  // Attendance modal
  const [attendanceModal, setAttendanceModal] = useState(null); // { program, list }
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [markingId, setMarkingId] = useState(null);

  const reload = async () => {
    try {
      setLoading(true);
      setError("");

      const [regsData, programsData, membersData, accountsData] =
        await Promise.all([
          getProgramParticipations(),
          getAnnualPrograms(),
          getMembers(),
          getAccounts(),
        ]);

      setRegistrations(regsData);
      setPrograms(programsData);
      setMembers(membersData);
      setUserAccounts(accountsData);
    } catch (err) {
      console.error("Lỗi tải thông tin duyệt chương trình", err);
      setError(err.message || "Không thể tải danh sách duyệt chương trình.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, []);

  const activePrograms = useMemo(() => {
    return programs
      .filter((p) => p.status !== "deleted")
      .sort(
        (a, b) =>
          new Date(b.createdDate || b.createdAt || 0) -
          new Date(a.createdDate || a.createdAt || 0)
      );
  }, [programs]);

  const getMemberName = (id) =>
    members.find((m) => String(m.memberId) === String(id))?.fullName ||
    "Unknown";

  const getApproverName = (uId) => {
    const acc = userAccounts.find((u) => String(u.userId) === String(uId));
    if (acc && acc.memberId) {
      return getMemberName(acc.memberId);
    }
    return acc ? acc.username : "Unknown";
  };

  const getProgramStats = (programId) => {
    const regs = registrations.filter(
      (r) => String(r.programId) === String(programId)
    );
    const pendingCount = regs.filter((r) => r.status === "pending").length;
    const participantsCount = regs.filter(
      (r) => r.status === "approved" || r.status === "joined"
    ).length;
    return { pendingCount, participantsCount };
  };

  const handleApprove = async (regId, program) => {
    const reg = registrations.find((r) => (r.participationId || r.id) === regId);
    if (!reg) return;

    if (program.isLimited) {
      const currentParticipants = registrations.filter(
        (r) =>
          String(r.programId) === String(program.programId) &&
          (r.status === "approved" || r.status === "joined")
      ).length;
      if (currentParticipants >= program.maxParticipants) {
        alert("Chương trình đã đạt đủ số lượng tham gia tối đa!");
        return;
      }
    }

    try {
      await approveProgramRegistration(regId);
      alert("Duyệt đăng ký thành công!");
      await reload();
    } catch (err) {
      alert("Duyệt thất bại: " + err.message);
    }
  };

  const handleReject = async (regId) => {
    try {
      await rejectProgramRegistration(regId);
      alert("Đã từ chối đăng ký!");
      await reload();
    } catch (err) {
      alert("Từ chối thất bại: " + err.message);
    }
  };

  const regsForSelectedProgram = useMemo(() => {
    if (!selectedProgramForRegs) return [];
    let list = registrations.filter(
      (r) => String(r.programId) === String(selectedProgramForRegs.programId)
    );
    if (filterStatus !== "all") {
      list = list.filter((r) => r.status === filterStatus);
    }
    return list.sort(
      (a, b) =>
        new Date(b.registerDate || b.createdAt || 0) -
        new Date(a.registerDate || a.createdAt || 0)
    );
  }, [registrations, selectedProgramForRegs, filterStatus]);

  // Mở modal điểm danh chương trình
  const openAttendanceModal = async (program) => {
    const programId = program.programId || program.id;
    setAttendanceLoading(true);
    setAttendanceModal({ program, list: [] });
    try {
      const data = await getProgramAttendance(programId);
      setAttendanceModal({
        program,
        list: Array.isArray(data) ? data : [],
      });
    } catch (err) {
      alert("Không thể tải danh sách điểm danh: " + err.message);
      setAttendanceModal(null);
    } finally {
      setAttendanceLoading(false);
    }
  };

  const handleMarkAttendance = async (memberId) => {
    if (!attendanceModal) return;
    const programId =
      attendanceModal.program.programId || attendanceModal.program.id;
    setMarkingId(memberId);
    try {
      await markProgramAttendance(programId, memberId, userId, true);
      alert("Điểm danh thành công +10 điểm");
      // Reload attendance list
      const data = await getProgramAttendance(programId);
      setAttendanceModal((prev) => ({
        ...prev,
        list: Array.isArray(data) ? data : [],
      }));
    } catch (err) {
      alert("Điểm danh thất bại: " + err.message);
    } finally {
      setMarkingId(null);
    }
  };

  return (
    <main className="member-activity-page" style={{ padding: "24px" }}>
      <div className="act-header">
        <h1 style={{ color: "#d81b60", marginBottom: "8px" }}>
          Duyệt đăng ký chương trình
        </h1>
        <p>Quản lý người tham gia các chương trình thường niên</p>
      </div>

      {error && (
        <div
          style={{
            color: "#d32f2f",
            backgroundColor: "#ffebee",
            padding: "12px",
            marginBottom: "16px",
            borderRadius: "4px",
          }}
        >
          {error}
        </div>
      )}
      {loading && (
        <div style={{ color: "#1976d2", padding: "12px" }}>
          Đang tải danh sách duyệt...
        </div>
      )}

      <div className="act-list">
        {!loading && activePrograms.length === 0 ? (
          <div className="act-empty">
            Không có chương trình thường niên nào đang hoạt động.
          </div>
        ) : (
          activePrograms.map((p) => {
            const { pendingCount, participantsCount } = getProgramStats(
              p.programId
            );
            return (
              <div
                key={p.programId}
                className="act-card"
                style={{ display: "flex", flexDirection: "column", gap: "12px" }}
              >
                <h3 style={{ color: "#333", margin: 0 }}>{p.programName}</h3>
                <div style={{ fontSize: "14px", color: "#666" }}>
                  <div style={{ marginTop: "4px" }}>
                    <b>Số đơn chờ duyệt:</b>{" "}
                    <span
                      style={{
                        color: pendingCount > 0 ? "#d32f2f" : "#666",
                      }}
                    >
                      {pendingCount}
                    </span>
                  </div>
                  <div style={{ marginTop: "4px" }}>
                    <b>Số người tham gia:</b>{" "}
                    {p.isLimited
                      ? `${participantsCount} / ${p.maxParticipants}`
                      : `${participantsCount} (Không giới hạn)`}
                  </div>
                  <div style={{ marginTop: "4px" }}>
                    <b>Hạn đăng ký:</b> {p.registerDeadline}
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    marginTop: "12px",
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    className="act-btn-primary"
                    onClick={() => {
                      setSelectedProgramForRegs(p);
                      setFilterStatus("all");
                    }}
                  >
                    Xem đơn
                  </button>
                  <button
                    className="act-btn-outline"
                    onClick={() => openAttendanceModal(p)}
                  >
                    Danh sách tham gia
                  </button>
                  <button
                    className="act-btn-cancel"
                    onClick={() => openAttendanceModal(p)}
                  >
                    Điểm danh
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Xem đơn */}
      {selectedProgramForRegs && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: "#fff",
              padding: "24px",
              borderRadius: "8px",
              width: "700px",
              maxHeight: "90vh",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
              }}
            >
              <h2 style={{ color: "#d81b60", margin: 0 }}>
                Đơn đăng ký - {selectedProgramForRegs.programName}
              </h2>
              <button
                onClick={() => setSelectedProgramForRegs(null)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "20px",
                  cursor: "pointer",
                  color: "#666",
                }}
              >
                &times;
              </button>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "16px",
              }}
            >
              <label style={{ fontWeight: "500", color: "#666" }}>
                Lọc trạng thái:
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{
                  padding: "8px 12px",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  outline: "none",
                }}
              >
                <option value="all">Tất cả</option>
                <option value="pending">Chờ duyệt</option>
                <option value="approved">Đã duyệt</option>
                <option value="rejected">Từ chối</option>
                <option value="cancelled">Đã hủy</option>
                <option value="joined">Đã tham gia</option>
              </select>
            </div>

            {regsForSelectedProgram.length === 0 ? (
              <div className="act-empty" style={{ margin: "20px 0" }}>
                Không có đơn đăng ký nào.
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                {regsForSelectedProgram.map((reg) => (
                  <div
                    key={reg.participationId || reg.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "16px",
                      border: "1px solid #ffebee",
                      borderRadius: "8px",
                      backgroundColor: "#fafafa",
                    }}
                  >
                    <div>
                      <h4
                        style={{
                          margin: "0 0 8px 0",
                          color: "#333",
                          fontSize: "16px",
                        }}
                      >
                        {getMemberName(reg.memberId)}
                      </h4>
                      <div
                        style={{
                          fontSize: "14px",
                          color: "#666",
                          display: "flex",
                          flexDirection: "column",
                          gap: "4px",
                        }}
                      >
                        <span>
                          Ngày đăng ký: {reg.registerDate || reg.createdAt}
                        </span>
                        {reg.approvedBy && reg.approvedDate && (
                          <span>
                            Duyệt/Từ chối lúc: {reg.approvedDate} (bởi:{" "}
                            {getApproverName(reg.approvedBy)})
                          </span>
                        )}
                      </div>
                      <span
                        className={`act-badge ${
                          reg.status === "pending"
                            ? "badge-pending"
                            : "badge-closed"
                        }`}
                        style={{ marginTop: "12px", display: "inline-block" }}
                      >
                        {STATUS_LABELS[reg.status]}
                      </span>
                    </div>

                    {reg.status === "pending" && (
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          className="act-btn-primary"
                          onClick={() =>
                            handleApprove(
                              reg.participationId || reg.id,
                              selectedProgramForRegs
                            )
                          }
                        >
                          Duyệt
                        </button>
                        <button
                          className="act-btn-outline"
                          onClick={() =>
                            handleReject(reg.participationId || reg.id)
                          }
                        >
                          Từ chối
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Điểm danh chương trình */}
      {attendanceModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: "#fff",
              padding: "24px",
              borderRadius: "8px",
              width: "700px",
              maxHeight: "90vh",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
                borderBottom: "1px solid #eee",
                paddingBottom: "12px",
              }}
            >
              <h3 style={{ color: "#d81b60", margin: 0 }}>
                Điểm danh chương trình –{" "}
                {attendanceModal.program.programName}
              </h3>
              <button
                onClick={() => setAttendanceModal(null)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "24px",
                  cursor: "pointer",
                  color: "#888",
                }}
              >
                &times;
              </button>
            </div>

            {attendanceLoading ? (
              <div
                style={{
                  padding: "24px",
                  textAlign: "center",
                  color: "#1976d2",
                }}
              >
                Đang tải danh sách...
              </div>
            ) : attendanceModal.list.length === 0 ? (
              <div
                style={{
                  padding: "24px",
                  textAlign: "center",
                  color: "#666",
                  fontSize: "15px",
                }}
              >
                Chưa có người tham gia được duyệt
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                {attendanceModal.list.map((item) => {
                  const memberId = item.memberId || item.member?.memberId;
                  const memberName =
                    item.memberName ||
                    item.fullName ||
                    item.member?.fullName ||
                    "Không rõ";
                  const email = item.email || item.member?.email || "";
                  const phone = item.phone || item.member?.phone || "";
                  const unitName =
                    item.unitName ||
                    item.groupName ||
                    item.member?.unitName ||
                    "";
                  const regStatus = item.registrationStatus || item.status || "";
                  const attended =
                    item.attended === true ||
                    String(item.status || "").toLowerCase() === "checked_in";
                  const checkedInAt = item.checkedInAt;

                  return (
                    <div
                      key={memberId}
                      style={{
                        border: attended
                          ? "1px solid #c8e6c9"
                          : "1px solid #fce4ec",
                        padding: "16px",
                        borderRadius: "8px",
                        backgroundColor: attended ? "#f1f8e9" : "#fff0f5",
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <h4
                          style={{
                            margin: 0,
                            color: attended ? "#2e7d32" : "#d81b60",
                          }}
                        >
                          {memberName}
                        </h4>
                        {attended ? (
                          <span
                            className="act-badge"
                            style={{
                              backgroundColor: "#e8f5e9",
                              color: "#2e7d32",
                              border: "1px solid #a5d6a7",
                            }}
                          >
                            ✓ Đã điểm danh
                          </span>
                        ) : (
                          <span className="act-badge badge-pending">
                            Chưa điểm danh
                          </span>
                        )}
                      </div>
                      <div
                        style={{
                          fontSize: "13px",
                          color: "#666",
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "4px 16px",
                        }}
                      >
                        {email && (
                          <span>
                            <b>Email:</b> {email}
                          </span>
                        )}
                        {phone && (
                          <span>
                            <b>SĐT:</b> {phone}
                          </span>
                        )}
                        {unitName && (
                          <span>
                            <b>Nhóm/Ban:</b> {unitName}
                          </span>
                        )}
                        {regStatus && (
                          <span>
                            <b>Trạng thái ĐK:</b> {regStatus}
                          </span>
                        )}
                        {checkedInAt && (
                          <span style={{ gridColumn: "1 / -1" }}>
                            <b>Thời gian điểm danh:</b> {checkedInAt}
                          </span>
                        )}
                      </div>
                      <div style={{ marginTop: "6px" }}>
                        {attended ? (
                          <button
                            className="act-btn-outline"
                            disabled
                            style={{
                              opacity: 0.5,
                              cursor: "not-allowed",
                              fontSize: "13px",
                              padding: "5px 14px",
                            }}
                          >
                            Đã điểm danh
                          </button>
                        ) : (
                          <button
                            className="act-btn-primary"
                            style={{ fontSize: "13px", padding: "5px 14px" }}
                            disabled={markingId === memberId}
                            onClick={() => handleMarkAttendance(memberId)}
                          >
                            {markingId === memberId
                              ? "Đang điểm danh..."
                              : "Điểm danh"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default ClubProgramRegistrations;
