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
    title: "Chương trình CLB",
    desc: "Xem, đăng ký hoặc hủy đăng ký chương trình thường niên của câu lạc bộ.",
    icon: Trophy,
    path: "/member/clb",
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
    title: "Thông báo & Phản hồi",
    desc: "Xem thông báo và gửi phản hồi cho quản lý hoặc Ban chủ nhiệm.",
    icon: Megaphone,
    path: "/member/notification",
  },
  {
    id: 6,
    title: "Tin nhắn",
    desc: "Nhắn tin...",
    icon: MessageCircle,
    path: "/member/message",
  },
];
