import {
  ClipboardList,
  CheckSquare,
  Users,
  Bell,
  User,
  Trophy,
  Globe,
  MessageSquare
} from "lucide-react";

export const managerMenuData = [
  {
    id: 1,
    label: "Duyệt đơn đăng ký",
    icon: CheckSquare,
    path: "/manager/unit-registrations",
  },
  {
    id: 2,
    label: "Quản lý hoạt động",
    icon: ClipboardList,
    path: "/manager/activities",
  },
  {
    id: 3,
    label: "Duyệt ĐK hoạt động",
    icon: CheckSquare,
    path: "/manager/activity-registrations",
  },
  {
    id: 4,
    label: "Quản lý thành viên",
    icon: Users,
    path: "/manager/members",
  },
  {
    id: 5,
    label: "Thành tích",
    icon: Trophy,
    path: "/manager/achievements",
  },
  {
    id: 6,
    label: "Chương trình CLB",
    icon: Globe,
    path: "/manager/clb",
  },
  {
    id: 7,
    label: "Thông báo",
    icon: Bell,
    path: "/manager/notifications",
  },
  {
    id: 9,
    label: "Tin nhắn",
    icon: MessageSquare,
    path: "/manager/messages",
  },
  {
    id: 8,
    label: "Hồ sơ",
    icon: User,
    path: "/manager/profile",
  },
];
