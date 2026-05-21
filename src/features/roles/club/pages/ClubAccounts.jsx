import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../../../../context/AuthContext";
import {
  getAccounts,
  createAccountWithMember,
  updateAccountWithRole,
  toggleAccountStatusSafe,
} from "../../../../services/accountService";
import { getMembers } from "../../../../services/memberService";
import { getGroups, getDepartments } from "../../../../services/unitService";
import "../../member/styles/member-activity-management.css";

const MANAGER_ROLES = ["group_leader", "group_deputy", "department_leader", "department_deputy"];
const GROUP_ROLES   = ["group_leader", "group_deputy"];
const DEPT_ROLES    = ["department_leader", "department_deputy"];

const ROLE_LABELS = {
  member:            "Thành viên (Member)",
  group_leader:      "Trưởng Nhóm",
  group_deputy:      "Phó Nhóm",
  department_leader: "Trưởng Ban",
  department_deputy: "Phó Ban",
  club_leader:       "Trưởng CLB",
};

// Form cho create: không có memberId (backend tự sinh), có thông tin member mới
const EMPTY_CREATE_FORM = {
  fullName:      "",
  email:         "",
  phone:         "",
  gender:        "",
  dateOfBirth:   "",
  username:      "",
  password:      "",
  role:          "member",
  status:        "active",
  managedUnitId: "",
};

// Form cho edit: có userId + memberId (không được đổi)
const EMPTY_EDIT_FORM = {
  userId:        "",
  memberId:      "",
  username:      "",
  password:      "",
  role:          "member",
  status:        "active",
  managedUnitId: "",
};

function ClubAccounts() {
  const { currentUser } = useAuth();

  const [members, setMembers]           = useState([]);
  const [userAccounts, setUserAccounts] = useState([]);
  const [groups, setGroups]             = useState([]);
  const [departments, setDepartments]   = useState([]);
  const [searchTerm, setSearchTerm]     = useState("");
  const [filterRole, setFilterRole]     = useState("all");
  const [isModalOpen, setIsModalOpen]   = useState(false);
  const [isEditMode, setIsEditMode]     = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError]       = useState("");
  const [createForm, setCreateForm]     = useState(EMPTY_CREATE_FORM);
  const [editForm, setEditForm]         = useState(EMPTY_EDIT_FORM);
  // Tên member hiện tại để hiển thị readonly khi edit
  const [editMemberName, setEditMemberName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Sau khi tạo/sửa thành công: reload từ backend
  const reloadFromBackend = async () => {
    try {
      setLoading(true);
      setError("");

      const [accountsData, membersData, groupsData, departmentsData] = await Promise.all([
        getAccounts(),
        getMembers(),
        getGroups(),
        getDepartments(),
      ]);

      console.log("ClubAccounts accounts from backend", accountsData);
      console.log("ClubAccounts groups from backend", groupsData);
      console.log("ClubAccounts departments from backend", departmentsData);

      setUserAccounts(Array.isArray(accountsData) ? accountsData : []);
      setMembers(Array.isArray(membersData) ? membersData : []);
      setGroups(Array.isArray(groupsData) ? groupsData : []);
      setDepartments(Array.isArray(departmentsData) ? departmentsData : []);
    } catch (err) {
      console.error(err);
      setError(err.message || "Không thể tải danh sách tài khoản.");
      setUserAccounts([]);
      setMembers([]);
      setGroups([]);
      setDepartments([]);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { reloadFromBackend(); }, []);

  const displayAccounts = useMemo(() => {
    let list = userAccounts;
    if (filterRole !== "all") list = list.filter(a => a.role === filterRole);
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      list = list.filter(a => {
        const m = members.find(x => x.memberId === a.memberId);
        return (
          a.username.toLowerCase().includes(lower) ||
          (a.fullName && a.fullName.toLowerCase().includes(lower)) ||
          (m && m.fullName.toLowerCase().includes(lower))
        );
      });
    }
    return list;
  }, [userAccounts, filterRole, searchTerm, members]);

  // Xử lý thay đổi input cho form tạo mới
  const handleCreateChange = (e) => {
    const { name, value } = e.target;
    setFormError("");
    if (name === "role") {
      setCreateForm(prev => ({
        ...prev,
        role: value,
        managedUnitId: MANAGER_ROLES.includes(value) ? prev.managedUnitId : "",
      }));
    } else {
      setCreateForm(prev => ({ ...prev, [name]: value }));
    }
  };

  // Xử lý thay đổi input cho form edit
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setFormError("");
    if (name === "role") {
      setEditForm(prev => ({
        ...prev,
        role: value,
        managedUnitId: MANAGER_ROLES.includes(value) ? prev.managedUnitId : "",
      }));
    } else {
      setEditForm(prev => ({ ...prev, [name]: value }));
    }
  };

  // Validate chung: managedUnitId bắt buộc với manager role
  const validateManagerUnit = (role, managedUnitId) => {
    if (MANAGER_ROLES.includes(role) && !managedUnitId) {
      setFormError("Vui lòng chọn nhóm/ban quản lý.");
      return false;
    }
    return true;
  };

  const handleSaveCreate = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!createForm.fullName.trim()) {
      setFormError("Họ và tên thành viên không được để trống.");
      return;
    }
    // Khi tạo mới: không validate cứng managedUnitId ở frontend
    // Backend sẽ kiểm tra và trả lỗi rõ nếu role manager mà chưa thuộc nhóm/ban

    setIsSubmitting(true);
    try {
      const managedUnitId = MANAGER_ROLES.includes(createForm.role)
        ? (createForm.managedUnitId || null)
        : null;

      // Tuyệt đối KHÔNG gửi memberId khi tạo mới
      await createAccountWithMember({
        fullName:      createForm.fullName.trim(),
        email:         createForm.email.trim() || "",
        phone:         createForm.phone.trim() || "",
        gender:        createForm.gender || "",
        dateOfBirth:   createForm.dateOfBirth || null,
        username:      createForm.username,
        password:      createForm.password,
        role:          createForm.role,
        status:        createForm.status,
        managedUnitId,
      });
      alert("Tạo tài khoản mới thành công!");
      await reloadFromBackend();
      setIsModalOpen(false);
      setCreateForm(EMPTY_CREATE_FORM);
    } catch (err) {
      setFormError(err.message || "Đã có lỗi xảy ra. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!validateManagerUnit(editForm.role, editForm.managedUnitId)) return;

    setIsSubmitting(true);
    try {
      const managedUnitId = MANAGER_ROLES.includes(editForm.role)
        ? (editForm.managedUnitId || null)
        : null;

      const activeUser = currentUser || JSON.parse(localStorage.getItem("currentUser") || "null");

      // Edit: chỉ gửi username, password (nếu nhập), role, status, managedUnitId
      // KHÔNG gửi memberId
      await updateAccountWithRole(
        editForm.userId,
        {
          username:      editForm.username,
          password:      editForm.password,
          role:          editForm.role,
          status:        editForm.status,
          memberId:      editForm.memberId, // chỉ dùng nội bộ localStorage, không gửi backend
          managedUnitId,
        },
        activeUser
      );
      alert("Cập nhật tài khoản và phân quyền thành công!");
      await reloadFromBackend();
      setIsModalOpen(false);
    } catch (err) {
      setFormError(err.message || "Đã có lỗi xảy ra. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenAdd = () => {
    setCreateForm(EMPTY_CREATE_FORM);
    setFormError("");
    setIsEditMode(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (acc) => {
    // Lấy managedUnitId trực tiếp từ backend data
    let managedUnitId = acc.managedUnitId || "";

    const member = members.find(m => m.memberId === acc.memberId);
    setEditMemberName(acc.fullName || member?.fullName || "Không xác định");

    setEditForm({
      userId:        acc.userId,
      memberId:      acc.memberId || "",
      username:      acc.username,
      password:      acc.password || "",
      role:          acc.role,
      status:        acc.status,
      managedUnitId,
    });
    setFormError("");
    setIsEditMode(true);
    setIsModalOpen(true);
  };

  const handleToggleStatus = async (userId) => {
    try {
      const activeUser = currentUser || JSON.parse(localStorage.getItem("currentUser") || "null");
      const accountToToggle = userAccounts.find(a => a.userId === userId);
      if (!accountToToggle) return;

      await toggleAccountStatusSafe(userId, activeUser, accountToToggle.status);
      await reloadFromBackend();
    } catch (err) {
      alert(err.message);
    }
  };

  // Derived booleans cho form hiện tại
  const currentRole          = isEditMode ? editForm.role          : createForm.role;
  const currentManagedUnitId = isEditMode ? editForm.managedUnitId : createForm.managedUnitId;
  const isGroupRole          = GROUP_ROLES.includes(currentRole);
  const isDeptRole           = DEPT_ROLES.includes(currentRole);
  const isManagerRole        = MANAGER_ROLES.includes(currentRole);

  const handleChange    = isEditMode ? handleEditChange   : handleCreateChange;
  const currentFormData = isEditMode ? editForm           : createForm;

  // Input style helper
  const inputStyle = { width: "100%", padding: "8px", border: "1px solid #ddd", borderRadius: "4px", boxSizing: "border-box" };

  return (
    <main className="member-activity-page" style={{ padding: "24px" }}>
      {/* Header */}
      <div className="act-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "24px" }}>
        <div>
          <h1 style={{ color: "#d81b60", marginBottom: "8px" }}>Quản lý Tài khoản</h1>
          <p>Phân quyền và quản lý tài khoản đăng nhập</p>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <input
            type="text"
            placeholder="Tìm username, tên..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{ padding: "8px 12px", border: "1px solid #ddd", borderRadius: "8px", outline: "none", width: "250px" }}
          />
          <select
            value={filterRole}
            onChange={e => setFilterRole(e.target.value)}
            style={{ padding: "8px 12px", border: "1px solid #ddd", borderRadius: "8px", outline: "none" }}
          >
            <option value="all">Tất cả Roles</option>
            {Object.entries(ROLE_LABELS).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
          <button className="act-btn-primary" onClick={handleOpenAdd}>+ Tạo tài khoản</button>
        </div>
      </div>

      {/* Table */}
      <div className="act-card" style={{ padding: "0", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead style={{ backgroundColor: "#ffebee" }}>
            <tr style={{ color: "#d81b60" }}>
              {["Username", "Người sở hữu", "Vai trò (Role)", "Trạng thái", "Hành động"].map(h => (
                <th key={h} style={{ padding: "16px", borderBottom: "2px solid #ffcdd2" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} style={{ padding: "24px", textAlign: "center", color: "#888" }}>
                  Đang tải danh sách tài khoản...
                </td>
              </tr>
            )}
            {!loading && error && (
              <tr>
                <td colSpan={5} style={{ padding: "24px", textAlign: "center", color: "#d32f2f" }}>
                  {error}
                </td>
              </tr>
            )}
            {!loading && !error && displayAccounts.map(acc => {
              const m = members.find(x => x.memberId === acc.memberId);
              return (
                <tr key={acc.userId} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: "16px", fontWeight: "600", color: "#333" }}>{acc.username}</td>
                  <td style={{ padding: "16px", color: "#555" }}>
                    {acc.fullName || m?.fullName || <span style={{ color: "#aaa" }}>Chưa liên kết</span>}
                  </td>
                  <td style={{ padding: "16px" }}>
                    <span
                      className="act-badge badge-group"
                      style={{
                        backgroundColor: acc.role === "club_leader" ? "#d81b60" : "#bbdefb",
                        color: acc.role === "club_leader" ? "#fff" : "#1976d2",
                      }}
                    >
                      {ROLE_LABELS[acc.role] || acc.role}
                    </span>
                  </td>
                  <td style={{ padding: "16px" }}>
                    <span className={`act-badge ${acc.status === "active" ? "badge-group" : "badge-closed"}`}>
                      {acc.status === "active" ? "Hoạt động" : "Khóa"}
                    </span>
                  </td>
                  <td style={{ padding: "16px" }}>
                    <button
                      style={{ background: "none", border: "none", color: "#1976d2", cursor: "pointer", marginRight: "12px", fontWeight: "500" }}
                      onClick={() => handleOpenEdit(acc)}
                    >
                      Sửa &amp; Phân quyền
                    </button>
                    <button
                      style={{
                        background: "none", border: "none",
                        color: acc.status === "active" ? "#d32f2f" : "#2e7d32",
                        cursor: "pointer", fontWeight: "500", fontSize: "13px",
                      }}
                      onClick={() => handleToggleStatus(acc.userId)}
                    >
                      {acc.status === "active" ? "Khóa" : "Mở khóa"}
                    </button>
                  </td>
                </tr>
              );
            })}
            {!loading && !error && displayAccounts.length === 0 && (
              <tr>
                <td colSpan={5} style={{ padding: "24px", textAlign: "center", color: "#999" }}>
                  Không có tài khoản nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }}>
          <div style={{ backgroundColor: "#fff", padding: "24px", borderRadius: "8px", width: "560px", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2 style={{ color: "#d81b60", margin: 0 }}>
                {isEditMode ? "Sửa & Phân quyền" : "Tạo Tài khoản mới"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{ background: "none", border: "none", fontSize: "20px", cursor: "pointer", color: "#666" }}
              >
                &times;
              </button>
            </div>

            {/* Lỗi hiển thị rõ (từ backend 400 hoặc validate) */}
            {formError && (
              <div style={{
                padding: "12px 16px", marginBottom: "16px",
                backgroundColor: "#ffebee", border: "1px solid #ef9a9a",
                borderRadius: "6px", color: "#c62828", fontSize: "14px",
              }}>
                ⚠️ {formError}
              </div>
            )}

            <form
              onSubmit={isEditMode ? handleSaveEdit : handleSaveCreate}
              style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            >
              {/* ====== FORM TẠO MỚI ====== */}
              {!isEditMode && (
                <>
                  {/* Thông tin thành viên mới */}
                  <div style={{ padding: "12px", backgroundColor: "#fce4ec", borderRadius: "8px", border: "1px solid #f48fb1" }}>
                    <div style={{ fontWeight: "600", color: "#c2185b", marginBottom: "12px", fontSize: "14px" }}>
                      📋 Thông tin thành viên mới
                    </div>

                    {/* fullName */}
                    <div style={{ marginBottom: "10px" }}>
                      <label style={{ display: "block", marginBottom: "4px", fontSize: "13px", fontWeight: "500", color: "#555" }}>
                        Họ và tên <span style={{ color: "red" }}>*</span>
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        value={createForm.fullName}
                        onChange={handleCreateChange}
                        placeholder="Nhập họ và tên..."
                        style={{ ...inputStyle, border: "1px solid #f48fb1" }}
                        required
                      />
                    </div>

                    {/* email + phone */}
                    <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: "block", marginBottom: "4px", fontSize: "13px", fontWeight: "500", color: "#555" }}>Email</label>
                        <input
                          type="email"
                          name="email"
                          value={createForm.email}
                          onChange={handleCreateChange}
                          placeholder="email@example.com"
                          style={{ ...inputStyle, border: "1px solid #f48fb1" }}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: "block", marginBottom: "4px", fontSize: "13px", fontWeight: "500", color: "#555" }}>Số điện thoại</label>
                        <input
                          type="text"
                          name="phone"
                          value={createForm.phone}
                          onChange={handleCreateChange}
                          placeholder="0xxxxxxxxx"
                          style={{ ...inputStyle, border: "1px solid #f48fb1" }}
                        />
                      </div>
                    </div>

                    {/* gender + dateOfBirth */}
                    <div style={{ display: "flex", gap: "10px" }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: "block", marginBottom: "4px", fontSize: "13px", fontWeight: "500", color: "#555" }}>Giới tính</label>
                        <select
                          name="gender"
                          value={createForm.gender}
                          onChange={handleCreateChange}
                          style={{ ...inputStyle, border: "1px solid #f48fb1" }}
                        >
                          <option value="">-- Chọn --</option>
                          <option value="male">Nam</option>
                          <option value="female">Nữ</option>
                          <option value="other">Khác</option>
                        </select>
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: "block", marginBottom: "4px", fontSize: "13px", fontWeight: "500", color: "#555" }}>Ngày sinh</label>
                        <input
                          type="date"
                          name="dateOfBirth"
                          value={createForm.dateOfBirth}
                          onChange={handleCreateChange}
                          style={{ ...inputStyle, border: "1px solid #f48fb1" }}
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* ====== FORM EDIT: hiển thị tên member readonly ====== */}
              {isEditMode && (
                <div style={{ padding: "12px", backgroundColor: "#fce4ec", borderRadius: "8px", border: "1px solid #f48fb1" }}>
                  <label style={{ display: "block", marginBottom: "6px", fontWeight: "500", color: "#c2185b" }}>Thành viên</label>
                  <div style={{ padding: "8px 12px", backgroundColor: "#fff", border: "1px solid #f48fb1", borderRadius: "4px", color: "#333" }}>
                    {editMemberName}
                    <span style={{ color: "#888", fontSize: "13px", marginLeft: "8px" }}>(không thể thay đổi)</span>
                  </div>
                </div>
              )}

              {/* Username + Password */}
              <div style={{ display: "flex", gap: "12px" }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>
                    Username <span style={{ color: "red" }}>*</span>
                  </label>
                  <input
                    type="text"
                    name="username"
                    value={currentFormData.username}
                    onChange={handleChange}
                    style={inputStyle}
                    required
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>
                    {isEditMode ? "Password (bỏ trống = không đổi)" : <>Password <span style={{ color: "red" }}>*</span></>}
                  </label>
                  <input
                    type="text"
                    name="password"
                    value={currentFormData.password}
                    onChange={handleChange}
                    style={inputStyle}
                    required={!isEditMode}
                  />
                </div>
              </div>

              {/* Role + Status */}
              <div style={{ display: "flex", gap: "12px" }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>
                    Vai trò (Role) <span style={{ color: "red" }}>*</span>
                  </label>
                  <select
                    name="role"
                    value={currentFormData.role}
                    onChange={handleChange}
                    style={inputStyle}
                  >
                    {Object.entries(ROLE_LABELS).map(([v, l]) => (
                      <option key={v} value={v}>{l}</option>
                    ))}
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", marginBottom: "4px", fontWeight: "500" }}>
                    Trạng thái <span style={{ color: "red" }}>*</span>
                  </label>
                  <select
                    name="status"
                    value={currentFormData.status}
                    onChange={handleChange}
                    style={inputStyle}
                  >
                    <option value="active">Hoạt động</option>
                    <option value="inactive">Khóa</option>
                  </select>
                </div>
              </div>

              {/* Nhóm selector — chỉ hiện khi role = group_leader / group_deputy */}
              {isGroupRole && (
                <div style={{ padding: "12px", backgroundColor: "#e3f2fd", borderRadius: "8px", border: "1px solid #bbdefb" }}>
                  <label style={{ display: "block", marginBottom: "4px", fontWeight: "500", color: "#1565c0" }}>
                    Chọn Nhóm quản lý <span style={{ color: "red" }}>*</span>
                  </label>
                  <select
                    name="managedUnitId"
                    value={currentFormData.managedUnitId}
                    onChange={handleChange}
                    style={{
                      width: "100%", padding: "8px", borderRadius: "4px",
                      border: (!currentManagedUnitId && formError) ? "1px solid red" : "1px solid #90caf9",
                    }}
                  >
                    <option value="">-- Chọn Nhóm --</option>
                    {groups
                      .filter((g) => !g.status || String(g.status).toLowerCase() === "active")
                      .map((g) => {
                        const id = g.unitId || g.id || g.groupId;
                        const name = g.unitName || g.groupName || g.name;

                        if (!id) return null;

                        return (
                          <option key={id} value={id}>
                            {name || id}
                          </option>
                        );
                      })}
                  </select>
                  {!isEditMode && (
                    <div style={{ fontSize: "12px", color: "#e65100", marginTop: "4px" }}>
                      ⚠️ Lưu ý: Người mới chưa thuộc nhóm nào. Backend sẽ từ chối và hiển thị lỗi rõ nếu quy định membership chưa thoả mãn.
                    </div>
                  )}
                </div>
              )}

              {/* Ban selector — chỉ hiện khi role = department_leader / department_deputy */}
              {isDeptRole && (
                <div style={{ padding: "12px", backgroundColor: "#fff3e0", borderRadius: "8px", border: "1px solid #ffe0b2" }}>
                  <label style={{ display: "block", marginBottom: "4px", fontWeight: "500", color: "#e65100" }}>
                    Chọn Ban quản lý <span style={{ color: "red" }}>*</span>
                  </label>
                  <select
                    name="managedUnitId"
                    value={currentFormData.managedUnitId}
                    onChange={handleChange}
                    style={{
                      width: "100%", padding: "8px", borderRadius: "4px",
                      border: (!currentManagedUnitId && formError) ? "1px solid red" : "1px solid #ffcc80",
                    }}
                  >
                    <option value="">-- Chọn Ban --</option>
                    {departments
                      .filter((d) => !d.status || String(d.status).toLowerCase() === "active")
                      .map((d) => {
                        const id = d.unitId || d.id || d.departmentId;
                        const name = d.unitName || d.departmentName || d.name;

                        if (!id) return null;

                        return (
                          <option key={id} value={id}>
                            {name || id}
                          </option>
                        );
                      })}
                  </select>
                  {!isEditMode && (
                    <div style={{ fontSize: "12px", color: "#e65100", marginTop: "4px" }}>
                      ⚠️ Lưu ý: Người mới chưa thuộc ban nào. Backend sẽ từ chối và hiển thị lỗi rõ nếu quy định membership chưa thoả mãn.
                    </div>
                  )}
                </div>
              )}

              {/* Hint khi không phải manager role */}
              {!isManagerRole && (
                <div style={{ fontSize: "13px", color: "#888", padding: "8px 12px", backgroundColor: "#f9f9f9", borderRadius: "6px" }}>
                  Role này không yêu cầu chọn nhóm/ban quản lý.
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px", marginTop: "8px" }}>
                <button
                  type="button"
                  className="act-btn-outline"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSubmitting}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="act-btn-primary"
                  disabled={isSubmitting}
                  style={{ opacity: isSubmitting ? 0.7 : 1 }}
                >
                  {isSubmitting ? "Đang lưu..." : "Lưu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default ClubAccounts;
