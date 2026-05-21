// ============================================================
// services/accountService.js
// Gọi backend API thật – không dùng localStorage cho dữ liệu.
// Chỉ dùng localStorage cho: token, currentUser (phiên đăng nhập).
// ============================================================

import apiClient from "./apiClient";

// GET /api/accounts
export const getAccounts = async () => {
  const data = await apiClient.get("/api/accounts");
  return Array.isArray(data) ? data : data?.data || [];
};

// POST /api/accounts – tạo account + member mới
export const createAccountWithMember = async (data) => {
  const {
    fullName, email, phone, gender, dateOfBirth,
    username, password, role, status, managedUnitId,
  } = data;

  if (!fullName || !fullName.trim()) throw new Error("Họ và tên thành viên không được để trống.");
  if (!username || !username.trim()) throw new Error("Username không được để trống.");
  if (!password || !password.trim()) throw new Error("Password không được để trống.");

  const isManagerRole = ["group_leader", "group_deputy", "department_leader", "department_deputy"].includes(role);
  if (isManagerRole && !managedUnitId) throw new Error("Bạn phải chọn Nhóm/Ban khi phân quyền quản lý.");

  const payload = {
    fullName: fullName.trim(),
    email: email || "",
    phone: phone || "",
    gender: gender || "",
    dateOfBirth: dateOfBirth || null,
    username: username.trim(),
    password: password.trim(),
    role,
    status: status || "active",
    managedUnitId: managedUnitId || null,
  };

  console.log("CREATE ACCOUNT PAYLOAD", payload);
  return apiClient.post("/api/accounts", payload);
};

// PATCH /api/accounts/{userId}?currentUserId={currentUserId}
export const updateAccountWithRole = async (userId, data, currentUser) => {
  if (!currentUser?.userId) {
    throw new Error("Không xác định được người đang thao tác.");
  }

  const { username, password, role, status, managedUnitId } = data;

  if (userId === currentUser?.userId) {
    if (role !== "club_leader" && role !== "admin" || status === "inactive") {
      throw new Error("Không thể hạ quyền hoặc khóa tài khoản Trưởng CLB/Admin đang đăng nhập.");
    }
  }

  if (!username) throw new Error("Username không được để trống.");

  const isManagerRole = ["group_leader", "group_deputy", "department_leader", "department_deputy"].includes(role);
  if (isManagerRole && !managedUnitId) throw new Error("Vui lòng chọn nhóm/ban quản lý.");

  const body = {
    username,
    role,
    status,
    managedUnitId: managedUnitId || null,
    ...(password ? { password } : {}),
  };

  console.log("PATCH account userId", userId, "body", body);
  return apiClient.patch(`/api/accounts/${userId}?currentUserId=${encodeURIComponent(currentUser.userId)}`, body);
};

// Toggle status (active/inactive)
export const toggleAccountStatusSafe = async (userId, currentUser, currentStatus) => {
  if (!currentUser?.userId) {
    throw new Error("Không xác định được người đang thao tác.");
  }
  if (userId === currentUser.userId) {
    throw new Error("Không thể khóa tài khoản đang đăng nhập.");
  }

  const normalizedStatus = String(currentStatus || "").toLowerCase();
  const newStatus = normalizedStatus === "active" ? "inactive" : "active";

  console.log("Toggle account status", { targetUserId: userId, newStatus });
  return apiClient.patch(`/api/accounts/${userId}?currentUserId=${encodeURIComponent(currentUser.userId)}`, { status: newStatus });
};

// Giữ backward compat
export const getAccountById = (userId, accounts = []) =>
  accounts.find((a) => a.userId === userId) || null;

export const updateAccount = (userId, data, currentUser) =>
  updateAccountWithRole(userId, data, currentUser);
