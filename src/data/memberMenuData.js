import {
  Home,
  Users,
  ClipboardList,
  Trophy,
  Medal,
  Megaphone,
  Bell,
  MessageCircle,
} from "lucide-react";

export const memberMenuData = [
  {
    id: 1,
    label: "Trang chủ",
    icon: Home,
    path: "/member/dashboard",
  },
  {
    id: 3,
    label: "Đăng ký nhóm, ban",
    icon: Users,
    path: "/member/register-group",
  },
  {
    id: 4,
    label: "Quản lý nhóm, ban",
    icon: Users,
    path: "/member/manage-group",
  },
  {
    id: 5,
    label: "Quản lý hoạt động",
    icon: ClipboardList,
    path: "/member/activity-management",
  },
  {
    id: 6,
    label: "CLB",
    icon: Trophy,
    path: "/member/clb",
  },
  {
    id: 7,
    label: "Thành tích",
    icon: Medal,
    path: "/member/achievement",
  },
  {
    id: 8,
    label: "Khiếu nại",
    icon: Megaphone,
    path: "/member/complaint",
  },
  {
    id: 9,
    label: "Thông báo",
    icon: Bell,
    path: "/member/notification",
  },
  {
    id: 10,
    label: "Tin nhắn",
    icon: MessageCircle,
    path: "/member/message",
  },
];
