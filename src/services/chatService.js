import apiClient from "./apiClient";

/**
 * Lấy danh sách các phòng chat mà user thuộc về/quản lý
 * @param {Object} params
 * @param {string} [params.memberId]
 * @param {string} [params.userId]
 */
export const getChatRooms = async ({ memberId, userId }) => {
  if (memberId) {
    return apiClient.get(`/api/chat/rooms?memberId=${encodeURIComponent(memberId)}`);
  } else if (userId) {
    return apiClient.get(`/api/chat/rooms?userId=${encodeURIComponent(userId)}`);
  }
  return [];
};

/**
 * Lấy danh sách tin nhắn cũ trong nhóm/ban
 * @param {string} unitId
 * @param {Object} [params]
 * @param {string} [params.memberId]
 * @param {string} [params.userId]
 */
export const getChatMessages = async (unitId, { memberId, userId } = {}) => {
  if (!unitId) return [];
  if (!memberId && !userId) {
    throw new Error("memberId or userId is required to load chat messages");
  }

  let query = "";
  if (memberId) {
    query = `?memberId=${encodeURIComponent(memberId)}`;
  } else if (userId) {
    query = `?userId=${encodeURIComponent(userId)}`;
  }

  return apiClient.get(`/api/chat/units/${encodeURIComponent(unitId)}/messages${query}`);
};

/**
 * Gửi tin nhắn mới vào phòng chat của nhóm/ban
 * @param {string} unitId
 * @param {Object} data
 * @param {string} [data.senderMemberId]
 * @param {string} [data.senderUserId]
 * @param {string} data.content
 */
export const sendChatMessage = async (unitId, data) => {
  if (!unitId) throw new Error("Thiếu unitId khi gửi tin nhắn");
  return apiClient.post(`/api/chat/units/${encodeURIComponent(unitId)}/messages`, data);
};
