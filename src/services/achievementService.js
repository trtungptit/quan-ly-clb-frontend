// ============================================================
// services/achievementService.js
// Gọi backend API thật – không dùng localStorage.
// ============================================================

import apiClient from "./apiClient";

// GET /api/achievements (with optional query parameters)
export const getAchievements = async (params) => {
  let url = "/api/achievements";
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

// GET /api/achievements?programId={programId}
export const getAchievementsByProgram = async (programId) => {
  return getAchievements({ programId });
};

// GET /api/achievements/member/{memberId}
export const getAchievementsByMember = async (memberId) => {
  const data = await apiClient.get(`/api/achievements/member/${encodeURIComponent(memberId)}`);
  return Array.isArray(data) ? data : data?.data || [];
};

// POST /api/achievements
export const createAchievement = async (achievementData) => {
  return apiClient.post("/api/achievements", achievementData);
};

// PATCH /api/achievements/{achievementId}
export const updateAchievement = async (achievementId, data) => {
  return apiClient.patch(`/api/achievements/${achievementId}`, data);
};

// DELETE /api/achievements/{achievementId}
export const deleteAchievement = async (achievementId) => {
  return apiClient.delete(`/api/achievements/${achievementId}`);
};
