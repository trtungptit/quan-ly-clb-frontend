import apiClient from "./apiClient";

/**
 * Lấy điểm hoạt động của một thành viên theo tháng
 * @param {string} memberId
 * @param {number} year
 * @param {number} month  (1-12)
 */
export const getMemberMonthlyPoints = async (memberId, year, month) => {
  return apiClient.get(
    `/api/activity-points/member/${memberId}?year=${year}&month=${month}`
  );
};

/**
 * Lấy danh sách điểm hoạt động của tất cả thành viên theo tháng (Chủ tịch/Quản lý)
 * @param {number} year
 * @param {number} month  (1-12)
 */
export const getMonthlyPoints = async (year, month) => {
  return apiClient.get(`/api/activity-points?year=${year}&month=${month}`);
};

/**
 * Gửi cảnh báo tháng cho những thành viên dưới điểm tối thiểu
 * @param {number} year
 * @param {number} month  (1-12)
 */
export const sendMonthlyWarning = async (year, month) => {
  return apiClient.post(
    `/api/activity-points/send-monthly-warning?year=${year}&month=${month}`
  );
};
