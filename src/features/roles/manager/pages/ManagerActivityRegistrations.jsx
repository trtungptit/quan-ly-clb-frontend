import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../../../context/AuthContext";
import "../../member/styles/member-activity-management.css";
import { getActivities } from "../../../../services/activityService";
import {
  getActivityRegistrations,
  updateActivityRegistrationStatus,
} from "../../../../services/activityRegistrationService";
import { getManagedMembers } from "../../../../services/memberService";
import {
  getActivityAttendance,
  markActivityAttendance,
} from "../../../../services/attendanceService";

function ManagerActivityRegistrations() {
  const { currentUser } = useAuth();
  const userId = currentUser?.userId;
  const role = currentUser?.role;

  const [activities, setActivities] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [managedUnitId, setManagedUnitId] = useState(
    currentUser?.managedUnitId || currentUser?.unitId || null
  );
  const [managedUnitType, setManagedUnitType] = useState(
    (currentUser?.managedUnitType || currentUser?.unitType || "").toLowerCase()
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Modal state
  const [selectedActivityForPending, setSelectedActivityForPending] = useState(null);
  // Attendance modal (shared by "Danh sách tham gia" and "Điểm danh")
  const [attendanceModal, setAttendanceModal] = useState(null); // { activity, list }
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [markingId, setMarkingId] = useState(null); // memberId being marked

  const isGroupManager =
    managedUnitType === "group" ||
    role === "group_leader" ||
    role === "group_deputy";

  const loadData = async () => {
    if (!userId) return;
    try {
      setLoading(true);
      setError("");

      let currentUnitId = managedUnitId;
      let currentUnitType = managedUnitType;
      if (!currentUnitId) {
        try {
          const managedMembers = await getManagedMembers(userId);
          const firstMemberWithUnit = managedMembers.find(
            (m) => m.unitId || m.groupId || m.departmentId
          );
          if (firstMemberWithUnit) {
            currentUnitId =
              firstMemberWithUnit.unitId ||
              firstMemberWithUnit.groupId ||
              firstMemberWithUnit.departmentId;
            currentUnitType = String(
              firstMemberWithUnit.unitType || ""
            ).toLowerCase();
            setManagedUnitId(currentUnitId);
            setManagedUnitType(currentUnitType);
          }
        } catch (unitErr) {
          console.warn("Không tìm thấy đơn vị quản lý từ members", unitErr);
        }
      }

      const [activitiesData, registrationsData] = await Promise.all([
        currentUnitId
          ? getActivities({ unitId: currentUnitId })
          : getActivities({ managerUserId: userId }),
        currentUnitId
          ? getActivityRegistrations({ unitId: currentUnitId })
          : getActivityRegistrations({ managerUserId: userId }),
      ]);

      setActivities(activitiesData || []);
      setRegistrations(registrationsData || []);
    } catch (err) {
      console.error("Lỗi tải thông tin duyệt hoạt động", err);
      setError(err.message || "Không thể tải danh sách duyệt hoạt động.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [userId, managedUnitId]); // eslint-disable-line react-hooks/exhaustive-deps

  const managedActivities = useMemo(() => {
    return activities.filter((a) => {
      if (a.status === "deleted") return false;
      const actUnitId = a.unitId || a.groupId || a.departmentId;
      if (managedUnitId) {
        return String(actUnitId) === String(managedUnitId);
      }
      return true;
    });
  }, [activities, managedUnitId]);

  const statsByActivity = useMemo(() => {
    const stats = {};
    managedActivities.forEach((act) => {
      const actId = act.activityId || act.id;
      stats[String(actId)] = {
        pendingCount: 0,
        approvedCount: 0,
        pendingList: [],
        approvedList: [],
      };
    });

    registrations.forEach((reg) => {
      const actId =
        reg.activityId || reg.activity?.activityId || reg.activity?.id;
      const status = String(reg.status || "").toLowerCase();

      if (stats[String(actId)]) {
        if (status === "pending") {
          stats[String(actId)].pendingCount += 1;
          stats[String(actId)].pendingList.push(reg);
        } else if (status === "approved" || status === "joined") {
          stats[String(actId)].approvedCount += 1;
          stats[String(actId)].approvedList.push(reg);
        }
      }
    });

    return stats;
  }, [managedActivities, registrations]);

  const handleApprove = async (regId) => {
    try {
      await updateActivityRegistrationStatus(regId, "approved");
      alert("Duyệt đơn thành công!");
      await loadData();
    } catch (err) {
      alert("Không thể duyệt đơn: " + err.message);
    }
  };

  const handleReject = async (regId) => {
    try {
      await updateActivityRegistrationStatus(regId, "rejected");
      alert("Đã từ chối đơn!");
      await loadData();
    } catch (err) {
      alert("Không thể từ chối đơn: " + err.message);
    }
  };

  // Mở modal điểm danh và load dữ liệu attendance từ API
  const openAttendanceModal = async (act) => {
    const activityId = act.activityId || act.id;
    setAttendanceLoading(true);
    setAttendanceModal({ activity: act, list: [] });
    try {
      const data = await getActivityAttendance(activityId);
      setAttendanceModal({ activity: act, list: Array.isArray(data) ? data : [] });
    } catch (err) {
      alert("Không thể tải danh sách điểm danh: " + err.message);
      setAttendanceModal(null);
    } finally {
      setAttendanceLoading(false);
    }
  };

  const handleMarkAttendance = async (memberId) => {
    if (!attendanceModal) return;
    const activityId =
      attendanceModal.activity.activityId || attendanceModal.activity.id;
    setMarkingId(memberId);
    try {
      await markActivityAttendance(activityId, memberId, userId, true);
      alert("Điểm danh thành công +1 điểm");
      // Reload attendance list
      const data = await getActivityAttendance(activityId);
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

  const pendingRegistrationsForModal = useMemo(() => {
    if (!selectedActivityForPending) return [];
    const actId =
      selectedActivityForPending.activityId || selectedActivityForPending.id;
    return statsByActivity[String(actId)]?.pendingList || [];
  }, [selectedActivityForPending, statsByActivity]);

  return (
    <main className="member-activity-page" style={{ padding: "24px" }}>
      <div className="act-header" style={{ marginBottom: "24px" }}>
        <h1 style={{ color: "#d81b60", marginBottom: "8px" }}>
          Duyệt đăng ký hoạt động {isGroupManager ? "nhóm" : "ban"}
        </h1>
        <p>Quản lý người tham gia các hoạt động do bạn phụ trách</p>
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
          Đang tải danh sách...
        </div>
      )}

      {!loading && managedActivities.length === 0 ? (
        <div className="act-empty">Chưa có hoạt động nào</div>
      ) : (
        <div className="act-list">
          {managedActivities.map((act) => {
            const activityId = act.activityId || act.id;
            const activityName = act.activityName || act.name;
            const unitName =
              act.unitName || act.unit?.unitName || "Không rõ nhóm/ban";
            const registrationDeadline =
              act.registrationDeadline ||
              act.registerDeadline ||
              act.deadline;
            const stats = statsByActivity[String(activityId)] || {
              pendingCount: 0,
              approvedCount: 0,
            };

            return (
              <div
                key={activityId}
                className="act-card"
                style={{
                  padding: "20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <h3 style={{ color: "#333", margin: "0" }}>{activityName}</h3>
                <p style={{ margin: "0", fontSize: "14px", color: "#666" }}>
                  📍 {unitName}
                </p>
                <div
                  style={{
                    fontSize: "14px",
                    color: "#444",
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                    margin: "8px 0",
                  }}
                >
                  <div>
                    <b>Số đơn chờ duyệt:</b>{" "}
                    <span
                      style={{
                        color: stats.pendingCount > 0 ? "#d32f2f" : "#666",
                        fontWeight: stats.pendingCount > 0 ? "bold" : "normal",
                      }}
                    >
                      {stats.pendingCount}
                    </span>
                  </div>
                  <div>
                    <b>Số người tham gia:</b>{" "}
                    <span style={{ color: "#388e3c", fontWeight: "bold" }}>
                      {stats.approvedCount}
                    </span>
                  </div>
                  {registrationDeadline && (
                    <div>
                      <b>Hạn đăng ký:</b> {registrationDeadline}
                    </div>
                  )}
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    marginTop: "8px",
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    className="act-btn-primary"
                    onClick={() => setSelectedActivityForPending(act)}
                  >
                    Xem đơn
                  </button>
                  <button
                    className="act-btn-outline"
                    onClick={() => openAttendanceModal(act)}
                  >
                    Danh sách tham gia
                  </button>
                  <button
                    className="act-btn-cancel"
                    onClick={() => openAttendanceModal(act)}
                  >
                    Điểm danh
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Xem đơn chờ duyệt */}
      {selectedActivityForPending && (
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
              width: "650px",
              maxHeight: "85vh",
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
                Đơn chờ duyệt -{" "}
                {selectedActivityForPending.activityName ||
                  selectedActivityForPending.name}
              </h3>
              <button
                onClick={() => setSelectedActivityForPending(null)}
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

            {pendingRegistrationsForModal.length === 0 ? (
              <div
                style={{
                  padding: "24px",
                  textAlign: "center",
                  color: "#666",
                  fontSize: "15px",
                }}
              >
                Chưa có đơn chờ duyệt
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                {pendingRegistrationsForModal.map((reg) => {
                  const registrationId = reg.registrationId || reg.id;
                  const memberName =
                    reg.memberName ||
                    reg.fullName ||
                    reg.member?.fullName ||
                    "Không rõ thành viên";
                  const email = reg.email || reg.member?.email || "";
                  const phone = reg.phone || reg.member?.phone || "";
                  const note = reg.note;
                  const createdAt = reg.createdAt || reg.registrationDate;

                  return (
                    <div
                      key={registrationId}
                      style={{
                        border: "1px solid #fce4ec",
                        padding: "16px",
                        borderRadius: "8px",
                        backgroundColor: "#fffdfd",
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <h4 style={{ margin: 0, color: "#333" }}>
                          {memberName}
                        </h4>
                        <span className="act-badge badge-pending">
                          Chờ duyệt
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: "14px",
                          color: "#666",
                          display: "flex",
                          flexDirection: "column",
                          gap: "4px",
                        }}
                      >
                        {email && (
                          <div>
                            <b>Email:</b> {email}
                          </div>
                        )}
                        {phone && (
                          <div>
                            <b>SĐT:</b> {phone}
                          </div>
                        )}
                        {note && (
                          <div>
                            <b>Ghi chú:</b> {note}
                          </div>
                        )}
                        <div>
                          <b>Ngày đăng ký:</b> {createdAt}
                        </div>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          gap: "12px",
                          justifyContent: "flex-end",
                          marginTop: "6px",
                        }}
                      >
                        <button
                          className="act-btn-outline"
                          style={{
                            color: "#d32f2f",
                            borderColor: "#d32f2f",
                            padding: "6px 12px",
                            fontSize: "13px",
                          }}
                          onClick={() => handleReject(registrationId)}
                        >
                          Từ chối
                        </button>
                        <button
                          className="act-btn-primary"
                          style={{ padding: "6px 12px", fontSize: "13px" }}
                          onClick={() => handleApprove(registrationId)}
                        >
                          Duyệt đơn
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Điểm danh thủ công */}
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
              maxHeight: "85vh",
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
                Điểm danh hoạt động –{" "}
                {attendanceModal.activity.activityName ||
                  attendanceModal.activity.name}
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
              <div style={{ padding: "24px", textAlign: "center", color: "#1976d2" }}>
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
                  const memberId =
                    item.memberId || item.member?.memberId;
                  const memberName =
                    item.memberName ||
                    item.fullName ||
                    item.member?.fullName ||
                    "Không rõ";
                  const email =
                    item.email || item.member?.email || "";
                  const phone =
                    item.phone || item.member?.phone || "";
                  const unitName =
                    item.unitName ||
                    item.groupName ||
                    item.member?.unitName ||
                    "";
                  const regStatus =
                    item.registrationStatus || item.status || "";
                  const attended =
                    item.attended === true ||
                    String(item.status || "").toLowerCase() ===
                      "checked_in";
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
                        backgroundColor: attended ? "#f1f8e9" : "#fffdfd",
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
                            color: attended ? "#2e7d32" : "#333",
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
                          <span
                            className="act-badge badge-pending"
                          >
                            Chưa điểm danh
                          </span>
                        )}
                      </div>
                      <div
                        style={{
                          fontSize: "13px",
                          color: "#666",
                          display: "flex",
                          flexDirection: "column",
                          gap: "3px",
                        }}
                      >
                        {email && (
                          <div>
                            <b>Email:</b> {email}
                          </div>
                        )}
                        {phone && (
                          <div>
                            <b>SĐT:</b> {phone}
                          </div>
                        )}
                        {unitName && (
                          <div>
                            <b>Nhóm/Ban:</b> {unitName}
                          </div>
                        )}
                        {regStatus && (
                          <div>
                            <b>Trạng thái đăng ký:</b> {regStatus}
                          </div>
                        )}
                        {checkedInAt && (
                          <div>
                            <b>Thời gian điểm danh:</b> {checkedInAt}
                          </div>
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

export default ManagerActivityRegistrations;
