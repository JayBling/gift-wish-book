import { NavLink, Outlet } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { useReminders } from '../../hooks/useReminders';

const navItems = [
  { path: '/', label: '首页', icon: '🏠' },
  { path: '/profile', label: '我的', icon: '👤' },
  { path: '/friends', label: '好友', icon: '👥' },
  { path: '/holidays', label: '节日', icon: '📅' },
  { path: '/settings', label: '设置', icon: '⚙️' },
];

export default function Layout() {
  const reminders = useReminders(30);
  const myWishlist = useAppStore((s) => s.myWishlist);
  const friends = useAppStore((s) => s.friends);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Google 四色顶条 */}
      <div className="h-1 bg-gradient-to-r from-blue-500 via-red-500 via-yellow-500 to-green-500 sticky top-0 z-50" />
      {/* 顶部栏 */}
      <header className="bg-white sticky top-1 z-40">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎁</span>
            <h1 className="text-lg font-medium text-gray-800 tracking-tight">礼物小手账</h1>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-primary-500" />{myWishlist.length} 愿望</span>
            <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-success-500" />{friends.length} 好友</span>
            {reminders.length > 0 && (
              <span className="flex items-center gap-1 text-primary-500 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-accent-500 animate-pulse" />{reminders.length} 提醒
              </span>
            )}
          </div>
        </div>
      </header>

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
                `flex flex-col items-center gap-0.5 px-3 py-1 rounded-2xl transition-all duration-200 ${
                  isActive ? 'text-primary-500' : 'text-gray-400 hover:text-gray-600'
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
              `flex flex-col items-center gap-0.5 w-12 py-2 rounded-2xl transition-all duration-200 ${
                isActive ? 'text-primary-500 bg-primary-50' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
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
