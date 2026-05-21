import { useState, useEffect } from "react";
import { useAuth } from "../../../../context/AuthContext";
import { getUnitRegistrationsForManager, updateUnitRegistrationStatus } from "../../../../services/unitService";
import "../../member/styles/member-activity-management.css"; 

function ManagerUnitRegistrations() {
  const { currentUser } = useAuth();
  
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadRegistrations = async () => {
    try {
      setLoading(true);
      setError("");

      const currentLocalUser = JSON.parse(localStorage.getItem("currentUser") || "null");
      const activeUser = currentUser || currentLocalUser;

      console.log("Current manager user", activeUser);

      if (!activeUser?.userId) {
        throw new Error("Không xác định được tài khoản quản lý đang đăng nhập.");
      }

      const data = await getUnitRegistrationsForManager(activeUser.userId);

      console.log("Manager unit registrations source", data);

      setRegistrations(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Load unit registrations failed", err);
      setError(err.response?.data?.message || err.message || "Không thể tải danh sách đơn đăng ký.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRegistrations();
  }, [currentUser]);

  const groupRegistrations = registrations.filter(
    (r) => String(r.unitType).toLowerCase() === "group" && String(r.status).toLowerCase() === "pending"
  );

  const departmentRegistrations = registrations.filter(
    (r) => String(r.unitType).toLowerCase() === "department" && String(r.status).toLowerCase() === "pending"
  );

  console.log("Render group registrations", groupRegistrations);
  console.log("Render department registrations", departmentRegistrations);

  const handleApprove = async (registrationId) => {
    try {
      console.log("Approve registration id", registrationId);
      await updateUnitRegistrationStatus(registrationId, "approved");
      await loadRegistrations();
    } catch (err) {
      console.error("Approve registration failed", err);
      setError(err.response?.data?.message || err.message || "Không thể duyệt đơn.");
    }
  };

  const handleReject = async (registrationId) => {
    try {
      console.log("Reject registration id", registrationId);
      await updateUnitRegistrationStatus(registrationId, "rejected");
      await loadRegistrations();
    } catch (err) {
      console.error("Reject registration failed", err);
      setError(err.response?.data?.message || err.message || "Không thể từ chối đơn.");
    }
  };

  const STATUS_LABELS = {
    pending: "Chờ duyệt",
    approved: "Đã duyệt",
    rejected: "Từ chối"
  };

  const role = currentUser?.role;
  const isGroupManager = role === "group_leader" || role === "group_deputy" || role === "club_leader";
  const isDeptManager = role === "department_leader" || role === "department_deputy" || role === "club_leader";

  return (
    <main className="member-activity-page" style={{ padding: "24px" }}>
      <div className="act-header">
        <h1 style={{ color: "#d81b60" }}>Duyệt đăng ký Nhóm / Ban</h1>
        <p>Quản lý và xét duyệt các đơn đăng ký thành viên mới</p>
      </div>

      {error && <div style={{ color: "#d32f2f", backgroundColor: "#ffebee", padding: "12px", margin: "16px 0", borderRadius: "4px" }}>{error}</div>}
      {loading && <div style={{ color: "#1976d2", padding: "12px", margin: "16px 0" }}>Đang tải danh sách...</div>}

      {(isGroupManager) && (
        <div className="act-card" style={{ marginBottom: "24px" }}>
          <h2 style={{ color: "#d81b60", marginBottom: "16px" }}>Đơn đăng ký Nhóm (Chờ duyệt)</h2>
          {groupRegistrations.length === 0 ? (
            <div className="act-empty">Không có đơn đăng ký nhóm nào.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {groupRegistrations.map(reg => (
                <div key={reg.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px", border: "1px solid #ffebee", borderRadius: "8px", backgroundColor: "#fafafa" }}>
                  <div>
                    <h4 style={{ margin: "0 0 8px 0" }}>{reg.memberName || "Chưa có tên"}</h4>
                    <div style={{ fontSize: "14px", color: "#666" }}>
                      Đăng ký: <b>{reg.unitName || "Chưa có đơn vị"}</b> <br/>
                      Ngày: {reg.createdAt} <br/>
                      Lý do: <i>{reg.note || "Không có lý do"}</i>
                    </div>
                    <span className="act-badge badge-pending" style={{ marginTop: "8px", display: "inline-block" }}>
                      {STATUS_LABELS[reg.status] || "Chờ duyệt"}
                    </span>
                  </div>
                  
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button className="act-btn-primary" onClick={() => handleApprove(reg.id)}>Duyệt</button>
                    <button className="act-btn-outline" onClick={() => handleReject(reg.id)}>Từ chối</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {(isDeptManager) && (
        <div className="act-card">
          <h2 style={{ color: "#d81b60", marginBottom: "16px" }}>Đơn đăng ký Ban (Chờ duyệt)</h2>
          {departmentRegistrations.length === 0 ? (
            <div className="act-empty">Không có đơn đăng ký ban nào.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {departmentRegistrations.map(reg => (
                <div key={reg.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px", border: "1px solid #ffebee", borderRadius: "8px", backgroundColor: "#fafafa" }}>
                  <div>
                    <h4 style={{ margin: "0 0 8px 0" }}>{reg.memberName || "Chưa có tên"}</h4>
                    <div style={{ fontSize: "14px", color: "#666" }}>
                      Đăng ký: <b>{reg.unitName || "Chưa có đơn vị"}</b> <br/>
                      Ngày: {reg.createdAt} <br/>
                      Lý do: <i>{reg.note || "Không có lý do"}</i>
                    </div>
                    <span className="act-badge badge-pending" style={{ marginTop: "8px", display: "inline-block" }}>
                      {STATUS_LABELS[reg.status] || "Chờ duyệt"}
                    </span>
                  </div>
                  
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button className="act-btn-primary" onClick={() => handleApprove(reg.id)}>Duyệt</button>
                    <button className="act-btn-outline" onClick={() => handleReject(reg.id)}>Từ chối</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
}

export default ManagerUnitRegistrations;
