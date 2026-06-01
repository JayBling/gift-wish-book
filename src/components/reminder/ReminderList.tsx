import ReminderCard from './ReminderCard';
import type { UpcomingReminder } from '../../types';

interface Props {
  reminders: UpcomingReminder[];
}

export default function ReminderList({ reminders }: Props) {
  if (reminders.length === 0) {
    return (
      <div className="text-center py-12">
        <span className="text-5xl">🎉</span>
        <h3 className="text-lg font-semibold text-gray-700 mt-4">暂无提醒</h3>
        <p className="text-sm text-gray-400 mt-1">最近没有需要送礼的节日或生日</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {reminders.map((reminder) => (
        <ReminderCard
          key={`${reminder.event.id}-${reminder.daysUntil}`}
          reminder={reminder}
        />
      ))}
    </div>
  );
}
