export const MOCK_MEMBERS = [
  { memberId: "m_mem", fullName: "Nguyễn Thành Viên", email: "mem@gmail.com", phone: "0912000001", gender: "Nữ", dateOfBirth: "2003-01-01", status: "active" },
  { memberId: "m_gl", fullName: "Trần Trưởng Nhóm Nhi", email: "gl@gmail.com", phone: "0912000002", gender: "Nam", dateOfBirth: "2002-02-02", status: "active" },
  { memberId: "m_gd", fullName: "Lê Phó Nhóm Nhi", email: "gd@gmail.com", phone: "0912000003", gender: "Nữ", dateOfBirth: "2002-03-03", status: "active" },
  { memberId: "m_hl", fullName: "Phạm Trưởng Huyết Học", email: "hl@gmail.com", phone: "0912000004", gender: "Nam", dateOfBirth: "2001-04-04", status: "active" },
  { memberId: "m_hd", fullName: "Hoàng Phó Huyết Học", email: "hd@gmail.com", phone: "0912000005", gender: "Nữ", dateOfBirth: "2003-05-05", status: "active" },
  { memberId: "m_kl", fullName: "Vũ Trưởng K3", email: "kl@gmail.com", phone: "0912000006", gender: "Nam", dateOfBirth: "2002-06-06", status: "active" },
  { memberId: "m_kd", fullName: "Đặng Phó K3", email: "kd@gmail.com", phone: "0912000007", gender: "Nữ", dateOfBirth: "2003-07-07", status: "active" },
  { memberId: "m_tl", fullName: "Đinh Trưởng Truyền Thông", email: "tl@gmail.com", phone: "0912000008", gender: "Nam", dateOfBirth: "2001-08-08", status: "active" },
  { memberId: "m_td", fullName: "Mai Phó Truyền Thông", email: "td@gmail.com", phone: "0912000009", gender: "Nữ", dateOfBirth: "2002-09-09", status: "active" },
  { memberId: "m_hcl", fullName: "Ngô Trưởng Hậu Cần", email: "hcl@gmail.com", phone: "0912000010", gender: "Nam", dateOfBirth: "2001-10-10", status: "active" },
  { memberId: "m_hcd", fullName: "Lý Phó Hậu Cần", email: "hcd@gmail.com", phone: "0912000011", gender: "Nữ", dateOfBirth: "2003-11-11", status: "active" },
  { memberId: "m_vl", fullName: "Bùi Trưởng Văn Nghệ", email: "vl@gmail.com", phone: "0912000012", gender: "Nam", dateOfBirth: "2002-12-12", status: "active" },
  { memberId: "m_vd", fullName: "Trịnh Phó Văn Nghệ", email: "vd@gmail.com", phone: "0912000013", gender: "Nữ", dateOfBirth: "2003-01-13", status: "active" },
  { memberId: "m_club", fullName: "Chủ Tịch CLB", email: "clubleader@gmail.com", phone: "0909999999", gender: "Nam", dateOfBirth: "2000-01-01", status: "active" }
];

export const MOCK_USER_ACCOUNTS = [
  { userId: "u_mem", memberId: "m_mem", username: "member", password: "123", role: "member", status: "active" },
  { userId: "u_gl", memberId: "m_gl", username: "groupleader", password: "123", role: "group_leader", status: "active" },
  { userId: "u_gd", memberId: "m_gd", username: "groupdeputy", password: "123", role: "group_deputy", status: "active" },
  { userId: "u_hl", memberId: "m_hl", username: "huyethocleader", password: "123", role: "group_leader", status: "active" },
  { userId: "u_hd", memberId: "m_hd", username: "huyethocdeputy", password: "123", role: "group_deputy", status: "active" },
  { userId: "u_kl", memberId: "m_kl", username: "k3leader", password: "123", role: "group_leader", status: "active" },
  { userId: "u_kd", memberId: "m_kd", username: "k3deputy", password: "123", role: "group_deputy", status: "active" },
  { userId: "u_tl", memberId: "m_tl", username: "ttleader", password: "123", role: "department_leader", status: "active" },
  { userId: "u_td", memberId: "m_td", username: "ttdeputy", password: "123", role: "department_deputy", status: "active" },
  { userId: "u_hcl", memberId: "m_hcl", username: "haucanleader", password: "123", role: "department_leader", status: "active" },
  { userId: "u_hcd", memberId: "m_hcd", username: "haucandeputy", password: "123", role: "department_deputy", status: "active" },
  { userId: "u_vl", memberId: "m_vl", username: "vanngheleader", password: "123", role: "department_leader", status: "active" },
  { userId: "u_vd", memberId: "m_vd", username: "vannghedeputy", password: "123", role: "department_deputy", status: "active" },
  { userId: "u_club", memberId: "m_club", username: "clubleader", password: "123", role: "club_leader", status: "active" }
];

export const MOCK_GROUPS = [
  { groupId: "g1", groupName: "Nhóm Nhi Trung Ương", description: "Hoạt động tại bệnh viện Nhi Trung Ương", status: "active" },
  { groupId: "g2", groupName: "Nhóm Huyết Học", description: "Hoạt động tại khoa Huyết học", status: "active" },
  { groupId: "g3", groupName: "Nhóm K3 Tân Triều", description: "Hoạt động tại K3 Tân Triều", status: "active" }
];

export const MOCK_DEPARTMENTS = [
  { departmentId: "d1", departmentName: "Ban Truyền thông sự kiện", description: "Phụ trách truyền thông và sự kiện", status: "active" },
  { departmentId: "d2", departmentName: "Ban Hậu cần", description: "Hỗ trợ hậu cần", status: "active" },
  { departmentId: "d3", departmentName: "Ban Văn nghệ", description: "Phụ trách các tiết mục văn nghệ", status: "active" }
];

export const MOCK_MEMBER_GROUPS = [
  { memberGroupId: "mg1", memberId: "m_mem", groupId: "g1", position: "member", status: "active", joinDate: "2025-01-01" },
  { memberGroupId: "mg2", memberId: "m_gl", groupId: "g1", position: "leader", status: "active", joinDate: "2024-01-01" },
  { memberGroupId: "mg3", memberId: "m_gd", groupId: "g1", position: "deputy", status: "active", joinDate: "2024-06-01" },
  { memberGroupId: "mg4", memberId: "m_hl", groupId: "g2", position: "leader", status: "active", joinDate: "2024-01-01" },
  { memberGroupId: "mg5", memberId: "m_hd", groupId: "g2", position: "deputy", status: "active", joinDate: "2024-06-01" },
  { memberGroupId: "mg6", memberId: "m_kl", groupId: "g3", position: "leader", status: "active", joinDate: "2024-01-01" },
  { memberGroupId: "mg7", memberId: "m_kd", groupId: "g3", position: "deputy", status: "active", joinDate: "2024-06-01" },
];

export const MOCK_MEMBER_DEPARTMENTS = [
  { memberDepartmentId: "md1", memberId: "m_mem", departmentId: "d1", position: "member", status: "active", joinDate: "2025-01-01" },
  { memberDepartmentId: "md2", memberId: "m_tl", departmentId: "d1", position: "leader", status: "active", joinDate: "2024-01-01" },
  { memberDepartmentId: "md3", memberId: "m_td", departmentId: "d1", position: "deputy", status: "active", joinDate: "2024-06-01" },
  { memberDepartmentId: "md4", memberId: "m_hcl", departmentId: "d2", position: "leader", status: "active", joinDate: "2024-01-01" },
  { memberDepartmentId: "md5", memberId: "m_hcd", departmentId: "d2", position: "deputy", status: "active", joinDate: "2024-06-01" },
  { memberDepartmentId: "md6", memberId: "m_vl", departmentId: "d3", position: "leader", status: "active", joinDate: "2024-01-01" },
  { memberDepartmentId: "md7", memberId: "m_vd", departmentId: "d3", position: "deputy", status: "active", joinDate: "2024-06-01" },
];

export const MOCK_ACTIVITIES = [
  { activityId: "a1", activityName: "Thăm và tặng quà bệnh nhi", activityType: "group", groupId: "g1", departmentId: null, description: "Hoạt động thăm hỏi", startDate: "2026-06-20", endDate: "2026-06-20", registerDeadline: "2026-06-18", cancelDeadline: "2026-06-17", location: "Bệnh viện Nhi Trung Ương", isLimited: true, maxParticipants: 30, status: "active", createdBy: "u_gl", createdDate: "2026-05-15" }
];

export const MOCK_ANNUAL_PROGRAMS = [
  { programId: "p1", programName: "Phiên chợ nhân ái mùa hè", description: "Chương trình bán đồ từ thiện", startDate: "2026-08-01", endDate: "2026-08-01", registerDeadline: "2026-07-28", location: "Sân trường PTIT", isLimited: true, maxParticipants: 50, status: "active", createdBy: "u_club", createdDate: "2026-05-01" }
];

export const MOCK_GROUP_REGISTRATIONS = [];
export const MOCK_DEPARTMENT_REGISTRATIONS = [];
export const MOCK_ACTIVITY_REGISTRATIONS = [];
export const MOCK_PROGRAM_PARTICIPATIONS = [];
export const MOCK_NOTIFICATIONS = [
  {
    notificationId: "n1",
    senderId: "u_club",
    title: "Chào mừng bạn đến với câu lạc bộ",
    content: "Chào mừng bạn đến với câu lạc bộ của chúng ta! Hãy tích cực tham gia các hoạt động nhé.",
    type: "announcement",
    createdDate: "2026-05-15",
    status: "active"
  },
  {
    notificationId: "n2",
    senderId: "u_gl",
    title: "Lịch họp nhóm Nhi tuần tới",
    content: "Chào các bạn, tuần tới chúng ta sẽ họp vào lúc 19h00 thứ 6 tại sảnh tòa A nhé.",
    type: "activity",
    createdDate: "2026-05-16",
    status: "active"
  }
];
export const MOCK_NOTIFICATION_RECEIVERS = [
  {
    notificationReceiverId: "nr1",
    notificationId: "n1",
    receiverId: "u_mem",
    readStatus: "unread",
    receivedDate: "2026-05-15"
  },
  {
    notificationReceiverId: "nr2",
    notificationId: "n2",
    receiverId: "u_mem",
    readStatus: "unread",
    receivedDate: "2026-05-16"
  }
];
export const MOCK_ACHIEVEMENTS = [];
