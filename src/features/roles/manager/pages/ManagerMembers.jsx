import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../../../context/AuthContext";
import { getManagedMembers, updateMemberUnit } from "../../../../services/memberService";
import "../../member/styles/member-activity-management.css";

const POSITION_LABELS = {
  leader: "Trưởng",
  deputy: "Phó",
  member: "Thành viên"
};

const STATUS_LABELS = {
  active: "Đang hoạt động",
  inactive: "Ngừng hoạt động",
  deleted: "Đã xóa"
};

function ManagerMembers() {
  const { currentUser: authCurrentUser } = useAuth();
  
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMember, setSelectedMember] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editData, setEditData] = useState({});

  const currentUser = authCurrentUser || JSON.parse(localStorage.getItem("currentUser") || "null");
  const isGroupManager = currentUser?.role === "group_leader" || currentUser?.role === "group_deputy";

  const loadMembers = async () => {
    try {
      setLoading(true);
      setError("");

      console.log("ManagerMembers currentUser", currentUser);

      if (!currentUser?.userId) {
        throw new Error("Không xác định được tài khoản quản lý đang đăng nhập.");
      }

      console.log("Calling GET /api/members/managed", currentUser.userId);
      const data = await getManagedMembers(currentUser.userId);
      console.log("ManagerMembers managed members source", data);

      setMembers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Load managed members failed", error);
      setError(
        error.response?.data?.message ||
        error.message ||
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

    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      filtered = filtered.filter(m => {
        const name = m.fullName || m.memberName || m.name || "";
        const email = m.email || "";
        return name.toLowerCase().includes(lower) || email.toLowerCase().includes(lower);
      });
    }
    
    // Sort leader -> deputy -> member
    filtered.sort((a, b) => {
       const posA = a.position || a.unitRole || "member";
       const posB = b.position || b.unitRole || "member";
       const weight = { leader: 1, deputy: 2, member: 3 };
       return (weight[posA] || 4) - (weight[posB] || 4);
    });

    return filtered;
  }, [members, searchTerm]);

  const handleOpenDetail = (member) => {
    console.log("Open detail member", member);
    setSelectedMember({ ...member });
    setIsEditMode(false);
  };

  const handleOpenEdit = (member) => {
    console.log("Open edit member", member);
    setSelectedMember({ ...member });
    const unitStatus = String(member.memberUnitStatus || member.status || "active").toLowerCase();
    const position = String(member.position || member.unitRole || "member").toLowerCase();
    
    const editForm = {
      position: position,
      status: unitStatus
    };
    console.log("Edit form data", editForm);
    setEditData(editForm);
    setIsEditMode(true);
  };

  const handleSaveEdit = async () => {
    try {
      const { position, status } = editData;
      const memberUnitId = selectedMember.memberUnitId || selectedMember.id;
      const managerUserId = currentUser?.userId;

      if (!memberUnitId) {
        throw new Error("Không tìm thấy ID của bản ghi thành viên-nhóm (memberUnitId).");
      }

      const payload = {
        position: String(position || selectedMember.position || "member").toLowerCase(),
        status: String(status || selectedMember.memberUnitStatus || "active").toLowerCase()
      };
      console.log("Save member unit edit payload", payload);

      await updateMemberUnit(memberUnitId, managerUserId, payload);
      
      alert("Cập nhật thành công!");
      setIsEditMode(false);
      setSelectedMember(null);

      await loadMembers();
    } catch (err) {
      console.error("Save edit failed", err);
      alert(err.response?.data?.message || err.message || "Không thể cập nhật thành viên.");
    }
  };

  return (
    <main className="member-activity-page" style={{ padding: "24px" }}>
      <div className="act-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "24px" }}>
        <div>
          <h1 style={{ color: "#d81b60", marginBottom: "8px" }}>Quản lý thành viên {isGroupManager ? "nhóm" : "ban"}</h1>
          <p>Danh sách thành viên thuộc phạm vi quản lý</p>
        </div>
        
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <input 
            type="text" 
            placeholder="Tìm tên, email..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ padding: "8px 12px", border: "1px solid #ddd", borderRadius: "8px", outline: "none", width: "250px" }}
          />
        </div>
      </div>

      {error && <div style={{ color: "#d32f2f", backgroundColor: "#ffebee", padding: "12px", marginBottom: "16px", borderRadius: "4px" }}>{error}</div>}

      <div className="act-card" style={{ padding: "24px" }}>
         {loading ? (
            <div className="act-empty">Đang tải danh sách thành viên...</div>
         ) : (!loading && displayMembers.length === 0 && !error) ? (
            <div className="act-empty">Không tìm thấy thành viên thuộc phạm vi quản lý.</div>
         ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
               <thead>
                  <tr style={{ borderBottom: "2px solid #ffebee", color: "#d81b60" }}>
                     <th style={{ padding: "12px 8px" }}>Họ tên</th>
                     <th style={{ padding: "12px 8px" }}>Email</th>
                     <th style={{ padding: "12px 8px" }}>SĐT</th>
                     <th style={{ padding: "12px 8px" }}>Nhóm/Ban</th>
                     <th style={{ padding: "12px 8px" }}>Chức vụ</th>
                     <th style={{ padding: "12px 8px" }}>Trạng thái</th>
                     <th style={{ padding: "12px 8px" }}>Hành động</th>
                  </tr>
               </thead>
               <tbody>
                  {displayMembers.map(m => {
                     const name = m.fullName || m.memberName || m.name || "Chưa có tên";
                     const email = m.email || "";
                     const phone = m.phone || "";
                     const position = m.position || m.unitRole || "member";
                     const isOtherManager = m.isManagerInOtherUnit || false;

                     return (
                        <tr key={m.memberUnitId || m.id || `${m.memberId}-${m.unitId}`} style={{ borderBottom: "1px solid #eee" }}>
                           <td style={{ padding: "12px 8px", fontWeight: "500" }}>{name}</td>
                           <td style={{ padding: "12px 8px" }}>{email}</td>
                           <td style={{ padding: "12px 8px" }}>{phone}</td>
                           <td style={{ padding: "12px 8px" }}>
                              {m.unitName ? (
                                 <div>{m.unitName} <span style={{ color: "#d81b60", fontSize: "12px" }}>({m.unitType === 'group' ? 'Nhóm' : 'Ban'})</span></div>
                              ) : <span style={{ color: "#bbb" }}>—</span>}
                           </td>
                           <td style={{ padding: "12px 8px" }}>
                              <span className={`act-badge ${position === 'leader' || position === 'deputy' ? 'badge-group' : 'badge-closed'}`}>
                                 {POSITION_LABELS[position] || "Thành viên"}
                              </span>
                           </td>
                           <td style={{ padding: "12px 8px" }}>
                              <span className={`act-badge ${isInactive(m) ? 'badge-closed' : 'badge-pending'}`}>
                                 {getStatusLabel(m)}
                              </span>
                              {isOtherManager && (
                                 <div style={{ fontSize: "11px", color: "#e65100", marginTop: "4px", fontWeight: "bold" }}>
                                    Quản lý nơi khác
                                 </div>
                              )}
                           </td>
                           <td style={{ padding: "12px 8px" }}>
                              <button style={{ background: "none", border: "none", color: "#1976d2", cursor: "pointer", marginRight: "12px", fontWeight: "500" }} onClick={() => handleOpenDetail(m)}>Chi tiết</button>
                              {isOtherManager ? (
                                <button style={{ background: "none", border: "none", color: "#ccc", cursor: "not-allowed", fontWeight: "500" }} disabled title="Đang là quản lý nơi khác">Sửa</button>
                              ) : (
                                <button style={{ background: "none", border: "none", color: "#d81b60", cursor: "pointer", fontWeight: "500" }} onClick={() => handleOpenEdit(m)}>Sửa</button>
                              )}
                           </td>
                        </tr>
                     )
                  })}
               </tbody>
            </table>
         )}
      </div>

      {/* Modal Chi tiết / Sửa */}
      {selectedMember && (
         <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }}>
           <div style={{ backgroundColor: "#fff", padding: "24px", borderRadius: "8px", width: "500px", maxHeight: "90vh", overflowY: "auto" }}>
             <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
               <h2 style={{ color: "#d81b60", margin: 0 }}>
                  {isEditMode ? "Sửa thông tin chức vụ" : "Hồ sơ Thành viên"}
               </h2>
               <button onClick={() => setSelectedMember(null)} style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#666" }}>&times;</button>
             </div>

             <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "12px", fontSize: "15px", color: "#333", marginBottom: "24px" }}>
                <div style={{ fontWeight: "500" }}>Họ tên:</div><div>{selectedMember.fullName || selectedMember.memberName || selectedMember.name || "Chưa có tên"}</div>
                <div style={{ fontWeight: "500" }}>Giới tính:</div><div>{selectedMember.gender || "Không rõ"}</div>
                <div style={{ fontWeight: "500" }}>Ngày sinh:</div><div>{selectedMember.dateOfBirth || "Không rõ"}</div>
                <div style={{ fontWeight: "500" }}>Email:</div><div>{selectedMember.email || "Chưa có"}</div>
                <div style={{ fontWeight: "500" }}>SĐT:</div><div>{selectedMember.phone || "Chưa có"}</div>
             </div>

             <div style={{ borderTop: "1px solid #eee", paddingTop: "20px" }}>
                <h3 style={{ color: "#d81b60", margin: "0 0 16px 0", fontSize: "16px" }}>Thông tin {selectedMember.unitType === 'group' ? "Nhóm" : "Ban"}</h3>
                {!isEditMode ? (
                   <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "12px", fontSize: "15px", color: "#333" }}>
                      <div style={{ fontWeight: "500" }}>Chức vụ:</div><div>{POSITION_LABELS[selectedMember.position || selectedMember.unitRole || "member"]}</div>
                      <div style={{ fontWeight: "500" }}>Trạng thái:</div>
                      <div>
                         <span className={`act-badge ${getUnitStatus(selectedMember) === 'inactive' ? 'badge-closed' : 'badge-pending'}`}>{getStatusLabel(selectedMember)}</span>
                      </div>
                   </div>
                ) : (
                   <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      <div>
                         <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>Chức vụ</label>
                         <select 
                            value={editData.position}
                            onChange={(e) => setEditData({...editData, position: e.target.value})}
                            style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }}
                         >
                            <option value="member">Thành viên</option>
                            <option value="deputy">Phó</option>
                            {(currentUser?.role === 'admin' || currentUser?.role === 'club_leader') && (
                              <option value="leader">Trưởng</option>
                            )}
                         </select>
                      </div>
                      <div>
                         <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>Trạng thái</label>
                         <select 
                            value={editData.status}
                            onChange={(e) => setEditData({...editData, status: e.target.value})}
                            style={{ width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px" }}
                         >
                            <option value="active">Đang hoạt động</option>
                            <option value="inactive">Ngừng hoạt động</option>
                         </select>
                      </div>
                   </div>
                )}
             </div>

             <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "24px" }}>
                <button className="act-btn-outline" onClick={() => setSelectedMember(null)}>Đóng</button>
                {isEditMode && <button className="act-btn-primary" onClick={handleSaveEdit}>Lưu thay đổi</button>}
             </div>
           </div>
         </div>
      )}

    </main>
  );
}

export default ManagerMembers;
