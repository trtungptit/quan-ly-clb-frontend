// ============================================================
// services/unitRegistrationService.js
// Gọi backend API thật cho đơn đăng ký nhóm/ban.
// ============================================================

import apiClient from "./apiClient";

// POST /api/unit-registrations
export const createUnitRegistration = async (payload) => {
  console.log("POST /api/unit-registrations payload", payload);
  return apiClient.post("/api/unit-registrations", payload);
};

// GET /api/unit-registrations (với query params như managerUserId, memberId, unitId...)
export const getUnitRegistrations = async (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  const path = qs ? `/api/unit-registrations?${qs}` : "/api/unit-registrations";
  const data = await apiClient.get(path);
  return Array.isArray(data) ? data : data?.data || [];
};

// GET /api/unit-registrations/member/{memberId}
export const getUnitRegistrationsByMember = async (memberId) => {
  if (!memberId) throw new Error("Thiếu memberId.");
  const data = await apiClient.get(
    `/api/unit-registrations/member/${encodeURIComponent(memberId)}`
  );
  const raw = Array.isArray(data) ? data : data?.data || [];
  return raw.map((item) => ({
    ...item,
    id: item.id || item.registrationId,
    registrationId: item.id || item.registrationId,
    unitName: item.unitName || item.groupName || item.departmentName || "",
    unitType: String(item.unitType || item.type || "").toLowerCase(),
    note: item.note || item.reason || "",
    status: String(item.status || "").toLowerCase(),
    createdAt: item.createdAt || item.registerDate || item.createdDate,
  }));
};

// PUT /api/unit-registrations/{id}/status
export const updateUnitRegistrationStatus = async (id, status) => {
  console.log("PUT /api/unit-registrations status", id, status);
  return apiClient.put(`/api/unit-registrations/${id}/status`, { status });
};

// GET /api/unit-registrations?managerUserId={managerUserId}
export const getUnitRegistrationsForManager = async (managerUserId) => {
  if (!managerUserId) throw new Error("Thiếu managerUserId.");
  const data = await apiClient.get(
    `/api/unit-registrations?managerUserId=${encodeURIComponent(managerUserId)}`
  );
  const raw = Array.isArray(data) ? data : data?.data || [];
  return raw.map((item) => ({
    ...item,
    id: item.id || item.registrationId,
    registrationId: item.id || item.registrationId,
    memberName: item.memberName || item.fullName || item.memberFullName || "Chưa có tên",
    unitName: item.unitName || item.groupName || item.departmentName || "Chưa có tên đơn vị",
    unitType: String(item.unitType || item.type || "").toLowerCase(),
    note: item.note || item.reason || "",
    status: String(item.status || "").toLowerCase(),
    createdAt: item.createdAt || item.registerDate || item.createdDate,
  }));
};
