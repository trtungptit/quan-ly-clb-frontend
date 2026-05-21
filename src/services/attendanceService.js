import apiClient from "./apiClient";

/**
 * Lấy danh sách điểm danh của hoạt động (activity)
 * @param {string|number} activityId
 */
export const getActivityAttendance = async (activityId) => {
  return apiClient.get(`/api/attendance/activity/${activityId}`);
};

/**
 * Điểm danh thủ công cho một thành viên trong hoạt động (+1 điểm)
 * @param {string|number} activityId
 * @param {string|number} memberId
 * @param {string|number} checkedByUserId
 * @param {boolean} force - true để bỏ qua kiểm tra ngày (demo)
 */
export const markActivityAttendance = async (
  activityId,
  memberId,
  checkedByUserId,
  force = false
) => {
  return apiClient.post(
    `/api/attendance/activity/${activityId}/members/${memberId}?force=${force}`,
    { checkedByUserId }
  );
};

/**
 * Lấy danh sách điểm danh của chương trình thường niên
 * @param {string|number} programId
 */
export const getProgramAttendance = async (programId) => {
  return apiClient.get(`/api/attendance/program/${programId}`);
};

/**
 * Điểm danh thủ công cho một thành viên trong chương trình thường niên (+10 điểm)
 * @param {string|number} programId
 * @param {string|number} memberId
 * @param {string|number} checkedByUserId
 * @param {boolean} force - true để bỏ qua kiểm tra ngày (demo)
 */
export const markProgramAttendance = async (
  programId,
  memberId,
  checkedByUserId,
  force = false
) => {
  return apiClient.post(
    `/api/attendance/program/${programId}/members/${memberId}?force=${force}`,
    { checkedByUserId }
  );
};
