// ============ 愿望物品 ============
export interface WishItem {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  purchaseLink?: string;
  priceRange?: [number, number]; // [最低, 最高]
  priority: 1 | 2 | 3;          // 1=超想要 2=一般 3=随便
  category?: string;
  createdAt: string;
  updatedAt: string;
}

// ============ 好友 ============
export interface Friend {
  id: string;
  name: string;
  avatar?: string;      // emoji 头像
  birthday?: string;    // ISO 日期 (年可省略，用 2000 代替)
  wishlist: WishItem[];
  relation?: string;
  notes?: string;
  createdAt: string;
  lastImported?: string; // 最后一次导入/更新愿望清单的时间
}

// ============ 日期规则 ============
export type DateRule =
  | { kind: 'solar'; month: number; day: number }
  | { kind: 'lunar'; month: number; day: number }
  | { kind: 'yearly'; date: string }
  | { kind: 'once'; date: string };

// ============ 提醒事件 ============
export interface ReminderEvent {
  id: string;
  name: string;
  description?: string;
  color?: string;
  dateRule: DateRule;
  type: 'holiday' | 'birthday' | 'custom' | 'legal';
  friendId?: string;
  reminderDays: number[];
  enabled: boolean;
}

// ============ 应用设置 ============
export interface Settings {
  defaultReminderDays: number[];
  notificationsEnabled: boolean;
  theme: 'light' | 'dark' | 'system';
}

// ============ 分享数据格式 ============
export interface ShareData {
  v: 1;
  name: string;
  avatar?: string;
  wishlist: WishItem[];
  exportedAt: string;
}

// ============ 计算后的提醒 ============
export interface UpcomingReminder {
  event: ReminderEvent;
  friend?: Friend;
  daysUntil: number;
  targetDate: Date;
}

// ============ 个人资料 ============
export interface MyProfile {
  name: string;
  avatar: string;
}

// ============ 应用全部数据 ============
export interface AppData {
  profile: MyProfile;
  myWishlist: WishItem[];
  friends: Friend[];
  events: ReminderEvent[];
  settings: Settings;
}
