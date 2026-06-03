import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { WishItem, Friend, ReminderEvent, Settings, AppData, DateRule, MyProfile } from '../types';
import { generateId } from '../utils/id';
import { BUILT_IN_HOLIDAYS, LEGAL_HOLIDAYS } from '../data/holidays';

interface AppState extends AppData {
  addWishItem: (item: Omit<WishItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateWishItem: (id: string, updates: Partial<Omit<WishItem, 'id' | 'createdAt'>>) => void;
  deleteWishItem: (id: string) => void;
  addFriend: (friend: Omit<Friend, 'id' | 'wishlist' | 'createdAt'>) => void;
  updateFriend: (id: string, updates: Partial<Omit<Friend, 'id' | 'createdAt'>>) => void;
  deleteFriend: (id: string) => void;
  addFriendWishItem: (friendId: string, item: Omit<WishItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateFriendWishItem: (friendId: string, itemId: string, updates: Partial<Omit<WishItem, 'id' | 'createdAt'>>) => void;
  deleteFriendWishItem: (friendId: string, itemId: string) => void;
  importFriendWishlist: (friendId: string, wishlist: WishItem[]) => void;
  addEvent: (event: Omit<ReminderEvent, 'id'>) => void;
  updateEvent: (id: string, updates: Partial<Omit<ReminderEvent, 'id'>>) => void;
  deleteEvent: (id: string) => void;
  toggleEvent: (id: string) => void;
  updateSettings: (updates: Partial<Settings>) => void;
  exportAllData: () => string;
  importAllData: (json: string) => { success: boolean; error?: string };
  resetAllData: () => void;
}

const DEFAULT_SETTINGS: Settings = {
  defaultReminderDays: [5, 3, 1, 0],
  notificationsEnabled: true,
  theme: 'system',
};

function defaultEvents(): ReminderEvent[] {
  const holidays = BUILT_IN_HOLIDAYS.map((h) => ({
    id: generateId(),
    name: h.name,
    dateRule: h.dateRule as DateRule,
    type: 'holiday' as const,
    reminderDays: [5, 3, 1, 0],
    enabled: true,
  }));
  const legals = LEGAL_HOLIDAYS.map((h) => ({
    id: generateId(),
    name: h.name,
    dateRule: h.dateRule as DateRule,
    type: 'legal' as const,
    color: '#dc2626',
    reminderDays: [5, 3, 1, 0],
    enabled: true,
  }));
  return [...holidays, ...legals];
}

const initialState: AppData = {
  profile: { name: '', avatar: '👤' },
  myWishlist: [],
  friends: [],
  events: defaultEvents(),
  settings: DEFAULT_SETTINGS,
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState,

      addWishItem: (item) => {
        const now = new Date().toISOString();
        const newItem: WishItem = { ...item, id: generateId(), createdAt: now, updatedAt: now };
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

      addFriend: (friend) => {
        const newFriend: Friend = { ...friend, id: generateId(), wishlist: [], createdAt: new Date().toISOString() };
        const events = [...get().events];
        if (friend.birthday) {
          const [, m, d] = friend.birthday.split('-').map(Number);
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
        set((s) => {
          const friend = s.friends.find((f) => f.id === id);
          const newFriends = s.friends.map((f) => (f.id === id ? { ...f, ...updates } : f));
          let newEvents = s.events;
          // 如果修改了生日，同步更新生日提醒事件
          if (updates.birthday && friend) {
            const [, m, d] = updates.birthday.split('-').map(Number);
            newEvents = s.events.map((e) =>
              e.friendId === id && e.type === 'birthday'
                ? { ...e, name: `${updates.name || friend.name}的生日`, dateRule: { kind: 'yearly' as const, date: `2000-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` } }
                : e
            );
            // 如果原来没有生日事件，创建一个
            if (!newEvents.some((e) => e.friendId === id && e.type === 'birthday')) {
              newEvents = [...newEvents, {
                id: generateId(),
                name: `${updates.name || friend.name}的生日`,
                dateRule: { kind: 'yearly' as const, date: `2000-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` },
                type: 'birthday' as const,
                friendId: id,
                reminderDays: s.settings.defaultReminderDays,
                enabled: true,
              }];
            }
          }
          return { friends: newFriends, events: newEvents };
        });
      },
      deleteFriend: (id) => {
        set((s) => ({
          friends: s.friends.filter((f) => f.id !== id),
          events: s.events.filter((e) => e.friendId !== id),
        }));
      },

      addFriendWishItem: (friendId, item) => {
        const now = new Date().toISOString();
        const newItem: WishItem = { ...item, id: generateId(), createdAt: now, updatedAt: now };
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
              ? { ...f, wishlist: f.wishlist.map((wi) =>
                  wi.id === itemId ? { ...wi, ...updates, updatedAt: new Date().toISOString() } : wi
                )}
              : f
          ),
        }));
      },
      deleteFriendWishItem: (friendId, itemId) => {
        set((s) => ({
          friends: s.friends.map((f) =>
            f.id === friendId ? { ...f, wishlist: f.wishlist.filter((wi) => wi.id !== itemId) } : f
          ),
        }));
      },
      importFriendWishlist: (friendId, wishlist) => {
        set((s) => ({
          friends: s.friends.map((f) => (f.id === friendId ? { ...f, wishlist, lastImported: new Date().toISOString() } : f)),
        }));
      },

      addEvent: (event) => {
        set((s) => ({ events: [...s.events, { ...event, id: generateId() }] }));
      },
      updateEvent: (id, updates) => {
        set((s) => ({ events: s.events.map((e) => (e.id === id ? { ...e, ...updates } : e)) }));
      },
      deleteEvent: (id) => {
        set((s) => ({ events: s.events.filter((e) => e.id !== id) }));
      },
      toggleEvent: (id) => {
        set((s) => ({ events: s.events.map((e) => (e.id === id ? { ...e, enabled: !e.enabled } : e)) }));
      },

      updateSettings: (updates) => {
        set((s) => ({ settings: { ...s.settings, ...updates } }));
      },

      exportAllData: () => JSON.stringify(get(), null, 2),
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
        } catch { return { success: false, error: 'JSON 解析失败' }; }
      },
      resetAllData: () => set({ ...initialState, events: defaultEvents() }),
    }),
    { name: 'gift-wish-book-data', version: 1 }
  )
);
