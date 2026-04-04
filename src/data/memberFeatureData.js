import {
  Users,
  Settings,
  Trophy,
  Medal,
  Megaphone,
  MessageCircle,
} from "lucide-react";

export const memberFeatureData = [
  {
    id: 1,
    title: "Đăng ký nhóm, ban",
    desc: "Đăng ký tham gia các nhóm, ban phù hợp...",
    icon: Users,
    path: "/member/register-group",
  },
  {
    id: 2,
    title: "Quản lý hoạt động nhóm, ban",
    desc: "Xem danh sách, tìm kiếm...",
    icon: Settings,
    path: "/member/activity-management",
  },
  {
    id: 3,
    title: "Quản lý hoạt động CLB",
    desc: "Xem, đăng ký hoặc hủy...",
    icon: Trophy,
    path: "/member/clb-management",
  },
  {
    id: 4,
    title: "Thành tích",
    desc: "Xem thành tích đã đạt được...",
    icon: Medal,
    path: "/member/achievement",
  },
  {
    id: 5,
    title: "Khiếu nại - Thông báo",
    desc: "Gửi khiếu nại...",
    icon: Megaphone,
    path: "/member/complaint",
  },
  {
    id: 6,
    title: "Tin nhắn",
    desc: "Nhắn tin...",
    icon: MessageCircle,
    path: "/member/message",
  },
];
