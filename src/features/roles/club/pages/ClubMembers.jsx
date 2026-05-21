import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../../../context/AuthContext";
import { getManagedMembers, updateMemberUnit } from "../../../../services/memberService";
import "../../member/styles/member-activity-management.css";

const POSITION_LABELS = {
  leader: "Trưởng",
  deputy: "Phó",
  member: "Thành viên"
};

function ClubMembers() {
  const { currentUser: authCurrentUser } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({});

  const currentUser = authCurrentUser || JSON.parse(localStorage.getItem("currentUser") || "null");

  const loadMembers = async () => {
    try {
      setLoading(true);
      setError("");

      if (!currentUser?.userId) {
        throw new Error("Không xác định được tài khoản quản lý đang đăng nhập.");
      }

      const data = await getManagedMembers(currentUser.userId);
      setMembers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Load managed members failed", err);
      setError(
        err.response?.data?.message ||
        err.message ||
        "Không thể tải danh sách thành viên."
      );
      setMembers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getUnitStatus = (member) => {
    return String(member.memberUnitStatus || member.status || "").toLowerCase();
  };

  const getStatusLabel = (member) => {
    const status = getUnitStatus(member);
    if (status === "active") return "Đang hoạt động";
    if (status === "inactive") return "Ngừng hoạt động";
    return "Không xác định";
  };

  const isInactive = (member) => getUnitStatus(member) === "inactive";

  const displayMembers = useMemo(() => {
    let filtered = [...members];

    if (filterStatus !== "all") {
      filtered = filtered.filter(m => getUnitStatus(m) === filterStatus);
    }

    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      filtered = filtered.filter(m => {
        const name = m.fullName || m.memberName || m.name || "";
        const email = m.email || "";
        const phone = m.phone || "";
        return name.toLowerCase().includes(lower) || email.toLowerCase().includes(lower) || phone.includes(lower);
      });
    }

    return filtered;
  }, [members, searchTerm, filterStatus]);

  const handleOpenDetail = (member) => {
    setSelectedDetail({ ...member });
  };

  const handleOpenEdit = (member) => {
    setSelectedDetail({ ...member });
    setEditFormData({
      position: String(member.position || member.unitRole || "member").toLowerCase(),
      status: getUnitStatus(member)
    });
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      if (!currentUser?.userId) {
        throw new Error("Không xác định được tài khoản quản lý đang đăng nhập.");
      }

      const memberUnitId = selectedDetail?.memberUnitId;
      if (!memberUnitId) {
        throw new Error("Không xác định được quan hệ thành viên với nhóm/ban.");
      }

      const payload = {
        position: String(editFormData.position || selectedDetail.position || "member").toLowerCase(),
        status: String(editFormData.status || selectedDetail.memberUnitStatus || "active").toLowerCase()
      };

      await updateMemberUnit(memberUnitId, currentUser.userId, payload);
      await loadMembers();

      setIsEditModalOpen(false);
      setSelectedDetail(null);
    } catch (err) {
      console.error("Save edit failed", err);
      alert(err.response?.data?.message || err.message || "Không thể lưu thay đổi thành viên.");
    }
  };

  const inputStyle = { width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" };
  const filterSelectStyle = { padding: "8px 12px", border: "1px solid #ddd", borderRadius: "8px", outline: "none" };

  return (
    <main className="member-activity-page" style={{ padding: "24px" }}>
      <div style={{ marginBottom: "20px" }}>
        <h1 style={{ color: "#d81b60", margin: "0 0 6px 0" }}>Quản lý Thành viên</h1>
        <p style={{ margin: 0, color: "#666" }}>Toàn bộ thành viên trong hệ thống</p>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginBottom: "20px" }}>
        <input 
          type="text" 
          placeholder="Tìm tên, email, SĐT..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ ...filterSelectStyle, width: "240px" }} 
        />
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={filterSelectStyle}>
          <option value="all">Tất cả</option>
          <option value="active">Đang hoạt động</option>
          <option value="inactive">Ngừng hoạt động</option>
        </select>
      </div>

      {error && <div style={{ color: "#d32f2f", backgroundColor: "#ffebee", padding: "12px", marginBottom: "16px", borderRadius: "4px" }}>{error}</div>}

      <div className="act-card" style={{ padding: 0, overflow: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", minWidth: "960px" }}>
          <thead style={{ backgroundColor: "#ffebee" }}>
            <tr style={{ color: "#d81b60" }}>
              <th style={{ padding: "14px 16px", borderBottom: "2px solid #ffcdd2" }}>Họ tên</th>
              <th style={{ padding: "14px 16px", borderBottom: "2px solid #ffcdd2" }}>Chức vụ</th>
              <th style={{ padding: "14px 16px", borderBottom: "2px solid #ffcdd2" }}>Trạng thái</th>
              <th style={{ padding: "14px 16px", borderBottom: "2px solid #ffcdd2" }}>Nhóm/Ban</th>
              <th style={{ padding: "14px 16px", borderBottom: "2px solid #ffcdd2" }}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan="5" style={{ padding: "32px", textAlign: "center", color: "#888" }}>Đang tải danh sách thành viên...</td></tr>
            )}
            {!loading && members.length === 0 && !error && (
              <tr><td colSpan="5" style={{ padding: "32px", textAlign: "center", color: "#888" }}>Không có dữ liệu thành viên.</td></tr>
            )}
            {!loading && displayMembers.map(m => {
              const position = String(m.position || "member").toLowerCase();
              return (
                <tr key={m.memberUnitId || m.id || `${m.memberId}-${m.unitId}`} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: "14px 16px", fontWeight: "500", color: "#333" }}>{m.fullName || m.memberName || m.name}</td>
                  <td style={{ padding: "14px 16px" }}>
                    <span className={`act-badge ${position === 'leader' || position === 'deputy' ? 'badge-group' : 'badge-closed'}`}>
                       {POSITION_LABELS[position] || "Thành viên"}
                    </span>
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    <span className={`act-badge ${isInactive(m) ? "badge-closed" : "badge-pending"}`}>
                      {getStatusLabel(m)}
                    </span>
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    {m.unitName ? (
                      <div>{m.unitName} <span style={{ color: "#d81b60", fontSize: "12px" }}>({m.unitType === 'group' ? 'Nhóm' : 'Ban'})</span></div>
                    ) : <span style={{ color: "#bbb" }}>—</span>}
                  </td>
                  <td style={{ padding: "14px 16px", whiteSpace: "nowrap" }}>
                    <button style={{ background: "none", border: "none", color: "#1976d2", cursor: "pointer", marginRight: "12px", fontWeight: "500", fontSize: "13px" }}
                      onClick={() => handleOpenDetail(m)}>Chi tiết</button>
                    <button style={{ background: "none", border: "none", color: "#d81b60", cursor: "pointer", fontWeight: "500", fontSize: "13px" }}
                      onClick={() => handleOpenEdit(m)}>Sửa</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {isEditModalOpen && selectedDetail && (
        <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }}>
          <div style={{ backgroundColor: "#fff", padding: "24px", borderRadius: "8px", width: "400px", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2 style={{ color: "#d81b60", margin: 0 }}>Sửa Chức vụ</h2>
              <button onClick={() => setIsEditModalOpen(false)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer" }}>&times;</button>
            </div>
            <form onSubmit={handleSaveEdit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div>
                <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>Chức vụ</label>
                <select value={editFormData.position} onChange={e => setEditFormData(p => ({ ...p, position: e.target.value }))} style={inputStyle}>
                  <option value="member">Thành viên</option>
                  <option value="deputy">Phó</option>
                  {(currentUser?.role === "admin" || currentUser?.role === "club_leader") ? (
                    <option value="leader">Trưởng</option>
                  ) : null}
                </select>
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>Trạng thái</label>
                <select value={editFormData.status} onChange={e => setEditFormData(p => ({ ...p, status: e.target.value }))} style={inputStyle}>
                  <option value="active">Đang hoạt động</option>
                  <option value="inactive">Ngừng hoạt động</option>
                </select>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "16px" }}>
                <button type="button" className="act-btn-outline" onClick={() => setIsEditModalOpen(false)}>Hủy</button>
                <button type="submit" className="act-btn-primary">Lưu thay đổi</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedDetail && !isEditModalOpen && (
        <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }}>
          <div style={{ backgroundColor: "#fff", padding: "32px", borderRadius: "12px", width: "520px", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
              <h2 style={{ color: "#d81b60", margin: 0 }}>Chi tiết Thành viên</h2>
              <button onClick={() => setSelectedDetail(null)} style={{ background: "none", border: "none", fontSize: "24px", cursor: "pointer" }}>&times;</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "130px 1fr", gap: "12px", fontSize: "15px", color: "#444" }}>
              <div style={{ color: "#888" }}>Họ và tên:</div><div style={{ fontWeight: "600" }}>{selectedDetail.fullName}</div>
              <div style={{ color: "#888" }}>Email:</div><div>{selectedDetail.email || "—"}</div>
              <div style={{ color: "#888" }}>Điện thoại:</div><div>{selectedDetail.phone || "—"}</div>
              <div style={{ color: "#888" }}>Giới tính:</div><div>{selectedDetail.gender || "—"}</div>
              <div style={{ color: "#888" }}>Ngày sinh:</div><div>{selectedDetail.dateOfBirth || "—"}</div>
              
              <div style={{ gridColumn: "1/-1", borderTop: "1px solid #eee", margin: "8px 0" }} />
              
              <div style={{ color: "#888" }}>Nhóm/Ban:</div>
              <div>{selectedDetail.unitName ? `${selectedDetail.unitName} (${selectedDetail.unitType === 'group' ? 'Nhóm' : 'Ban'})` : "—"}</div>
              <div style={{ color: "#888" }}>Chức vụ:</div>
              <div><span style={{ color: "#d81b60", fontWeight: "500" }}>{POSITION_LABELS[String(selectedDetail.position || "member").toLowerCase()]}</span></div>
              <div style={{ color: "#888" }}>Trạng thái:</div>
              <div>
                <span className={`act-badge ${isInactive(selectedDetail) ? "badge-closed" : "badge-pending"}`}>
                  {getStatusLabel(selectedDetail)}
                </span>
              </div>

              {selectedDetail.accountStatus && (
                <>
                  <div style={{ gridColumn: "1/-1", borderTop: "1px solid #eee", margin: "8px 0" }} />
                  <div style={{ color: "#888" }}>Tài khoản:</div>
                  <div>
                    <span className={`act-badge ${selectedDetail.accountStatus === "active" ? "badge-group" : "badge-closed"}`}>
                      {selectedDetail.accountStatus === "active" ? "Đang hoạt động" : "Ngừng hoạt động"}
                    </span>
                  </div>
                </>
              )}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "24px" }}>
              <button className="act-btn-outline" onClick={() => setSelectedDetail(null)}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default ClubMembers;
