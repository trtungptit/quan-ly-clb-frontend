// ============================================================
// services/activityRegistrationService.js
// Gọi backend API thật – không dùng localStorage.
// ============================================================

import apiClient from "./apiClient";

// POST /api/activity-registrations
export const createActivityRegistration = async (data) => {
  return apiClient.post("/api/activity-registrations", data);
};

// GET /api/activity-registrations (with optional query params)
export const getActivityRegistrations = async (params = {}) => {
  const cleanParams = {};
  Object.keys(params).forEach((key) => {
    if (params[key] !== undefined && params[key] !== null) {
      cleanParams[key] = params[key];
    }
  });
  const qs = new URLSearchParams(cleanParams).toString();
  const path = qs ? `/api/activity-registrations?${qs}` : "/api/activity-registrations";
  const data = await apiClient.get(path);
  return Array.isArray(data) ? data : data?.data || [];
};

// GET /api/activity-registrations?managerUserId={managerUserId}
export const getActivityRegistrationsByManager = async (managerUserId) => {
  return getActivityRegistrations({ managerUserId });
};

// GET /api/activity-registrations/member/{memberId}
export const getActivityRegistrationsByMember = async (memberId) => {
  const data = await apiClient.get(
    `/api/activity-registrations/member/${encodeURIComponent(memberId)}`
  );
  return Array.isArray(data) ? data : data?.data || [];
};

// PUT /api/activity-registrations/{id}/status
export const updateActivityRegistrationStatus = async (id, status) => {
  return apiClient.put(`/api/activity-registrations/${id}/status`, { status });
};

// PUT /api/activity-registrations/{id}/cancel
export const cancelActivityRegistration = async (id) => {
  return apiClient.put(`/api/activity-registrations/${id}/cancel`, {});
};

// Backward compatibility aliases
export const approveActivityRegistration = (id) =>
  updateActivityRegistrationStatus(id, "approved");

export const rejectActivityRegistration = (id) =>
  updateActivityRegistrationStatus(id, "rejected");

export const getRegistrationsByActivity = (activityId, allRegistrations = []) =>
  allRegistrations.filter((r) => r.activityId === activityId);
