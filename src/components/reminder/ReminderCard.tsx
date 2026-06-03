import { useNavigate } from 'react-router-dom';
import type { UpcomingReminder } from '../../types';

interface Props {
  reminder: UpcomingReminder;
}

function getUrgencyClass(days: number): string {
  if (days <= 1) return 'border-l-red-400 bg-red-50/50';
  if (days <= 3) return 'border-l-warm-400 bg-warm-50/50';
  if (days <= 7) return 'border-l-yellow-400 bg-yellow-50/30';
  return 'border-l-blue-300 bg-blue-50/30';
}

function getDayLabel(days: number): string {
  if (days === 0) return '就是今天！';
  if (days === 1) return '就在明天';
  return `还有 ${days} 天`;
}

export default function ReminderCard({ reminder }: Props) {
  const navigate = useNavigate();
  const { event, friend, daysUntil } = reminder;
  const urgencyClass = getUrgencyClass(daysUntil);

  return (
    <div
      className={`card border-l-4 ${urgencyClass} hover:shadow-card-hover transition-shadow cursor-pointer`}
      onClick={() => {
        if (friend) {
          navigate(`/friend/${friend.id}`);
        }
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-gray-800">
              {event.name}
            </span>
            {event.type === 'birthday' && (
              <span className="text-xs bg-pink-100 text-pink-600 px-2 py-0.5 rounded-full font-medium">
                🎂 生日
              </span>
            )}
            {event.type === 'holiday' && (
              <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-medium">
                🎉 节日
              </span>
            )}
          </div>

          {friend && (
            <p className="text-sm text-gray-500 mt-1">
              给 <span className="font-medium text-gray-700">{friend.name}</span>{' '}
              的礼物准备好了吗？
              {friend.wishlist.length > 0 && (
                <span className="text-primary-500"> ({friend.wishlist.length} 个愿望可选)</span>
              )}
            </p>
          )}

          {!friend && event.type === 'holiday' && (
            <p className="text-sm text-gray-500 mt-1">
              记得给好朋友们准备礼物哦～
            </p>
          )}
        </div>

        <div className="flex-shrink-0 text-right">
          <span
            className={`text-sm font-bold ${
              daysUntil <= 1 ? 'text-red-500' : daysUntil <= 3 ? 'text-warm-500' : 'text-gray-600'
            }`}
          >
            {getDayLabel(daysUntil)}
          </span>
        </div>
      </div>

      {friend && friend.wishlist.length > 0 && (
        <div className="mt-2 pt-2 border-t border-gray-100 text-xs text-primary-500 flex items-center gap-1">
          👆 点击查看 {friend.name} 的愿望清单
        </div>
      )}
    </div>
  );
}
