// ============================================================
// services/programRegistrationService.js (Program Participations)
// Gọi backend API thật – không dùng localStorage.
// ============================================================

import apiClient from "./apiClient";

/**
 * GET /api/program-participations
 * @param {Object} params – { memberId, programId, ... } tùy chọn
 */
export const getProgramParticipations = async (params = {}) => {
  const cleanParams = {};
  Object.keys(params).forEach((key) => {
    if (params[key] !== undefined && params[key] !== null) {
      cleanParams[key] = params[key];
    }
  });
  const qs = new URLSearchParams(cleanParams).toString();
  const path = qs ? `/api/program-participations?${qs}` : "/api/program-participations";
  const data = await apiClient.get(path);
  return Array.isArray(data) ? data : data?.data || [];
};

/**
 * GET /api/program-participations?programId={programId}&status=approved
 * Fallback to client-side filtering if status query param not supported by backend.
 */
export const getProgramParticipationsByProgram = async (programId) => {
  try {
    const data = await getProgramParticipations({ programId, status: "approved" });
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.warn("Failed to get program participations with status filter, trying without...", err);
    const data = await getProgramParticipations({ programId });
    return (Array.isArray(data) ? data : []).filter(
      (p) => String(p.status || "").toLowerCase() === "approved"
    );
  }
};

// POST /api/program-participations
export const createProgramParticipation = async (participationData) => {
  return apiClient.post("/api/program-participations", participationData);
};

// PUT /api/program-participations/{participationId}/status
export const updateProgramParticipationStatus = async (participationId, status) => {
  return apiClient.put(`/api/program-participations/${participationId}/status`, { status });
};

// PUT /api/program-participations/{participationId}/cancel
export const cancelProgramParticipation = async (participationId) => {
  return apiClient.put(`/api/program-participations/${participationId}/cancel`, {});
};

// Alias backward compatibility
export const registerProgram = (programId, memberId) =>
  createProgramParticipation({ programId, memberId });

export const approveProgramRegistration = (participationId) =>
  updateProgramParticipationStatus(participationId, "approved");

export const rejectProgramRegistration = (participationId) =>
  updateProgramParticipationStatus(participationId, "rejected");

export const cancelProgramRegistration = (participationId) =>
  cancelProgramParticipation(participationId);
