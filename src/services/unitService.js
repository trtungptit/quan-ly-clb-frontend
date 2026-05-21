// ============================================================
// services/unitService.js
// Gọi backend API thật cho đơn vị (Nhóm/Ban).
// ============================================================

import apiClient from "./apiClient";
import {
  createUnitRegistration,
  getUnitRegistrations,
  getUnitRegistrationsByMember,
  updateUnitRegistrationStatus,
  getUnitRegistrationsForManager
} from "./unitRegistrationService";

// Re-export để tương thích ngược với các component cũ import từ unitService
export {
  createUnitRegistration,
  getUnitRegistrations,
  getUnitRegistrationsByMember,
  updateUnitRegistrationStatus,
  getUnitRegistrationsForManager
};

// GET /api/units
export const getUnits = async () => {
  const data = await apiClient.get("/api/units");
  return Array.isArray(data) ? data : data?.data || [];
};

// GET /api/units/groups
export const getGroups = async () => {
  const data = await apiClient.get("/api/units/groups");
  const raw = Array.isArray(data) ? data : data?.data || [];
  return raw.map((item) => ({
    ...item,
    unitId: item.unitId || item.id || item.groupId,
    id: item.unitId || item.id || item.groupId,
    unitName: item.unitName || item.name || item.groupName,
    groupName: item.unitName || item.name || item.groupName,
    unitType: item.unitType || item.type || "group",
    type: item.unitType || item.type || "group",
  }));
};

// GET /api/units/departments
export const getDepartments = async () => {
  const data = await apiClient.get("/api/units/departments");
  const raw = Array.isArray(data) ? data : data?.data || [];
  return raw.map((item) => ({
    ...item,
    unitId: item.unitId || item.id || item.departmentId,
    id: item.unitId || item.id || item.departmentId,
    unitName: item.unitName || item.name || item.departmentName,
    departmentName: item.unitName || item.name || item.departmentName,
    unitType: item.unitType || item.type || "department",
    type: item.unitType || item.type || "department",
  }));
};
