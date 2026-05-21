// ============================================================
// services/notificationService.js
// Gọi backend API thật – không dùng localStorage.
// ============================================================

import apiClient from "./apiClient";

export const NOTIFICATION_TYPE_LABELS = {
  announcement: "Thông báo",
  complaint: "Phản hồi",
  message: "Phản hồi",
  activity: "Hoạt động",
  program: "Chương trình",
  achievement: "Thành tích",
};

export const READ_STATUS_LABELS = {
  unread: "Chưa đọc",
  read: "Đã đọc",
};

// POST /api/notifications
export const createNotification = async ({ senderId, title, content, type = "announcement", receiverIds, memberIds, memberId }) => {
  const targetMemberIds = memberIds || receiverIds || (memberId ? [memberId] : []);
  if (!title || !content || targetMemberIds.length === 0) return null;

  // Backend DTO nhận memberIds/memberId. Không gửi receiverIds vì backend không có field này.
  return apiClient.post("/api/notifications", {
    senderId,
    title,
    content,
    type,
    memberIds: targetMemberIds,
  });
};

// GET /api/notifications?memberId={memberId}
export const getNotifications = async (memberId) => {
  if (!memberId) return [];
  const data = await apiClient.get(`/api/notifications?memberId=${encodeURIComponent(memberId)}`);
  const list = Array.isArray(data) ? data : data?.data || [];
  return list.map((n) => {
    const notificationReceiverId = n.notificationReceiverId || n.receiverId || n.id;
    const notificationId = n.notificationId || n.notification?.notificationId || n.id;
    const title = n.title || NOTIFICATION_TYPE_LABELS[n.type] || "Thông báo";
    const content = n.content || n.message || "";
    const isRead = n.isRead ?? n.read ?? (n.readStatus === "read");
    const createdAt = n.createdAt || n.createdDate;
    return {
      ...n,
      id: notificationReceiverId,
      notificationId,
      notificationReceiverId,
      title,
      content,
      isRead,
      createdAt,
      readStatus: isRead ? "read" : "unread"
    };
  });
};

// Alias cho component cũ dùng getMyNotifications(userId)
export const getMyNotifications = (memberId) => getNotifications(memberId);

// PUT /api/notifications/{id}/mark-read?memberId={memberId}
export const markNotificationRead = async (notificationOrId, memberId) => {
  let markReadId = null;
  if (typeof notificationOrId === 'object' && notificationOrId !== null) {
    markReadId =
      notificationOrId.notificationReceiverId ||
      notificationOrId.receiverId ||
      notificationOrId.id ||
      notificationOrId.notificationId;
  } else {
    markReadId = notificationOrId;
  }

  if (!markReadId) {
    console.error("Missing mark-read id", notificationOrId);
    return null;
  }
  return apiClient.put(
    `/api/notifications/${markReadId}/mark-read?memberId=${encodeURIComponent(memberId)}`,
    {}
  );
};

// Alias cho component cũ dùng markNotificationAsRead(receiverId)
export const markNotificationAsRead = (notificationOrId, memberId) =>
  markNotificationRead(notificationOrId, memberId);
