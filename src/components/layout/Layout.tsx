import { NavLink, Outlet } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { useReminders } from '../../hooks/useReminders';

const navItems = [
  { path: '/', label: '首页', icon: '🏠' },
  { path: '/my-wishlist', label: '我的愿望', icon: '💝' },
  { path: '/friends', label: '好友', icon: '👥' },
  { path: '/holidays', label: '节日', icon: '📅' },
  { path: '/settings', label: '设置', icon: '⚙️' },
];

export default function Layout() {
  const reminders = useReminders(30);
  const myWishlist = useAppStore((s) => s.myWishlist);
  const friends = useAppStore((s) => s.friends);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶部栏 */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎁</span>
            <h1 className="text-lg font-bold text-gray-800">礼物小手账</h1>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <span>💝 {myWishlist.length}</span>
            <span className="mx-1">·</span>
            <span>👥 {friends.length}</span>
            {reminders.length > 0 && (
              <>
                <span className="mx-1">·</span>
                <span className="text-primary-500 font-medium">{reminders.length} 个提醒</span>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 主体 */}
      <main className="flex-1 pb-20 sm:pb-6 sm:pl-16">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <Outlet />
        </div>
      </main>

      {/* 移动端底部导航 */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-40 sm:hidden safe-area-bottom">
        <div className="flex justify-around items-center h-16 max-w-5xl mx-auto px-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-colors ${
                  isActive
                    ? 'text-primary-500'
                    : 'text-gray-400 hover:text-gray-600'
                }`
              }
            >
              <span className="text-xl">{item.icon}</span>
              <span className="text-[10px] font-medium">{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* 桌面端侧边栏 */}
      <nav className="hidden sm:flex fixed left-0 top-14 bottom-0 w-16 bg-white border-r border-gray-100 flex-col items-center py-4 gap-1 z-30">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 w-12 py-2 rounded-xl transition-colors ${
                isActive
                  ? 'text-primary-500 bg-primary-50'
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
              }`
            }
          >
            <span className="text-lg">{item.icon}</span>
            <span className="text-[9px] font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
