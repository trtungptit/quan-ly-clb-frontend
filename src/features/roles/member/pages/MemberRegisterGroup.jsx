import { useState, useEffect } from "react";
import { useAuth } from "../../../../context/AuthContext";
import { getGroups, getDepartments, createUnitRegistration, getUnitRegistrationsByMember } from "../../../../services/unitService";
import "../styles/member-register-group.css";

function MemberRegisterGroup() {
  const { currentUser } = useAuth();
  
  const [groups, setGroups] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [myRegistrations, setMyRegistrations] = useState([]);

  const [selectedGroup, setSelectedGroup] = useState("");
  const [selectedDept, setSelectedDept] = useState("");
  
  const [groupReason, setGroupReason] = useState("");
  const [deptReason, setDeptReason] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    try {
      const activeUser = currentUser || JSON.parse(localStorage.getItem("currentUser") || "null");
      
      const promises = [getGroups(), getDepartments()];
      if (activeUser?.memberId) {
        promises.push(getUnitRegistrationsByMember(activeUser.memberId));
      }
      
      const results = await Promise.all(promises);
      const groupsData = results[0];
      const departmentsData = results[1];
      const registrationsData = results[2] || [];

      console.log("MemberRegisterGroup mounted");
      console.log("Current member", activeUser);
      console.log("Loaded groups for select", groupsData);
      console.log("Loaded departments for select", departmentsData);
      console.log("My unit registrations", registrationsData);

      const validGroups = Array.isArray(groupsData) ? groupsData.filter(g => g.status !== "deleted") : [];
      const validDepts = Array.isArray(departmentsData) ? departmentsData.filter(d => d.status !== "deleted") : [];

      setGroups(validGroups);
      setDepartments(validDepts);
      setMyRegistrations(Array.isArray(registrationsData) ? registrationsData : []);
    } catch (err) {
      console.error("Load units failed", err);
      setError(err.message || "Không thể tải danh sách nhóm/ban.");
    }
  };

  useEffect(() => {
    loadData();
  }, [currentUser]);

  const getRegistrationForUnit = (unitId) => {
    return myRegistrations.find((reg) => {
      return String(reg.unitId) === String(unitId)
        && ["pending", "approved"].includes(String(reg.status).toLowerCase());
    });
  };

  const selectedGroupRegistration = getRegistrationForUnit(selectedGroup);
  const selectedDepartmentRegistration = getRegistrationForUnit(selectedDept);

  console.log("Selected group existing registration", selectedGroupRegistration);
  console.log("Selected department existing registration", selectedDepartmentRegistration);

  const handleRegisterGroup = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedGroup) {
      setError("Vui lòng chọn nhóm.");
      return;
    }

    if (!groupReason.trim()) {
      setError("Vui lòng nhập lý do tham gia nhóm.");
      return;
    }

    const currentLocalUser = JSON.parse(localStorage.getItem("currentUser") || "null");
    const activeUser = currentUser || currentLocalUser;

    if (!activeUser?.memberId) {
      setError("Không xác định được thành viên đang đăng nhập.");
      return;
    }

    const existing = getRegistrationForUnit(selectedGroup);
    if (existing) {
      setError("Bạn đã gửi đơn hoặc đã tham gia đơn vị này.");
      return;
    }

    const payload = {
      memberId: activeUser.memberId,
      unitId: selectedGroup,
      note: groupReason.trim()
    };

    console.log("POST /api/unit-registrations payload", payload);

    try {
      const created = await createUnitRegistration(payload);
      console.log("created unit registration", created);
      setSuccess("Đăng ký nhóm thành công, vui lòng chờ duyệt.");
      
      const updatedRegistrations = await getUnitRegistrationsByMember(activeUser.memberId);
      setMyRegistrations(updatedRegistrations);
    } catch (err) {
      console.error("Create unit registration failed", err);
      setError(err.response?.data?.message || "Không thể gửi đơn đăng ký nhóm.");
    }
  };

  const handleRegisterDept = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedDept) {
      setError("Vui lòng chọn ban.");
      return;
    }

    if (!deptReason.trim()) {
      setError("Vui lòng nhập lý do tham gia ban.");
      return;
    }

    const currentLocalUser = JSON.parse(localStorage.getItem("currentUser") || "null");
    const activeUser = currentUser || currentLocalUser;

    if (!activeUser?.memberId) {
      setError("Không xác định được thành viên đang đăng nhập.");
      return;
    }

    const existing = getRegistrationForUnit(selectedDept);
    if (existing) {
      setError("Bạn đã gửi đơn hoặc đã tham gia đơn vị này.");
      return;
    }

    const payload = {
      memberId: activeUser.memberId,
      unitId: selectedDept,
      note: deptReason.trim()
    };

    console.log("POST /api/unit-registrations payload", payload);

    try {
      const created = await createUnitRegistration(payload);
      console.log("created unit registration", created);
      setSuccess("Đăng ký ban thành công, vui lòng chờ duyệt.");
      
      const updatedRegistrations = await getUnitRegistrationsByMember(activeUser.memberId);
      setMyRegistrations(updatedRegistrations);
    } catch (err) {
      console.error("Create unit registration failed", err);
      setError(err.response?.data?.message || "Không thể gửi đơn đăng ký ban.");
    }
  };

  return (
    <main className="member-register-page" style={{ padding: "24px" }}>
      <div className="member-register-page__header">
        <h1>Đơn đăng ký ban, nhóm</h1>
        <p>Chọn nhóm hoặc ban bạn muốn tham gia</p>
      </div>

      {error && <div style={{ color: "#d32f2f", backgroundColor: "#ffebee", padding: "12px", margin: "16px 0", borderRadius: "4px" }}>{error}</div>}
      {success && <div style={{ color: "#2e7d32", backgroundColor: "#e8f5e9", padding: "12px", margin: "16px 0", borderRadius: "4px" }}>{success}</div>}

      <div style={{ display: "flex", gap: "24px", flexWrap: "wrap", alignItems: "flex-start" }}>
        
        {/* NHÓM */}
        <section className="register-form-card" style={{ flex: "1 1 400px", marginTop: "24px", padding: "24px" }}>
          <h3 style={{ color: "#d81b60", marginBottom: "16px" }}>Đăng ký nhóm</h3>
          
          <div className="register-form-group">
            <label htmlFor="group">Chọn nhóm</label>
            <select id="group" className="register-input" value={selectedGroup} onChange={e => {
              setSelectedGroup(e.target.value);
              setError("");
              setSuccess("");
            }}>
              <option value="">-- Chọn nhóm --</option>
              {groups.map((group) => {
                const id = group.unitId || group.id || group.groupId;
                const name = group.unitName || group.groupName || group.name;

                return (
                  <option key={id} value={id}>
                    {name}
                  </option>
                );
              })}
            </select>
          </div>
          
          {selectedGroupRegistration ? (
            <div className="act-card" style={{ padding: "16px", backgroundColor: selectedGroupRegistration.status === "approved" ? "#f0fdf4" : "#fffbeb", border: selectedGroupRegistration.status === "approved" ? "1px solid #bbf7d0" : "1px solid #fde68a", marginBottom: "16px" }}>
              <p style={{ color: selectedGroupRegistration.status === "approved" ? "#166534" : "#92400e", fontWeight: "600", margin: 0 }}>
                {selectedGroupRegistration.status === "approved" ? "Bạn đã là thành viên của nhóm này." : "Bạn đã gửi đơn đăng ký nhóm này, vui lòng chờ duyệt."}
              </p>
            </div>
          ) : (
            <div className="register-form-group">
              <label htmlFor="group-reason">Lý do tham gia</label>
              <textarea
                id="group-reason"
                className="register-textarea"
                placeholder="Nhập lý do bạn muốn tham gia nhóm..."
                rows="4"
                value={groupReason}
                onChange={e => setGroupReason(e.target.value)}
              />
            </div>
          )}

          <div className="register-form-actions">
            <button 
              type="button" 
              className="register-submit-btn" 
              onClick={handleRegisterGroup}
              disabled={!!selectedGroupRegistration}
              style={{ opacity: selectedGroupRegistration ? 0.6 : 1, cursor: selectedGroupRegistration ? "not-allowed" : "pointer" }}
            >
              {selectedGroupRegistration ? (selectedGroupRegistration.status === "approved" ? "Đã tham gia" : "Đã gửi đơn") : "Gửi đơn đăng ký nhóm"}
            </button>
          </div>
        </section>

        {/* BAN */}
        <section className="register-form-card" style={{ flex: "1 1 400px", marginTop: "24px", padding: "24px" }}>
          <h3 style={{ color: "#d81b60", marginBottom: "16px" }}>Đăng ký ban</h3>
          
          <div className="register-form-group">
            <label htmlFor="department">Chọn ban</label>
            <select id="department" className="register-input" value={selectedDept} onChange={e => {
              setSelectedDept(e.target.value);
              setError("");
              setSuccess("");
            }}>
              <option value="">-- Chọn ban --</option>
              {departments.map((department) => {
                const id = department.unitId || department.id || department.departmentId;
                const name = department.unitName || department.departmentName || department.name;

                return (
                  <option key={id} value={id}>
                    {name}
                  </option>
                );
              })}
            </select>
          </div>

          {selectedDepartmentRegistration ? (
            <div className="act-card" style={{ padding: "16px", backgroundColor: selectedDepartmentRegistration.status === "approved" ? "#f0fdf4" : "#fffbeb", border: selectedDepartmentRegistration.status === "approved" ? "1px solid #bbf7d0" : "1px solid #fde68a", marginBottom: "16px" }}>
              <p style={{ color: selectedDepartmentRegistration.status === "approved" ? "#166534" : "#92400e", fontWeight: "600", margin: 0 }}>
                {selectedDepartmentRegistration.status === "approved" ? "Bạn đã là thành viên của ban này." : "Bạn đã gửi đơn đăng ký ban này, vui lòng chờ duyệt."}
              </p>
            </div>
          ) : (
            <div className="register-form-group">
              <label htmlFor="dept-reason">Lý do tham gia</label>
              <textarea
                id="dept-reason"
                className="register-textarea"
                placeholder="Nhập lý do bạn muốn tham gia ban..."
                rows="4"
                value={deptReason}
                onChange={e => setDeptReason(e.target.value)}
              />
            </div>
          )}

          <div className="register-form-actions">
            <button 
              type="button" 
              className="register-submit-btn" 
              onClick={handleRegisterDept}
              disabled={!!selectedDepartmentRegistration}
              style={{ opacity: selectedDepartmentRegistration ? 0.6 : 1, cursor: selectedDepartmentRegistration ? "not-allowed" : "pointer" }}
            >
              {selectedDepartmentRegistration ? (selectedDepartmentRegistration.status === "approved" ? "Đã tham gia" : "Đã gửi đơn") : "Gửi đơn đăng ký ban"}
            </button>
          </div>
        </section>

      </div>
    </main>
  );
}

export default MemberRegisterGroup;
