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
    id: 5,
    label: "Hoạt động",
    icon: ClipboardList,
    path: "/member/activity-management",
  },
  {
    id: 6,
    label: "Chương trình CLB",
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
    id: 9,
    label: "Thông báo & Phản hồi",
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
