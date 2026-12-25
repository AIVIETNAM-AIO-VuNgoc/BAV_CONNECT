import {
  Search,
  ShoppingBag,
  BookOpen,
  Laptop,
  Shirt,
  House,
  Users,
  RefreshCw,
  Sparkles,
  Gift,
  Package,
  GraduationCap,
  Layers,
} from 'lucide-react';
import type { Kind } from '@/types/demo';
export const kinds: { key: Kind | 'ALL'; label: string; icon: typeof ShoppingBag }[] = [
  { key: 'ALL', label: 'Tất cả', icon: Layers },
  { key: 'SALE', label: 'Mua bán', icon: ShoppingBag },
  { key: 'EXCHANGE', label: 'Trao đổi', icon: RefreshCw },
  { key: 'GIVEAWAY', label: 'Tặng miễn phí', icon: Gift },
  { key: 'WANTED', label: 'Cần tìm', icon: Search },
];
export const cats = [
  { name: 'Giáo trình', icon: BookOpen, color: '#b6d1ff' },
  { name: 'Công nghệ', icon: Laptop, color: '#d8d0ff' },
  { name: 'Đồ học tập', icon: GraduationCap, color: '#c1e8f5' },
  { name: 'Đồ sinh hoạt', icon: House, color: '#f5d9bf' },
  { name: 'Thể thao', icon: Package, color: '#bdede0' },
  { name: 'Thời trang', icon: Shirt, color: '#f5d3e0' },
];
export const postLabels: Record<string, string> = {
  TEAM: 'Tìm đồng đội',
  STUDY: 'Học cùng nhau',
  LOST: 'Đồ bị mất',
  FOUND: 'Đồ nhặt được',
  SKILL: 'Trao đổi kỹ năng',
  ROOMMATE: 'Ở ghép',
  EVENT: 'Sự kiện',
  OTHER: 'Khác',
};
export const kindLabel = (k: Kind) => kinds.find((x) => x.key === k)?.label || k;
export const statusLabel: Record<string, string> = {
  ACTIVE: 'Đang hiển thị',
  RESERVED: 'Đã giữ chỗ',
  COMPLETED: 'Hoàn thành',
  PENDING: 'Chờ xử lý',
  REJECTED: 'Từ chối',
  WITHDRAWN: 'Đã thu hồi',
  ACCEPTED: 'Đã chấp nhận',
  CLOSED: 'Đã đóng',
  CANCELLED: 'Đã hủy',
};
export const nav = [
  { id: 'home', label: 'Trang chủ', icon: House },
  { id: 'marketplace', label: 'Marketplace', icon: ShoppingBag },
  { id: 'exchange', label: 'Trao đổi', icon: RefreshCw },
  { id: 'community', label: 'Cộng đồng', icon: Users },
  { id: 'matches', label: 'Ghép nối', icon: Sparkles },
];
export const routeTitles: Record<string, string> = {
  marketplace: 'Marketplace',
  exchange: 'Trao đổi vật phẩm',
  community: 'Cộng đồng BAV',
  matches: 'Smart Matching',
  messages: 'Tin nhắn',
  dashboard: 'Bảng điều khiển',
  admin: 'Quản trị hệ thống',
  favorites: 'Đã lưu',
  login: 'Đăng nhập',
  notifications: 'Thông báo',
};
