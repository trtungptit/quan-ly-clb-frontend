// ============================================================
// services/memberService.js
// Gọi backend API thật – không dùng localStorage cho dữ liệu.
// ============================================================

import apiClient from "./apiClient";

// GET /api/members
export const getMembers = async () => {
  const data = await apiClient.get("/api/members");
  return Array.isArray(data) ? data : data?.data || [];
};

// GET /api/members/{memberId}
export const getMemberByIdAsync = async (memberId) => {
  return apiClient.get(`/api/members/${memberId}`);
};

// Backward compat: sync version reads from pre-loaded list
export const getMemberById = (memberId, membersList = []) =>
  membersList.find((m) => m.memberId === memberId) || null;

// GET /api/members/managed?managerUserId={managerUserId}
export const getManagedMembers = async (managerUserId) => {
  if (!managerUserId) throw new Error("Thiếu managerUserId.");
  const data = await apiClient.get(
    `/api/members/managed?managerUserId=${encodeURIComponent(managerUserId)}`
  );
  return Array.isArray(data) ? data : data?.data || [];
};


// GET /api/members/{memberId}/units
// Trả các nhóm/ban thật mà member đang thuộc về từ bảng member_units.
export const getMemberUnits = async (memberId) => {
  if (!memberId) throw new Error("Thiếu memberId.");
  const data = await apiClient.get(`/api/members/${encodeURIComponent(memberId)}/units`);
  return Array.isArray(data) ? data : data?.data || [];
};

// PATCH /api/members/{memberId}
export const updateMember = async (memberId, data) => {
  return apiClient.patch(`/api/members/${memberId}`, data);
};

// PATCH /api/member-units/{memberUnitId}?managerUserId={managerUserId}
export const updateMemberUnit = async (memberUnitId, managerUserId, payload) => {
  if (!memberUnitId) throw new Error("Thiếu memberUnitId.");
  if (!managerUserId) throw new Error("Thiếu managerUserId.");
  console.log("PATCH /api/member-units", { memberUnitId, managerUserId, payload });
  return apiClient.patch(
    `/api/member-units/${memberUnitId}?managerUserId=${encodeURIComponent(managerUserId)}`,
    payload
  );
};
