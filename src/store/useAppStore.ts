import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { WishItem, Friend, ReminderEvent, Settings, AppData, DateRule } from '../types';
import { generateId } from '../utils/id';
import { BUILT_IN_HOLIDAYS } from '../data/holidays';

interface AppState extends AppData {
  // Wishlist actions
  addWishItem: (item: Omit<WishItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateWishItem: (id: string, updates: Partial<Omit<WishItem, 'id' | 'createdAt'>>) => void;
  deleteWishItem: (id: string) => void;

  // Friend actions
  addFriend: (friend: Omit<Friend, 'id' | 'wishlist' | 'createdAt'>) => void;
  updateFriend: (id: string, updates: Partial<Omit<Friend, 'id' | 'createdAt'>>) => void;
  deleteFriend: (id: string) => void;
  addFriendWishItem: (friendId: string, item: Omit<WishItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateFriendWishItem: (friendId: string, itemId: string, updates: Partial<Omit<WishItem, 'id' | 'createdAt'>>) => void;
  deleteFriendWishItem: (friendId: string, itemId: string) => void;
  importFriendWishlist: (friendId: string, wishlist: WishItem[]) => void;

  // Event actions
  addEvent: (event: Omit<ReminderEvent, 'id'>) => void;
  updateEvent: (id: string, updates: Partial<Omit<ReminderEvent, 'id'>>) => void;
  deleteEvent: (id: string) => void;
  toggleEvent: (id: string) => void;

  // Settings actions
  updateSettings: (updates: Partial<Settings>) => void;

  // Data actions
  exportAllData: () => string;
  importAllData: (json: string) => { success: boolean; error?: string };
  resetAllData: () => void;
}

const DEFAULT_SETTINGS: Settings = {
  defaultReminderDays: [7, 3, 1],
  notificationsEnabled: true,
  theme: 'system',
};

function defaultEvents(): ReminderEvent[] {
  return BUILT_IN_HOLIDAYS.map((h) => ({
    id: generateId(),
    name: h.name,
    dateRule: h.dateRule as DateRule,
    type: 'holiday' as const,
    reminderDays: [7, 3],
    enabled: true,
  }));
}

const initialState: AppData = {
  myWishlist: [],
  friends: [],
  events: defaultEvents(),
  settings: DEFAULT_SETTINGS,
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState,

      // ========== Wishlist ==========
      addWishItem: (item) => {
        const now = new Date().toISOString();
        const newItem: WishItem = {
          ...item,
          id: generateId(),
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ myWishlist: [newItem, ...s.myWishlist] }));
      },

      updateWishItem: (id, updates) => {
        set((s) => ({
          myWishlist: s.myWishlist.map((wi) =>
            wi.id === id ? { ...wi, ...updates, updatedAt: new Date().toISOString() } : wi
          ),
        }));
      },

      deleteWishItem: (id) => {
        set((s) => ({ myWishlist: s.myWishlist.filter((wi) => wi.id !== id) }));
      },

      // ========== Friends ==========
      addFriend: (friend) => {
        const newFriend: Friend = {
          ...friend,
          id: generateId(),
          wishlist: [],
          createdAt: new Date().toISOString(),
        };
        // 如果设置了生日，自动创建生日提醒
        const events = [...get().events];
        if (friend.birthday) {
          const [y, m, d] = friend.birthday.split('-').map(Number);
          events.push({
            id: generateId(),
            name: `${friend.name}的生日`,
            dateRule: { kind: 'yearly', date: `2000-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` },
            type: 'birthday',
            friendId: newFriend.id,
            reminderDays: get().settings.defaultReminderDays,
            enabled: true,
          });
        }
        set((s) => ({ friends: [...s.friends, newFriend], events }));
      },

      updateFriend: (id, updates) => {
        set((s) => ({
          friends: s.friends.map((f) => (f.id === id ? { ...f, ...updates } : f)),
        }));
      },

      deleteFriend: (id) => {
        set((s) => ({
          friends: s.friends.filter((f) => f.id !== id),
          events: s.events.filter((e) => e.friendId !== id),
        }));
      },

      addFriendWishItem: (friendId, item) => {
        const now = new Date().toISOString();
        const newItem: WishItem = {
          ...item,
          id: generateId(),
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({
          friends: s.friends.map((f) =>
            f.id === friendId ? { ...f, wishlist: [...f.wishlist, newItem] } : f
          ),
        }));
      },

      updateFriendWishItem: (friendId, itemId, updates) => {
        set((s) => ({
          friends: s.friends.map((f) =>
            f.id === friendId
              ? {
                  ...f,
                  wishlist: f.wishlist.map((wi) =>
                    wi.id === itemId ? { ...wi, ...updates, updatedAt: new Date().toISOString() } : wi
                  ),
                }
              : f
          ),
        }));
      },

      deleteFriendWishItem: (friendId, itemId) => {
        set((s) => ({
          friends: s.friends.map((f) =>
            f.id === friendId
              ? { ...f, wishlist: f.wishlist.filter((wi) => wi.id !== itemId) }
              : f
          ),
        }));
      },

      importFriendWishlist: (friendId, wishlist) => {
        set((s) => ({
          friends: s.friends.map((f) =>
            f.id === friendId ? { ...f, wishlist } : f
          ),
        }));
      },

      // ========== Events ==========
      addEvent: (event) => {
        const newEvent: ReminderEvent = { ...event, id: generateId() };
        set((s) => ({ events: [...s.events, newEvent] }));
      },

      updateEvent: (id, updates) => {
        set((s) => ({
          events: s.events.map((e) => (e.id === id ? { ...e, ...updates } : e)),
        }));
      },

      deleteEvent: (id) => {
        set((s) => ({ events: s.events.filter((e) => e.id !== id) }));
      },

      toggleEvent: (id) => {
        set((s) => ({
          events: s.events.map((e) => (e.id === id ? { ...e, enabled: !e.enabled } : e)),
        }));
      },

      // ========== Settings ==========
      updateSettings: (updates) => {
        set((s) => ({ settings: { ...s.settings, ...updates } }));
      },

      // ========== Data ==========
      exportAllData: () => {
        const state = get();
        return JSON.stringify({
          myWishlist: state.myWishlist,
          friends: state.friends,
          events: state.events,
          settings: state.settings,
        }, null, 2);
      },

      importAllData: (json) => {
        try {
          const data = JSON.parse(json);
          if (!data) return { success: false, error: '数据为空' };
          set({
            myWishlist: data.myWishlist || [],
            friends: data.friends || [],
            events: data.events || defaultEvents(),
            settings: data.settings || DEFAULT_SETTINGS,
          });
          return { success: true };
        } catch {
          return { success: false, error: 'JSON 解析失败，请检查文件是否完整' };
        }
      },

      resetAllData: () => {
        set({ ...initialState, events: defaultEvents() });
      },
    }),
    {
      name: 'gift-wish-book-data',
      version: 1,
    }
  )
);
