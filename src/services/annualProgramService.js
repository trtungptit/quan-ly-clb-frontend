// ============================================================
// services/annualProgramService.js
// Gọi backend API thật – không dùng localStorage.
// ============================================================

import apiClient from "./apiClient";

// GET /api/annual-programs
export const getAnnualPrograms = async () => {
  const data = await apiClient.get("/api/annual-programs");
  return Array.isArray(data) ? data : data?.data || [];
};

// GET /api/annual-programs/completed (Fallback if not exists)
export const getCompletedAnnualPrograms = async () => {
  try {
    const data = await apiClient.get("/api/annual-programs/completed");
    return Array.isArray(data) ? data : data?.data || [];
  } catch (err) {
    console.warn("Failed to fetch completed programs, fallback to client side filtering...", err);
    const all = await getAnnualPrograms();
    const now = new Date();
    return all.filter((p) => {
      const end = p.endDate ? new Date(p.endDate) : null;
      return end && end < now;
    });
  }
};

// POST /api/annual-programs
export const createAnnualProgram = async (programData) => {
  return apiClient.post("/api/annual-programs", programData);
};

// PATCH /api/annual-programs/{programId}
export const updateAnnualProgram = async (programId, data) => {
  return apiClient.patch(`/api/annual-programs/${programId}`, data);
};

// DELETE /api/annual-programs/{programId}
export const deleteAnnualProgram = async (programId) => {
  return apiClient.delete(`/api/annual-programs/${programId}`);
};
