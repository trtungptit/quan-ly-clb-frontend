import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../../../context/AuthContext";
import { getActivities, createActivity, deleteActivity } from "../../../../services/activityService";
import { getGroups, getDepartments } from "../../../../services/unitService";
import { getManagedMembers } from "../../../../services/memberService";
import "../../member/styles/member-activity-management.css"; 

const STATUS_LABELS = {
  active: "Đang hoạt động",
  upcoming: "Sắp diễn ra",
  ongoing: "Đang diễn ra",
  finished: "Đã kết thúc",
  deleted: "Đã xóa"
};

function ManagerActivityManagement() {
  const { currentUser } = useAuth();
  const userId = currentUser?.userId;
  const role = currentUser?.role;

  const [activities, setActivities] = useState([]);
  const [groups, setGroups] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [managedUnit, setManagedUnit] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    activityName: "",
    description: "",
    startDate: "",
    endDate: "",
    registerDeadline: "",
    cancelDeadline: "",
    location: "",
    isLimited: false,
    maxParticipants: 0
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      // 1. Get managed members first to resolve unit if not present in currentUser
      const managedMembersData = userId ? await getManagedMembers(userId).catch(() => []) : [];
      
      const directManagedUnitId = currentUser?.managedUnitId || currentUser?.unitId || currentUser?.groupId || currentUser?.departmentId || null;
      const directManagedUnitType = currentUser?.managedUnitType || currentUser?.unitType || null;
      const unitFromManagedMembers = (Array.isArray(managedMembersData) ? managedMembersData : [])
        .find(m => m.unitId && (m.position === "leader" || m.position === "deputy" || m.memberUnitStatus === "active"));

      const nextUnitId = directManagedUnitId || unitFromManagedMembers?.unitId || null;
      const nextUnitType = (directManagedUnitType || unitFromManagedMembers?.unitType || "").toLowerCase();
      
      const resolvedUnit = nextUnitId ? { unitId: nextUnitId, unitType: nextUnitType } : null;
      setManagedUnit(resolvedUnit);

      // 2. Query activities based on resolved unitId or managerUserId
      let actData = [];
      if (nextUnitId) {
        actData = await getActivities({ unitId: nextUnitId });
      } else if (userId) {
        actData = await getActivities({ managerUserId: userId });
      }

      // 3. Fetch groups & departments
      const [groupsData, deptsData] = await Promise.all([
        getGroups(),
        getDepartments()
      ]);

      setActivities(Array.isArray(actData) ? actData : []);
      setGroups(Array.isArray(groupsData) ? groupsData : []);
      setDepartments(Array.isArray(deptsData) ? deptsData : []);
    } catch (err) {
      console.error("Lỗi tải thông tin hoạt động quản lý", err);
      setError("Không thể tải danh sách hoạt động từ máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const isGroupManager = managedUnit?.unitType === "group" || role === "group_leader" || role === "group_deputy";
  const isDeptManager = managedUnit?.unitType === "department" || managedUnit?.unitType === "ban" || role === "department_leader" || role === "department_deputy";
  const managedUnitId = managedUnit?.unitId || currentUser?.managedUnitId || currentUser?.unitId || currentUser?.groupId || currentUser?.departmentId || null;

  const getActivityUnitId = (a) => a?.unitId || a?.groupId || a?.departmentId;

  // Lọc hoạt động thuộc đúng nhóm/ban quản lý. Nhóm nào chỉ thấy hoạt động của nhóm đó.
  const managedActivities = useMemo(() => {
    return activities.filter(a => {
      if (a.status === "deleted") return false;
      if (!managedUnitId) return false;
      return String(getActivityUnitId(a)) === String(managedUnitId);
    });
  }, [activities, managedUnitId]);

  const getGroupName = (id) => groups.find(g => String(g.groupId || g.id) === String(id))?.groupName || "Unknown";
  const getDeptName = (id) => departments.find(d => String(d.departmentId || d.id) === String(id))?.departmentName || "Unknown";

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleCreateActivity = async (e) => {
    e.preventDefault();
    const { activityName, description, startDate, endDate, registerDeadline, cancelDeadline, location, isLimited, maxParticipants } = formData;

    if (!activityName || !startDate || !endDate || !registerDeadline) {
      alert("Vui lòng điền đầy đủ Tên hoạt động, Ngày bắt đầu, Ngày kết thúc và Hạn đăng ký.");
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      alert("Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.");
      return;
    }
    if (new Date(registerDeadline) > new Date(startDate)) {
      alert("Hạn đăng ký phải trước hoặc bằng ngày bắt đầu.");
      return;
    }
    if (cancelDeadline && new Date(cancelDeadline) > new Date(startDate)) {
      alert("Hạn hủy phải trước hoặc bằng ngày bắt đầu.");
      return;
    }
    if (isLimited && (!maxParticipants || Number(maxParticipants) <= 0)) {
      alert("Số lượng tham gia tối đa phải lớn hơn 0.");
      return;
    }

    if (!managedUnitId) {
      alert("Không xác định được nhóm/ban mà tài khoản quản lý đang phụ trách. Hãy kiểm tra tài khoản quản lý đã được gán làm trưởng/phó nhóm/ban chưa.");
      return;
    }

    const newActivity = {
      activityName,
      unitId: managedUnitId,
      managerUserId: userId,
      description,
      startDate,
      endDate,
      location,
      registrationDeadline: registerDeadline,
      cancellationDeadline: cancelDeadline || null,
      status: "active",
      // properties kept for safety and backward compatibility
      activityType: isGroupManager ? "group" : "department",
      groupId: isGroupManager ? managedUnitId : null,
      departmentId: isDeptManager ? managedUnitId : null,
      isLimited,
      maxParticipants: isLimited ? Number(maxParticipants) : null,
      createdBy: userId
    };

    try {
      await createActivity(newActivity);
      alert("Tạo hoạt động mới thành công!");
      setIsModalOpen(false);
      setFormData({
        activityName: "",
        description: "",
        startDate: "",
        endDate: "",
        registerDeadline: "",
        cancelDeadline: "",
        location: "",
        isLimited: false,
        maxParticipants: 0
      });
      await loadData();
    } catch (err) {
      alert("Tạo hoạt động thất bại: " + err.message);
    }
  };

  const handleDeleteActivity = async (actId) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa hoạt động này?")) {
      try {
        await deleteActivity(actId, userId);
        alert("Đã xóa hoạt động.");
        await loadData();
      } catch (err) {
        alert("Xóa hoạt động thất bại: " + err.message);
      }
    }
  };

  return (
    <main className="member-activity-page" style={{ padding: "24px" }}>
      <div className="act-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h1 style={{ color: "#d81b60" }}>Quản lý hoạt động {isGroupManager ? "nhóm" : "ban"}</h1>
          <p>Quản lý và tạo mới các sự kiện nội bộ của {isGroupManager ? "nhóm" : "ban"}</p>
        </div>
        <button className="act-btn-primary" onClick={() => setIsModalOpen(true)}>
          + Tạo hoạt động
        </button>
      </div>

      {error && <div style={{ color: "#d32f2f", backgroundColor: "#ffebee", padding: "12px", marginBottom: "16px", borderRadius: "4px" }}>{error}</div>}
      {loading && <div style={{ color: "#1976d2", padding: "12px" }}>Đang tải danh sách hoạt động...</div>}

      {!loading && managedActivities.length === 0 ? (
        <div className="act-empty">Không có hoạt động nào trong {isGroupManager ? "nhóm" : "ban"} của bạn.</div>
      ) : (
        <div className="act-list">
          {managedActivities.map(act => {
            const activityId = act.activityId || act.id;
            const activityName = act.activityName || act.name;
            const unitId = act.unitId || act.groupId || act.departmentId;
            const unitName = act.unitName || (isGroupManager ? getGroupName(unitId) : getDeptName(unitId));
            const unitType = act.unitType || act.activityType;

            return (
              <div key={activityId} className="act-card">
                <div className="act-card__badges">
                  <span className="act-badge badge-group">
                    {unitType === "group" || act.activityType === "group" ? "Nhóm" : "Ban"}
                  </span>
                  <span className="act-badge badge-pending">
                    {STATUS_LABELS[act.status] || act.status}
                  </span>
                </div>

                <h3 className="act-card__title" style={{ marginTop: "12px", color: "#333" }}>{activityName}</h3>
                <p className="act-card__organizer">
                  📍 {unitName}
                </p>
                <p className="act-card__desc">{act.description}</p>

                <div className="act-card__details" style={{ marginTop: "16px" }}>
                  <div className="act-detail-item">
                    <span className="act-detail-label">Thời gian:</span>
                    <span>{act.startDate} đến {act.endDate}</span>
                  </div>
                  <div className="act-detail-item">
                    <span className="act-detail-label">Hạn đăng ký:</span>
                    <span>{act.registerDeadline || act.registrationDeadline}</span>
                  </div>
                  {(act.cancelDeadline || act.cancellationDeadline) && (
                    <div className="act-detail-item">
                      <span className="act-detail-label">Hạn hủy:</span>
                      <span>{act.cancelDeadline || act.cancellationDeadline}</span>
                    </div>
                  )}
                  <div className="act-detail-item">
                    <span className="act-detail-label">Địa điểm:</span>
                    <span>{act.location || "Chưa cập nhật"}</span>
                  </div>
                  <div className="act-detail-item">
                    <span className="act-detail-label">Giới hạn:</span>
                    <span>{act.isLimited ? act.maxParticipants + " người" : "Không giới hạn"}</span>
                  </div>
                  <div className="act-detail-item">
                    <span className="act-detail-label">Ngày tạo:</span>
                    <span>{act.createdDate || act.createdAt}</span>
                  </div>
                </div>

                <div className="act-card__actions" style={{ marginTop: "16px", display: "flex", justifyContent: "flex-end" }}>
                  <button className="act-btn-outline" style={{ color: "#d32f2f", borderColor: "#d32f2f" }} onClick={() => handleDeleteActivity(activityId)}>
                    Xóa hoạt động
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isModalOpen && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }}>
          <div style={{ backgroundColor: "#fff", padding: "24px", borderRadius: "8px", width: "500px", maxHeight: "90vh", overflowY: "auto" }}>
            <h2 style={{ color: "#d81b60", marginBottom: "16px" }}>Tạo hoạt động mới</h2>
            <form onSubmit={handleCreateActivity} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <label style={{ display: "block", marginBottom: "4px" }}>Tên hoạt động *</label>
                <input type="text" name="activityName" value={formData.activityName} onChange={handleInputChange} style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }} required />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "4px" }}>Mô tả</label>
                <textarea name="description" value={formData.description} onChange={handleInputChange} style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }} />
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", marginBottom: "4px" }}>Ngày bắt đầu *</label>
                  <input type="date" name="startDate" value={formData.startDate} onChange={handleInputChange} style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }} required />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", marginBottom: "4px" }}>Ngày kết thúc *</label>
                  <input type="date" name="endDate" value={formData.endDate} onChange={handleInputChange} style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }} required />
                </div>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", marginBottom: "4px" }}>Hạn đăng ký *</label>
                  <input type="date" name="registerDeadline" value={formData.registerDeadline} onChange={handleInputChange} style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }} required />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", marginBottom: "4px" }}>Hạn hủy (tùy chọn)</label>
                  <input type="date" name="cancelDeadline" value={formData.cancelDeadline} onChange={handleInputChange} style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }} />
                </div>
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "4px" }}>Địa điểm</label>
                <input type="text" name="location" value={formData.location} onChange={handleInputChange} style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }} />
              </div>
              <div>
                <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <input type="checkbox" name="isLimited" checked={formData.isLimited} onChange={handleInputChange} />
                  Giới hạn số lượng tham gia
                </label>
              </div>
              {formData.isLimited && (
                <div>
                  <label style={{ display: "block", marginBottom: "4px" }}>Số lượng tối đa *</label>
                  <input type="number" name="maxParticipants" value={formData.maxParticipants} onChange={handleInputChange} style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }} min="1" required />
                </div>
              )}
              
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "16px" }}>
                <button type="button" className="act-btn-outline" onClick={() => setIsModalOpen(false)}>Hủy</button>
                <button type="submit" className="act-btn-primary">Tạo mới</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </main>
  );
}

export default ManagerActivityManagement;
