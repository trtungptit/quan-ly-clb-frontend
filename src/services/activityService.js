// ============================================================
// services/activityService.js
// Gọi backend API thật – không dùng localStorage.
// Chuẩn hóa payload để khớp ActivityRequest của backend.
// ============================================================

import apiClient from "./apiClient";

const toActivityPayload = (data = {}) => {
  const unitId = data.unitId || data.groupId || data.departmentId || null;
  const managerUserId = data.managerUserId || data.createdBy || data.userId || null;

  return {
    ...data,
    name: data.name || data.activityName,
    activityName: data.activityName || data.name,
    unitId,
    managerUserId,
  };
};

// GET /api/activities
export const getActivities = async (params) => {
  let url = "/api/activities";
  if (params) {
    const cleanParams = {};
    Object.keys(params).forEach((key) => {
      if (params[key] !== undefined && params[key] !== null) {
        cleanParams[key] = params[key];
      }
    });
    const qs = new URLSearchParams(cleanParams).toString();
    if (qs) {
      url += `?${qs}`;
    }
  }
  const data = await apiClient.get(url);
  return Array.isArray(data) ? data : data?.data || [];
};

// GET /api/activities?managerUserId={managerUserId}
export const getActivitiesByManager = async (managerUserId) => {
  return getActivities({ managerUserId });
};

// GET /api/activities?memberId={memberId}
export const getActivitiesByMember = async (memberId) => {
  return getActivities({ memberId });
};

// GET /api/activities?unitId={unitId}
export const getActivitiesByUnit = async (unitId) => {
  return getActivities({ unitId });
};

// POST /api/activities
export const createActivity = async (activityData) => {
  return apiClient.post("/api/activities", toActivityPayload(activityData));
};

// PATCH /api/activities/{activityId}
export const updateActivity = async (activityId, data) => {
  return apiClient.patch(`/api/activities/${activityId}`, toActivityPayload(data));
};

// DELETE /api/activities/{activityId}?managerUserId=...
export const deleteActivity = async (activityId, managerUserId) => {
  const qs = managerUserId ? `?managerUserId=${encodeURIComponent(managerUserId)}` : "";
  return apiClient.delete(`/api/activities/${activityId}${qs}`);
};
