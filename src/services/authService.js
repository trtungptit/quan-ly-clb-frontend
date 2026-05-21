// ============================================================
// services/authService.js
// Các API liên quan đến xác thực.
// ============================================================

import apiClient from "./apiClient";

// POST /api/auth/login
export const login = async (username, password) => {
  return apiClient.post("/api/auth/login", { username, password });
};

// GET /api/auth/me/{userId}
export const getMe = async (userId) => {
  if (!userId) throw new Error("Thiếu userId.");
  return apiClient.get(`/api/auth/me/${userId}`);
};
