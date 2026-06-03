import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { useReminders } from '../hooks/useReminders';
import ReminderList from '../components/reminder/ReminderList';
import EmptyState from '../components/common/EmptyState';

export default function Dashboard() {
  const navigate = useNavigate();
  const reminders = useReminders(30);
  const friends = useAppStore((s) => s.friends);
  const myWishlist = useAppStore((s) => s.myWishlist);

  const quickActions = [
    { icon: '💝', title: '我的愿望清单', desc: `${myWishlist.length} 个愿望`, action: () => navigate('/my-wishlist'),
      bg: 'bg-blue-50', iconBg: 'bg-blue-100', text: 'text-blue-600', sub: 'text-blue-400', dot: 'bg-blue-500' },
    { icon: '👥', title: '我的好友', desc: `${friends.length} 位好友`, action: () => navigate('/friends'),
      bg: 'bg-green-50', iconBg: 'bg-green-100', text: 'text-green-600', sub: 'text-green-400', dot: 'bg-green-500' },
    { icon: '📅', title: '节日日历', desc: '查看节日安排', action: () => navigate('/holidays'),
      bg: 'bg-yellow-50', iconBg: 'bg-yellow-100', text: 'text-yellow-600', sub: 'text-yellow-400', dot: 'bg-yellow-500' },
    { icon: '📤', title: '分享愿望清单', desc: '导出给好友', action: () => navigate('/settings'),
      bg: 'bg-red-50', iconBg: 'bg-red-100', text: 'text-red-600', sub: 'text-red-400', dot: 'bg-red-500' },
  ];

  return (
    <div className="space-y-6">
      {/* 提醒区域 */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-medium text-gray-800 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-sm">🔔</span>
            送礼提醒
          </h2>
          {reminders.length > 0 && (
            <span className="text-xs bg-red-50 text-red-600 px-3 py-1 rounded-full font-medium">{reminders.length} 条</span>
          )}
        </div>
        <ReminderList reminders={reminders.slice(0, 5)} />
        {reminders.length > 5 && <p className="text-center text-xs text-gray-400 mt-2">还有 {reminders.length - 5} 条提醒...</p>}
      </section>

      {/* 快捷操作 */}
      <section>
        <h2 className="text-lg font-medium text-gray-800 mb-3 flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm">⚡</span>
          快捷操作
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {quickActions.map((action) => (
            <button key={action.title} onClick={action.action}
              className={`${action.bg} rounded-2xl p-4 hover:shadow-card-hover transition-all active:scale-95 text-left border-0`}>
              <div className={`w-10 h-10 rounded-xl ${action.iconBg} flex items-center justify-center text-xl mb-2`}>{action.icon}</div>
              <h3 className={`text-sm font-medium ${action.text}`}>{action.title}</h3>
              <p className={`text-xs ${action.sub} mt-0.5`}>{action.desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* 好友愿望概览 */}
      {friends.length > 0 && (
        <section>
          <h2 className="text-lg font-medium text-gray-800 mb-3 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-sm">👥</span>
            好友愿望状态
          </h2>
          <div className="space-y-2">
            {friends.map((friend, i) => {
              const colors = ['border-l-blue-400 bg-blue-50/40', 'border-l-green-400 bg-green-50/40', 'border-l-yellow-400 bg-yellow-50/40', 'border-l-red-400 bg-red-50/40'];
              return (
                <div key={friend.id} onClick={() => navigate(`/friend/${friend.id}`)}
                  className={`card border-l-4 ${colors[i % 4]} flex items-center gap-3 hover:shadow-card-hover transition-all cursor-pointer py-3`}>
                  <span className="text-2xl">{friend.avatar || '👤'}</span>
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium text-gray-700">{friend.name}</span>
                    <span className="text-xs text-gray-400 ml-2">{friend.wishlist.length > 0 ? `${friend.wishlist.length} 个愿望` : '暂无愿望'}</span>
                  </div>
                  {friend.wishlist.length > 0 && <span className="text-primary-500 text-sm">查看 →</span>}
                  {friend.wishlist.length === 0 && <span className="text-xs text-gray-400">📭</span>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {friends.length === 0 && (
        <EmptyState icon="👋" title="欢迎使用礼物小手账！" description="先从添加好友开始，或者创建你的愿望清单吧"
          action={
            <div className="flex gap-3">
              <button onClick={() => navigate('/friends')} className="btn-primary text-sm">👥 添加好友</button>
              <button onClick={() => navigate('/my-wishlist')} className="btn-secondary text-sm">💝 我的愿望</button>
            </div>
          } />
      )}
    </div>
  );
}
