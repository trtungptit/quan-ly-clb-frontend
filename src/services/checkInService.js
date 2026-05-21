import apiClient from "./apiClient";

/**
 * Tạo phiên điểm danh QR cho một hoạt động
 * @param {string|number} activityId
 * @param {Object} data - { expiresInMinutes, ... }
 */
export const createActivityCheckInSession = async (activityId, data = {}) => {
  return apiClient.post(`/api/check-in-sessions/activity/${activityId}`, data);
};

/**
 * Tạo phiên điểm danh QR cho một chương trình thường niên
 * @param {string|number} programId
 * @param {Object} data - { expiresInMinutes, ... }
 */
export const createProgramCheckInSession = async (programId, data = {}) => {
  return apiClient.post(`/api/check-in-sessions/program/${programId}`, data);
};

/**
 * Lấy thông tin phiên điểm danh theo token
 * @param {string} token
 */
export const getCheckInSession = async (token) => {
  return apiClient.get(`/api/check-in-sessions/${token}`);
};

/**
 * Thực hiện điểm danh
 * @param {string} token
 * @param {Object} data - { memberId, userId }
 */
export const submitCheckIn = async (token, data) => {
  return apiClient.post(`/api/check-in/${token}`, data);
};
