import { useState, useEffect, useMemo, useRef } from "react";
import { useAuth } from "../../../../context/AuthContext";
import "../styles/member-activity-management.css";

const TYPE_LABELS = { group: "Hoạt động nhóm", department: "Hoạt động ban", ban: "Hoạt động ban" };
const TYPE_COLORS = { group: "badge-group", department: "badge-ban", ban: "badge-ban" };
const STATUS_LABELS = {
  pending: "Chờ duyệt",
  approved: "Đã duyệt",
  rejected: "Từ chối",
  cancelled: "Đã hủy",
  joined: "Đã tham gia",
};

import { isPastDate } from "../../../../utils/dateUtils";
import { getActivities, getActivitiesByMember } from "../../../../services/activityService";
import {
  createActivityRegistration,
  getActivityRegistrationsByMember,
  cancelActivityRegistration
} from "../../../../services/activityRegistrationService";
import { getGroups, getDepartments } from "../../../../services/unitService";
import { getMemberUnits } from "../../../../services/memberService";

function isPast(dateStr) {
  return isPastDate(dateStr);
}

function ActivityCard({ activity, registration, onRegister, onCancel, organizerName, currentParticipants }) {
  const activityName = activity.activityName || activity.name;
  const registerDeadline = activity.registerDeadline || activity.registrationDeadline;
  const cancelDeadline = activity.cancelDeadline || activity.cancellationDeadline;

  const regDeadlinePast   = isPast(registerDeadline);
  const cancelDeadlinePast = isPast(cancelDeadline);

  const isRegistered  = !!registration;
  const isCancelled   = registration?.status === "cancelled";
  
  const isFull = activity.isLimited && currentParticipants >= activity.maxParticipants;

  // Nút đăng ký hiển thị khi chưa đăng ký HOẶC đã đăng ký nhưng bị hủy
  const canRegister   = (!isRegistered || isCancelled) && activity.status !== "deleted" && activity.status !== "closed" && !regDeadlinePast && !isFull;
  
  // Nút hủy hiển thị khi đã đăng ký và trạng thái chưa bị hủy/từ chối/đã duyệt tham gia (nếu yêu cầu)
  const canCancel     = isRegistered && !isCancelled && !cancelDeadlinePast && registration.status !== "rejected";

  return (
    <div className={`act-card ${activity.status === "closed" || activity.status === "deleted" ? "act-card--closed" : ""}`}>
      <div className="act-card__badges">
        <span className={`act-badge ${TYPE_COLORS[activity.activityType || activity.unitType] || "badge-group"}`}>
          {TYPE_LABELS[activity.activityType || activity.unitType] || "Hoạt động"}
        </span>
        {activity.status === "closed" && <span className="act-badge badge-closed">Đã đóng</span>}
        {isRegistered && !isCancelled && (
          <span className={`act-badge ${registration.status === 'pending' ? 'badge-pending' : ''}`}>
            {STATUS_LABELS[registration.status] || registration.status}
          </span>
        )}
        {isCancelled && <span className="act-badge badge-cancelled">Đã hủy</span>}
        {isFull && !isRegistered && <span className="act-badge badge-cancelled">Đã đủ số lượng</span>}
      </div>

      <h3 className="act-card__title">{activityName}</h3>
      <p className="act-card__organizer">🏷 {organizerName}</p>
      <p className="act-card__desc">{activity.description}</p>

      <div className="act-card__details">
        <div className="act-detail-item">
          <span className="act-detail-label">📅 Thời gian</span>
          <span>{activity.startDate || activity.startTime} – {activity.endDate || activity.endTime}</span>
        </div>
        <div className="act-detail-item">
          <span className="act-detail-label">📍 Địa điểm</span>
          <span>{activity.location}</span>
        </div>
        <div className="act-detail-item">
          <span className="act-detail-label">⏰ Hạn đăng ký</span>
          <span className={regDeadlinePast ? "text-muted" : ""}>{registerDeadline}</span>
        </div>
        {cancelDeadline && (
          <div className="act-detail-item">
            <span className="act-detail-label">❌ Hạn hủy</span>
            <span className={cancelDeadlinePast ? "text-muted" : ""}>{cancelDeadline}</span>
          </div>
        )}
        {activity.isLimited && (
          <div className="act-detail-item">
            <span className="act-detail-label">👥 Số lượng</span>
            <span>{currentParticipants} / {activity.maxParticipants} người</span>
          </div>
        )}
      </div>

      <div className="act-card__actions">
        {canRegister && (
          <button className="act-btn-primary" onClick={() => onRegister(activity)}>
            Đăng ký tham gia
          </button>
        )}
        {isRegistered && !isCancelled && (
          <button
            className="act-btn-cancel"
            onClick={() => onCancel(registration.activityRegistrationId || registration.id)}
            disabled={!canCancel}
            title={!canCancel ? "Đã quá hạn hủy đăng ký" : ""}
          >
            {canCancel ? "Hủy đăng ký" : "Không thể hủy"}
          </button>
        )}
        {!canRegister && (!isRegistered || isCancelled) && (
          <span className="act-tag-disabled">
            {isFull ? "Đã đủ người" : activity.status === "closed" ? "Hoạt động đã đóng" : "Hết hạn đăng ký"}
          </span>
        )}
      </div>
    </div>
  );
}

function RegistrationModal({ isOpen, onClose, onSubmit, activityName }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const textareaRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setReason("");
      setError("");
      setTimeout(() => textareaRef.current?.focus(), 10);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError("Vui lòng nhập lý do tham gia");
      return;
    }
    
    setIsSubmitting(true);
    try {
      await onSubmit(reason);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" style={overlayStyle}>
      <div className="modal-content" style={contentStyle}>
        <h3 style={{ marginTop: 0, marginBottom: "8px" }}>Đăng ký tham gia</h3>
        <p style={{ fontSize: "14px", color: "#555", marginBottom: "16px" }}>
          Hoạt động: <strong>{activityName}</strong>
        </p>
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold" }}>
              Lý do tham gia <span style={{ color: "red" }}>*</span>
            </label>
            <textarea
              ref={textareaRef}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (e.target.value.trim()) setError("");
              }}
              rows={4}
              style={{
                width: "100%",
                padding: "8px",
                borderRadius: "4px",
                border: error ? "1px solid red" : "1px solid #ccc",
                resize: "vertical",
                boxSizing: "border-box",
                fontFamily: "inherit"
              }}
              placeholder="Nhập lý do bạn muốn tham gia hoạt động này..."
            />
            {error && <span style={{ color: "red", fontSize: "13px", marginTop: "4px", display: "block" }}>{error}</span>}
          </div>
          
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
            <button 
              type="button" 
              onClick={onClose}
              disabled={isSubmitting}
              className="act-btn-cancel"
              style={{ background: "#fff", border: "1px solid #ccc", color: "#333", padding: "8px 16px" }}
            >
              Hủy
            </button>
            <button 
              type="submit"
              disabled={isSubmitting}
              className="act-btn-primary"
              style={{ opacity: isSubmitting ? 0.7 : 1, padding: "8px 16px" }}
            >
              {isSubmitting ? "Đang xử lý..." : "Xác nhận"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const overlayStyle = {
  position: "fixed",
  top: 0, left: 0, right: 0, bottom: 0,
  backgroundColor: "rgba(0, 0, 0, 0.5)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1000
};

const contentStyle = {
  backgroundColor: "#fff",
  padding: "24px",
  borderRadius: "8px",
  width: "90%",
  maxWidth: "500px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
};

function MemberActivityManagement() {
  const { currentUser } = useAuth();
  const memberId = currentUser?.memberId;

  const [activities, setActivities] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [activeUnits, setActiveUnits] = useState([]);
  const [myUnitIds, setMyUnitIds] = useState([]);
  const [groups, setGroups] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedActivity, setSelectedActivity] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadData = async () => {
    if (!memberId) return;
    try {
      setLoading(true);
      setError("");

      // 1. Gọi GET /api/members/{memberId}/units để lấy danh sách unit của thành viên
      const memberUnitsData = await getMemberUnits(memberId).catch(() => []);
      const resolvedActiveUnits = (Array.isArray(memberUnitsData) ? memberUnitsData : []).filter(
        u => String(u.status || u.memberUnitStatus).toLowerCase() === "active"
      );
      
      const resolvedMyUnitIds = resolvedActiveUnits.map(u => String(u.unitId || u.id)).filter(Boolean);
      setActiveUnits(resolvedActiveUnits);
      setMyUnitIds(resolvedMyUnitIds);

      // 2. Ưu tiên gọi GET /api/activities?memberId={currentUser.memberId}
      let activitiesData = [];
      try {
        activitiesData = await getActivitiesByMember(memberId);
      } catch (err) {
        console.warn("Failed to get activities by memberId, falling back...", err);
        // Fallback: Gọi GET /api/activities
        activitiesData = await getActivities();
      }

      const [registrationsData, groupsData, departmentsData] = await Promise.all([
        getActivityRegistrationsByMember(memberId),
        getGroups(),
        getDepartments()
      ]);

      setActivities(Array.isArray(activitiesData) ? activitiesData : []);
      setRegistrations(Array.isArray(registrationsData) ? registrationsData : []);
      setGroups(Array.isArray(groupsData) ? groupsData : []);
      setDepartments(Array.isArray(departmentsData) ? departmentsData : []);

    } catch (err) {
      console.error("Tải thông tin hoạt động thất bại", err);
      setError(err.message || "Không thể tải danh sách hoạt động.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [memberId]);

  const getRegistration = (activityId) => {
    const regs = registrations.filter((r) => String(r.activityId) === String(activityId));
    if (regs.length === 0) return null;
    return regs[regs.length - 1]; // Lấy đơn mới nhất
  };

  const getParticipantCount = (activityId) => {
    const act = activities.find(a => String(a.activityId || a.id) === String(activityId));
    return act?.currentParticipants || act?.participantCount || 0;
  };

  const handleRegisterClick = (activity) => {
    const activityId = activity.activityId || activity.id;
    const currentReg = getRegistration(activityId);
    if (currentReg && currentReg.status !== "cancelled") {
      alert("Bạn đã đăng ký hoạt động này rồi.");
      return;
    }
    setSelectedActivity(activity);
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (reason) => {
    if (!selectedActivity || !memberId) return;

    try {
      const payload = {
        activityId: selectedActivity.activityId || selectedActivity.id,
        memberId: memberId,
        note: reason || ""
      };

      await createActivityRegistration(payload);
      setIsModalOpen(false);
      setSelectedActivity(null);
      alert("Đăng ký thành công!");
      await loadData();
    } catch (err) {
      alert("Đăng ký thất bại: " + err.message);
    }
  };

  const handleCancel = async (registrationId) => {
    if (window.confirm("Bạn có chắc chắn muốn hủy đăng ký?")) {
      try {
        await cancelActivityRegistration(registrationId);
        alert("Hủy đăng ký thành công!");
        await loadData();
      } catch (err) {
        alert("Hủy đăng ký thất bại: " + err.message);
      }
    }
  };

  const eligibleActivities = useMemo(() => {
    return activities.filter((a) => {
      if (a.status === "deleted") return false;

      const unitId = a.unitId || a.groupId || a.departmentId;
      const unitName = a.unitName;

      // Nếu có unitId, bắt buộc phải nằm trong danh sách unitId của thành viên
      if (unitId) {
        return myUnitIds.includes(String(unitId));
      }

      // Nếu không có unitId nhưng có unitName
      if (unitName) {
        const hasMatchingUnit = activeUnits.some(u => {
          const uName = u.unitName || u.name || u.groupName || u.departmentName;
          return String(uName).toLowerCase() === String(unitName).toLowerCase();
        });
        if (hasMatchingUnit) return true;

        if (String(unitName).toLowerCase().includes("câu lạc bộ") || String(unitName).toLowerCase().includes("clb")) {
          return activeUnits.some(u => {
            const uName = u.unitName || u.name || u.groupName || u.departmentName;
            return String(uName).toLowerCase().includes("câu lạc bộ") || String(uName).toLowerCase().includes("clb");
          });
        }
        return false;
      }

      // Không có unitId và unitName thì mặc định ẩn để an toàn
      return false;
    });
  }, [activities, myUnitIds, activeUnits]);

  const getOrganizerName = (activity) => {
    const unitType = String(activity.unitType || activity.activityType || "").toLowerCase();
    const unitId = activity.unitId || activity.groupId || activity.departmentId;
    const unitName = activity.unitName;

    if (unitName) return unitName;

    if (unitType === "group") {
      const g = groups.find(x => String(x.groupId || x.id || x.unitId) === String(unitId));
      return g ? g.groupName : "Nhóm";
    }
    if (unitType === "department" || unitType === "ban") {
      const d = departments.find(x => String(x.departmentId || x.id || x.unitId) === String(unitId));
      return d ? d.departmentName : "Ban";
    }
    return "Câu lạc bộ";
  };

  return (
    <main className="member-activity-page" style={{ padding: "24px" }}>
      <div className="member-activity-page__header">
        <div>
          <h1>Quản lý hoạt động</h1>
          <p>Xem danh sách hoạt động nội bộ nhóm/ban và đăng ký tham gia</p>
        </div>
      </div>

      {error && <div style={{ color: "#d32f2f", backgroundColor: "#ffebee", padding: "12px", marginBottom: "16px", borderRadius: "4px" }}>{error}</div>}
      {loading && <div style={{ color: "#1976d2", padding: "12px" }}>Đang tải danh sách hoạt động...</div>}

      {!loading && eligibleActivities.length === 0 ? (
        <div className="act-empty">Chưa có hoạt động nào</div>
      ) : (
        <div className="act-list">
          {eligibleActivities.map((a) => {
            const aId = a.activityId || a.id;
            return (
              <ActivityCard
                key={aId}
                activity={a}
                registration={getRegistration(aId)}
                onRegister={handleRegisterClick}
                onCancel={handleCancel}
                organizerName={getOrganizerName(a)}
                currentParticipants={getParticipantCount(aId)}
              />
            );
          })}
        </div>
      )}

      <RegistrationModal 
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedActivity(null);
        }}
        onSubmit={handleModalSubmit}
        activityName={selectedActivity?.activityName || selectedActivity?.name || ""}
      />
    </main>
  );
}

export default MemberActivityManagement;
