import { useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import type { UpcomingReminder, ReminderEvent } from '../types';
import { getNextLunarDate } from '../data/lunar';

function getEventDate(event: ReminderEvent): Date | null {
  const now = new Date();
  const rule = event.dateRule;

  switch (rule.kind) {
    case 'solar': {
      const thisYear = new Date(now.getFullYear(), rule.month - 1, rule.day);
      if (thisYear >= new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
        return thisYear;
      }
      return new Date(now.getFullYear() + 1, rule.month - 1, rule.day);
    }
    case 'lunar': {
      return getNextLunarDate(rule.month, rule.day) || null;
    }
    case 'yearly': {
      const [y, m, d] = rule.date.split('-').map(Number);
      const thisYear = new Date(now.getFullYear(), m - 1, d);
      if (thisYear >= new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
        return thisYear;
      }
      return new Date(now.getFullYear() + 1, m - 1, d);
    }
    case 'once': {
      const date = new Date(rule.date);
      return date >= now ? date : null;
    }
  }
}

export function useReminders(daysAhead = 30): UpcomingReminder[] {
  const events = useAppStore((s) => s.events);
  const friends = useAppStore((s) => s.friends);

  return useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const msPerDay = 1000 * 60 * 60 * 24;
    const results: UpcomingReminder[] = [];

    for (const event of events) {
      if (!event.enabled) continue;
      const targetDate = getEventDate(event);
      if (!targetDate) continue;
      const daysUntil = Math.ceil((targetDate.getTime() - now.getTime()) / msPerDay);

      // 对于每个配置的提前提醒天数，创建一个提醒条目
      for (const reminderDay of event.reminderDays) {
        if (daysUntil <= reminderDay && daysUntil >= 0) {
          // 避免重复（同一天内同一个事件）
          const existing = results.find(
            (r) => r.event.id === event.id && r.daysUntil === daysUntil
          );
          if (!existing) {
            const friend = event.friendId
              ? friends.find((f) => f.id === event.friendId)
              : undefined;
            results.push({ event, friend, daysUntil, targetDate });
          }
        }
      }
    }

    // 也检查有没有刚好需要提醒的事件（在 daysAhead 天内）
    for (const event of events) {
      if (!event.enabled) continue;
      const targetDate = getEventDate(event);
      if (!targetDate) continue;
      const daysUntil = Math.ceil((targetDate.getTime() - now.getTime()) / msPerDay);

      if (daysUntil >= 0 && daysUntil <= daysAhead) {
        const alreadyIncluded = results.some((r) => r.event.id === event.id);
        if (!alreadyIncluded) {
          const friend = event.friendId
            ? friends.find((f) => f.id === event.friendId)
            : undefined;
          results.push({ event, friend, daysUntil, targetDate });
        }
      }
    }

    // 按天数升序排列
    results.sort((a, b) => a.daysUntil - b.daysUntil);
    return results;
  }, [events, friends, daysAhead]);
}
