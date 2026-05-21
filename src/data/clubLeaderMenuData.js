import {
  LayoutDashboard,
  Users,
  UserCog,
  Building2,
  CalendarDays,
  ClipboardCheck,
  Trophy,
  Bell,
  UserRound,
  MessageSquare,
  BarChart2
} from "lucide-react";

export const clubLeaderMenuData = [
  { label: "Tổng quan", path: "/club/dashboard", icon: LayoutDashboard },
  { label: "Quản lý thành viên", path: "/club/members", icon: Users },
  { label: "Quản lý tài khoản", path: "/club/accounts", icon: UserCog },
  { label: "Quản lý nhóm/ban", path: "/club/units", icon: Building2 },
  { label: "Chương trình thường niên", path: "/club/annual-programs", icon: CalendarDays },
  { label: "Duyệt ĐK chương trình", path: "/club/program-registrations", icon: ClipboardCheck },
  { label: "Thành tích", path: "/club/achievements", icon: Trophy },
  { label: "Điểm hoạt động", path: "/club/activity-points", icon: BarChart2 },
  { label: "Thông báo", path: "/club/notifications", icon: Bell },
  { label: "Tin nhắn", path: "/club/messages", icon: MessageSquare },
  { label: "Hồ sơ cá nhân", path: "/club/profile", icon: UserRound },
];
