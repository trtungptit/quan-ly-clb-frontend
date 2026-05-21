// ============================================================
// utils/storage.js
// Tiện ích localStorage.
// initMemberMockData đã bị TẮT — dữ liệu chính lấy từ backend.
// clearMockDataCache() dùng để xóa các key mock cũ.
// ============================================================

import { STORAGE_KEYS } from "../constants/storageKeys";

export const getStorage = (key, defaultValue = []) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch (error) {
    console.error("Lỗi khi đọc storage:", error);
    return defaultValue;
  }
};

export const setStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error("Lỗi khi ghi storage:", error);
  }
};

export const generateId = (prefix) => {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
};

/**
 * Xóa toàn bộ dữ liệu mock/cache cũ khỏi localStorage.
 * KHÔNG xóa currentUser, token, role.
 * Gọi sau khi login backend thành công.
 */
export const clearMockDataCache = () => {
  const keysToRemove = [
    STORAGE_KEYS.MEMBERS,
    STORAGE_KEYS.USER_ACCOUNTS,
    STORAGE_KEYS.GROUPS,
    STORAGE_KEYS.DEPARTMENTS,
    STORAGE_KEYS.MEMBER_GROUPS,
    STORAGE_KEYS.MEMBER_DEPARTMENTS,
    STORAGE_KEYS.GROUP_REGISTRATIONS,
    STORAGE_KEYS.DEPARTMENT_REGISTRATIONS,
    STORAGE_KEYS.ACTIVITIES,
    STORAGE_KEYS.ACTIVITY_REGISTRATIONS,
    STORAGE_KEYS.ANNUAL_PROGRAMS,
    STORAGE_KEYS.PROGRAM_PARTICIPATIONS,
    STORAGE_KEYS.NOTIFICATIONS,
    STORAGE_KEYS.NOTIFICATION_RECEIVERS,
    STORAGE_KEYS.ACHIEVEMENTS,
    "isMockDataInitialized",
    "mockDataVersion",
  ];
  keysToRemove.forEach((key) => localStorage.removeItem(key));
  console.log("[storage] Mock data cache cleared.");
};

/**
 * initMemberMockData đã bị TẮT khi backend mode.
 * Chỉ giữ export để các file import cũ không bị lỗi compile,
 * nhưng hàm này là no-op và sẽ không seed gì vào localStorage.
 */
export const initMemberMockData = () => {
  // ĐÃ TẮT — backend đang chạy, không seed mock data.
  console.warn("[storage] initMemberMockData is DISABLED. Backend mode is active.");
};

export const resetMemberMockData = () => {
  // ĐÃ TẮT — chỉ dùng clearMockDataCache() thay thế.
  console.warn("[storage] resetMemberMockData is DISABLED. Use clearMockDataCache() instead.");
};
