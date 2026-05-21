import { useState, useEffect } from "react";
import { useAuth } from "../../../../context/AuthContext";
import { getGroups, getDepartments } from "../../../../services/unitService";
import { getManagedMembers } from "../../../../services/memberService";
import "../../member/styles/member-activity-management.css";

function ClubUnits() {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState("groups"); // groups, departments
  const [groups, setGroups] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [memberUnits, setMemberUnits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadData = async () => {
    if (!currentUser?.userId) return;
    try {
      setLoading(true);
      setError("");

      const [groupsData, deptsData, memberUnitsData] = await Promise.all([
        getGroups(),
        getDepartments(),
        getManagedMembers(currentUser.userId)
      ]);

      setGroups(groupsData);
      setDepartments(deptsData);
      setMemberUnits(memberUnitsData);
    } catch (err) {
      console.error("Tải danh sách đơn vị thất bại", err);
      setError(err.message || "Không thể tải danh sách đơn vị.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentUser]);

  const getUnitInfo = (unitId) => {
    const list = memberUnits.filter(
      x => String(x.unitId) === String(unitId) && String(x.memberUnitStatus).toLowerCase() === "active"
    );
    const leaders = list.filter(x => String(x.position).toLowerCase() === "leader").map(x => x.fullName || "Unknown");
    const deputies = list.filter(x => String(x.position).toLowerCase() === "deputy").map(x => x.fullName || "Unknown");
    const memberCount = list.length;
    return { leaders, deputies, memberCount };
  };

  const renderTable = (type) => {
    const list = type === "group" ? groups.filter(x => x.status !== "deleted") : departments.filter(x => x.status !== "deleted");
    return (
      <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
        <thead style={{ backgroundColor: "#ffebee" }}>
          <tr style={{ color: "#d81b60" }}>
            <th style={{ padding: "16px", borderBottom: "2px solid #ffcdd2" }}>Tên {type === "group" ? "Nhóm" : "Ban"}</th>
            <th style={{ padding: "16px", borderBottom: "2px solid #ffcdd2" }}>Mô tả</th>
            <th style={{ padding: "16px", borderBottom: "2px solid #ffcdd2" }}>Trưởng</th>
            <th style={{ padding: "16px", borderBottom: "2px solid #ffcdd2" }}>Phó</th>
            <th style={{ padding: "16px", borderBottom: "2px solid #ffcdd2" }}>Số thành viên</th>
          </tr>
        </thead>
        <tbody>
          {list.map(u => {
            const uId = u.unitId || u.id;
            const uName = u.unitName || u.name;
            const info = getUnitInfo(uId);
            return (
              <tr key={uId} style={{ borderBottom: "1px solid #eee" }}>
                <td style={{ padding: "16px", fontWeight: "600", color: "#333" }}>{uName}</td>
                <td style={{ padding: "16px", color: "#666" }}>{u.description || "Không có mô tả"}</td>
                <td style={{ padding: "16px", color: "#d81b60", fontWeight: "500" }}>{info.leaders.length ? info.leaders.join(", ") : "Chưa có"}</td>
                <td style={{ padding: "16px", color: "#1976d2" }}>{info.deputies.length ? info.deputies.join(", ") : "Chưa có"}</td>
                <td style={{ padding: "16px" }}>{info.memberCount}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    )
  };

  return (
    <main className="member-activity-page" style={{ padding: "24px" }}>
          <div className="act-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "24px" }}>
            <div>
              <h1 style={{ color: "#d81b60", marginBottom: "8px" }}>Cấu trúc tổ chức Nhóm / Ban</h1>
              <p>Danh sách cấu trúc tổ chức và nhân sự ban quản lý các Nhóm / Ban của Câu lạc bộ</p>
            </div>
          </div>

          {error && <div style={{ color: "#d32f2f", backgroundColor: "#ffebee", padding: "12px", marginBottom: "16px", borderRadius: "4px" }}>{error}</div>}
          {loading && <div style={{ color: "#1976d2", padding: "12px" }}>Đang tải cấu trúc tổ chức...</div>}

          <div style={{ display: "flex", gap: "16px", marginBottom: "20px" }}>
            <button 
              className={`act-btn-outline ${activeTab === 'groups' ? 'active-tab' : ''}`}
              style={{ backgroundColor: activeTab === 'groups' ? '#d81b60' : 'transparent', color: activeTab === 'groups' ? '#fff' : '#d81b60' }}
              onClick={() => setActiveTab('groups')}
            >
              Danh sách Nhóm
            </button>
            <button 
              className={`act-btn-outline ${activeTab === 'departments' ? 'active-tab' : ''}`}
              style={{ backgroundColor: activeTab === 'departments' ? '#d81b60' : 'transparent', color: activeTab === 'departments' ? '#fff' : '#d81b60' }}
              onClick={() => setActiveTab('departments')}
            >
              Danh sách Ban
            </button>
          </div>

          <div className="act-card" style={{ padding: "0", overflow: "hidden" }}>
            {!loading && (activeTab === "groups" ? renderTable("group") : renderTable("department"))}
          </div>
        </main>
  );
}

export default ClubUnits;
