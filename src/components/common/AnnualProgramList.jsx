import { useState, useEffect } from "react";
import { getAnnualPrograms } from "../../services/annualProgramService";
import { getProgramParticipations, registerProgram, cancelProgramRegistration } from "../../services/programRegistrationService";
import "./common.css";

const STATUS_LABELS = {
  pending: "Chờ duyệt",
  approved: "Đã duyệt",
  rejected: "Từ chối",
  cancelled: "Đã hủy",
  joined: "Đã tham gia",
  active: "Đang mở",
  upcoming: "Sắp diễn ra",
  finished: "Đã kết thúc",
  deleted: "Đã xóa",
};

const PROGRAM_STATUS_BADGES = {
  active: "badge-pending",
  upcoming: "badge-group",
  finished: "badge-closed",
};

import { isPastDate } from "../../utils/dateUtils";

function isPast(dateStr) {
  return isPastDate(dateStr);
}

function ProgramCard({ program, participations, currentMemberReg, onRegister, onCancel }) {
  const regDeadlinePast = isPast(program.registerDeadline);

  // Hạn hủy: dùng cancelDeadline nếu có, fallback về registerDeadline
  const cancelDeadline = program.cancelDeadline || program.registerDeadline;
  const cancelDeadlinePast = isPast(cancelDeadline);

  const approvedOrJoinedCount = participations.filter(
    (p) => p.programId === program.programId && (p.status === "approved" || p.status === "joined")
  ).length;

  const isFull = program.isLimited && approvedOrJoinedCount >= program.maxParticipants;

  const isRegistered = !!currentMemberReg;
  const isCancelled = currentMemberReg?.status === "cancelled";

  const canRegister = (!isRegistered || isCancelled) &&
                      program.status === "active" &&
                      !regDeadlinePast &&
                      !isFull;

  // Chỉ cho hủy nếu status = pending và chưa quá cancelDeadline
  const canCancel = isRegistered &&
                    !isCancelled &&
                    currentMemberReg.status === "pending" &&
                    !cancelDeadlinePast;

  const isApprovedOrJoined = currentMemberReg?.status === "approved" || currentMemberReg?.status === "joined";

  return (
    <div className={`act-card ${program.status === "finished" || program.status === "deleted" ? "act-card--closed" : ""}`} style={{ padding: "20px", border: "1px solid #ffebee", borderRadius: "12px", backgroundColor: "#fff" }}>
      <div className="act-card__badges" style={{ marginBottom: "12px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <span className={`act-badge badge-program`}>
          Chương trình CLB
        </span>
        <span className={`act-badge ${PROGRAM_STATUS_BADGES[program.status] || "badge-closed"}`}>
          {STATUS_LABELS[program.status] || program.status}
        </span>
        
        {isRegistered && !isCancelled && (
          <span className={`act-badge ${currentMemberReg.status === 'pending' ? 'badge-pending' : 'badge-group'}`}>
            {STATUS_LABELS[currentMemberReg.status] || currentMemberReg.status}
          </span>
        )}
        {isCancelled && <span className="act-badge badge-cancelled">Đã hủy</span>}
      </div>

      <h3 className="act-card__title" style={{ color: "#d81b60", margin: "0 0 10px 0", fontSize: "18px" }}>{program.programName || program.name}</h3>
      <p className="act-card__desc" style={{ color: "#666", fontSize: "14px", margin: "0 0 16px 0", lineHeight: "1.5" }}>{program.description}</p>

      <div className="act-card__details" style={{ marginBottom: "20px" }}>
        <div className="act-detail-item" style={{ marginBottom: "8px", fontSize: "13px" }}>
          <span className="act-detail-label" style={{ color: "#888", width: "110px", display: "inline-block" }}>📅 Thời gian:</span>
          <span style={{ fontWeight: "500" }}>{program.startDate} – {program.endDate}</span>
        </div>
        <div className="act-detail-item" style={{ marginBottom: "8px", fontSize: "13px" }}>
          <span className="act-detail-label" style={{ color: "#888", width: "110px", display: "inline-block" }}>📍 Địa điểm:</span>
          <span style={{ fontWeight: "500" }}>{program.location}</span>
        </div>
        <div className="act-detail-item" style={{ marginBottom: "8px", fontSize: "13px" }}>
          <span className="act-detail-label" style={{ color: "#888", width: "110px", display: "inline-block" }}>⏰ Hạn đăng ký:</span>
          <span style={{ fontWeight: "500" }} className={regDeadlinePast ? "text-muted" : ""}>{program.registerDeadline}</span>
        </div>
        {program.isLimited && (
          <div className="act-detail-item" style={{ marginBottom: "8px", fontSize: "13px" }}>
            <span className="act-detail-label" style={{ color: "#888", width: "110px", display: "inline-block" }}>👥 Số lượng:</span>
            <span style={{ fontWeight: "500" }}>{approvedOrJoinedCount} / {program.maxParticipants} người đã duyệt</span>
          </div>
        )}
        {program.cancelDeadline && (
          <div className="act-detail-item" style={{ marginBottom: "8px", fontSize: "13px" }}>
            <span className="act-detail-label" style={{ color: "#888", width: "110px", display: "inline-block" }}>🚫 Hạn hủy:</span>
            <span style={{ fontWeight: "500", color: cancelDeadlinePast ? "#999" : "#e65100" }}>{program.cancelDeadline}</span>
          </div>
        )}
      </div>

      <div className="act-card__actions" style={{ borderTop: "1px solid #eee", paddingTop: "16px" }}>
        {canRegister && (
          <button className="act-btn-primary" onClick={() => onRegister(program)} style={{ width: "100%" }}>
            Đăng ký tham gia
          </button>
        )}
        {isRegistered && !isCancelled && (
          <button
            className="act-btn-cancel"
            onClick={() => onCancel(currentMemberReg.participationId)}
            disabled={!canCancel}
            style={{ width: "100%", opacity: !canCancel ? 0.6 : 1 }}
            title={!canCancel ? "Không thể hủy ở trạng thái này hoặc đã quá hạn" : ""}
          >
            {canCancel ? "Hủy đăng ký" : isApprovedOrJoined ? "Không thể hủy" : "Hết hạn hủy"}
          </button>
        )}
        {!canRegister && (!isRegistered || isCancelled) && (
          <div style={{ textAlign: "center", color: "#999", fontSize: "14px", padding: "8px", backgroundColor: "#f9f9f9", borderRadius: "8px" }}>
            {isFull ? "Đã đủ số lượng" : regDeadlinePast ? "Hết hạn đăng ký" : program.status === "finished" ? "Chương trình đã kết thúc" : "Không thể đăng ký"}
          </div>
        )}
      </div>
    </div>
  );
}

function AnnualProgramList({ currentUser }) {
  const memberId = currentUser?.memberId;

  const [annualPrograms, setAnnualPrograms] = useState([]);
  const [participations, setParticipations] = useState([]);

  const loadData = async () => {
    try {
      const [programData, participationData] = await Promise.all([
        getAnnualPrograms(),
        getProgramParticipations(),
      ]);
      setAnnualPrograms(Array.isArray(programData) ? programData : []);
      setParticipations(Array.isArray(participationData) ? participationData : []);
    } catch (error) {
      console.error("Không thể tải chương trình thường niên:", error);
      setAnnualPrograms([]);
      setParticipations([]);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getMemberParticipation = (programId) => {
    const regs = participations.filter(p => p.programId === programId && p.memberId === memberId);
    if (regs.length === 0) return null;
    return regs[regs.length - 1];
  };

  const handleRegister = async (program) => {
    if (!memberId) {
      alert("Không xác định được thành viên đang đăng nhập.");
      return;
    }
    if (!window.confirm(`Xác nhận đăng ký tham gia chương trình "${program.programName || program.name}"?`)) return;

    try {
      await registerProgram(program.programId, memberId);
      await loadData();
    } catch (error) {
      alert(error.message || "Không thể đăng ký chương trình.");
    }
  };

  const handleCancel = async (participationId) => {
    if (!window.confirm("Bạn có chắc chắn muốn hủy đăng ký chương trình này?")) return;

    try {
      await cancelProgramRegistration(participationId);
      await loadData();
    } catch (error) {
      alert(error.message || "Không thể hủy đăng ký chương trình.");
    }
  };

  const displayedPrograms = annualPrograms.filter(p => p.status !== "deleted");

  if (displayedPrograms.length === 0) {
    return <div className="act-empty">Hiện không có chương trình thường niên nào.</div>;
  }

  return (
    <div className="act-list" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))", gap: "20px" }}>
      {displayedPrograms.map(p => (
        <ProgramCard
          key={p.programId}
          program={p}
          participations={participations}
          currentMemberReg={getMemberParticipation(p.programId)}
          onRegister={handleRegister}
          onCancel={handleCancel}
        />
      ))}
    </div>
  );
}

export default AnnualProgramList;
