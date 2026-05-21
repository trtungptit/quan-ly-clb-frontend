// ============================================================
// constants/roles.js
// Các hằng số role dùng chung toàn hệ thống
// ============================================================

export const ROLES = {
  MEMBER:             "member",
  GROUP_LEADER:       "group_leader",
  GROUP_DEPUTY:       "group_deputy",
  DEPARTMENT_LEADER:  "department_leader",
  DEPARTMENT_DEPUTY:  "department_deputy",
  CLUB_LEADER:        "club_leader",
  ADMIN:              "admin",
};

// Các role được phép vào /manager/*
export const MANAGER_ROLES = [
  ROLES.GROUP_LEADER,
  ROLES.GROUP_DEPUTY,
  ROLES.DEPARTMENT_LEADER,
  ROLES.DEPARTMENT_DEPUTY,
];

// Các role được phép vào /club/*
export const CLUB_LEADER_ROLES = [
  ROLES.CLUB_LEADER,
];

// Các role được phép vào /member/*
export const MEMBER_ROLES = [
  ROLES.MEMBER,
];
