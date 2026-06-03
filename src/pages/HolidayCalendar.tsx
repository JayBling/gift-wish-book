import { useState, useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import YearCalendar from '../components/reminder/YearCalendar';
import type { ReminderEvent, DateRule } from '../types';

type TabKind = 'all' | 'holiday' | 'birthday' | 'custom';

export default function HolidayCalendar() {
  const events = useAppStore((s) => s.events);
  const friends = useAppStore((s) => s.friends);
  const addEvent = useAppStore((s) => s.addEvent);
  const updateEvent = useAppStore((s) => s.updateEvent);
  const deleteEvent = useAppStore((s) => s.deleteEvent);
  const toggleEvent = useAppStore((s) => s.toggleEvent);

  const [tab, setTab] = useState<TabKind>('all');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());
  const [showForm, setShowForm] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingEvent, setEditingEvent] = useState<ReminderEvent | null>(null);
  const [form, setForm] = useState({
    name: '',
    type: 'custom' as 'holiday' | 'birthday' | 'custom' | 'legal',
    kind: 'solar' as 'solar' | 'lunar' | 'yearly' | 'once',
    month: '1',
    day: '1',
    date: '',
    friendId: '',
    reminderDays: '7,3,1',
    description: '',
    color: '#3b82f6',
  });

  const filtered = useMemo(() => {
    if (tab === 'all') return events;
    return events.filter((e) => e.type === tab);
  }, [events, tab]);

  const tabs: { key: TabKind; label: string; icon: string; color: string }[] = [
    { key: 'all', label: '全部', icon: '📅', color: 'bg-blue-500' },
    { key: 'holiday', label: '节日', icon: '🎉', color: 'bg-red-500' },
    { key: 'birthday', label: '生日', icon: '🎂', color: 'bg-pink-500' },
    { key: 'custom', label: '自定义', icon: '📌', color: 'bg-purple-500' },
  ];

  const getEventDateLabel = (event: ReminderEvent): string => {
    const rule = event.dateRule;
    switch (rule.kind) {
      case 'solar':
        return `每年 ${rule.month}月${rule.day}日`;
      case 'lunar':
        return `农历 ${rule.month}月${rule.day}日`;
      case 'yearly':
        return `每年 ${rule.date.slice(5)}`;
      case 'once':
        return rule.date;
    }
  };

  const getFriendName = (friendId?: string): string => {
    if (!friendId) return '';
    return friends.find((f) => f.id === friendId)?.name || '';
  };

  const openAddForm = () => {
    setEditingEvent(null);
    setForm({
      name: '', type: 'custom', kind: 'solar', month: '1', day: '1', date: '',
      friendId: '', reminderDays: '5,3,1,0', description: '', color: '#3b82f6',
    });
    setShowForm(true);
  };

  const openEditForm = (event: ReminderEvent) => {
    setEditingEvent(event);
    const rule = event.dateRule;
    setForm({
      name: event.name, type: event.type, kind: rule.kind as 'solar' | 'lunar' | 'yearly' | 'once',
      month: rule.kind === 'solar' || rule.kind === 'lunar' ? String((rule as any).month) : '1',
      day: rule.kind === 'solar' || rule.kind === 'lunar' ? String((rule as any).day) : '1',
      date: rule.kind === 'yearly' || rule.kind === 'once' ? (rule as any).date : '',
      friendId: event.friendId || '', reminderDays: event.reminderDays.join(','),
      description: event.description || '', color: event.color || '#3b82f6',
    });
    setShowForm(true);
  };

  const handleSubmit = () => {
    let dateRule: DateRule;
    if (form.kind === 'solar') {
      dateRule = { kind: 'solar', month: Number(form.month), day: Number(form.day) };
    } else if (form.kind === 'lunar') {
      dateRule = { kind: 'lunar', month: Number(form.month), day: Number(form.day) };
    } else if (form.kind === 'yearly') {
      dateRule = { kind: 'yearly', date: form.date };
    } else {
      dateRule = { kind: 'once', date: form.date };
    }

    const reminderDays = form.reminderDays
      .split(',')
      .map((n) => parseInt(n.trim()))
      .filter((n) => !isNaN(n) && n >= 0);

    if (editingEvent) {
      updateEvent(editingEvent.id, {
        name: form.name,
        description: form.description || undefined,
        color: form.type === 'custom' ? form.color : undefined,
        dateRule,
        type: form.type,
        friendId: form.friendId || undefined,
        reminderDays: reminderDays.length > 0 ? reminderDays : [5,3,1,0],
      });
    } else {
      addEvent({
        name: form.name,
        description: form.description || undefined,
        color: form.type === 'custom' ? form.color : undefined,
        dateRule,
        type: form.type,
        friendId: form.friendId || undefined,
        reminderDays: reminderDays.length > 0 ? reminderDays : [5,3,1,0],
        enabled: true,
      });
    }

    setShowForm(false);
    setEditingEvent(null);
  };

  return (
    <div className="space-y-4">
      {/* 头部 */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <span>📅</span> 节日与提醒
        </h2>
        <div className="flex gap-2">
          {filtered.length > 0 && (
            <button
              onClick={() => {
                const allEnabled = filtered.every((e) => e.enabled);
                filtered.forEach((e) => {
                  if (e.enabled === allEnabled) toggleEvent(e.id);
                });
              }}
              className="btn-secondary text-sm"
            >
              {filtered.every((e) => e.enabled) ? '◻️ 全不选' : '✅ 全选'}
            </button>
          )}
          <button onClick={openAddForm} className="btn-primary text-sm">
            ✨ 添加提醒
          </button>
        </div>
      </div>

      {/* Tab 栏 */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              tab === t.key
                ? 'bg-white text-gray-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <span>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* 视图切换 */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setViewMode('list')}
          className={`text-xs px-3 py-1 rounded-lg font-medium transition-all ${viewMode === 'list' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-500'}`}
        >
          📋 列表
        </button>
        <button
          onClick={() => setViewMode('calendar')}
          className={`text-xs px-3 py-1 rounded-lg font-medium transition-all ${viewMode === 'calendar' ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-500'}`}
        >
          🗓️ 日历
        </button>
      </div>

      {/* 日历视图 */}
      {viewMode === 'calendar' && (
        <YearCalendar events={events} year={calendarYear} onYearChange={setCalendarYear} />
      )}

      {/* 列表视图 */}
      {viewMode === 'list' && (
      <>
      {/* 事件列表 */}
      {filtered.length > 0 ? (
        <div className="space-y-2">
          {filtered.map((event) => (
            <div
              key={event.id}
              className={`card flex items-center gap-3 py-3 transition-all ${
                !event.enabled ? 'opacity-50' : ''
              }`}
            >
              <button
                onClick={() => toggleEvent(event.id)}
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                  event.enabled
                    ? 'bg-primary-500 border-primary-500 text-white text-xs'
                    : 'border-gray-300'
                }`}
              >
                {event.enabled ? '✓' : ''}
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-800 text-sm">{event.name}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
                    event.type === 'holiday' ? 'bg-blue-100 text-blue-600' :
                    event.type === 'birthday' ? 'bg-pink-100 text-pink-600' :
                    'bg-gray-100 text-gray-500'
                  }`}>
                    {event.type === 'holiday' ? '节日' : event.type === 'birthday' ? '生日' : '自定义'}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  <span className="text-xs text-gray-400">
                    {getEventDateLabel(event)}
                  </span>
                  {event.friendId && (
                    <span className="text-xs text-primary-400">
                      👤 {getFriendName(event.friendId)}
                    </span>
                  )}
                  <span className="text-xs text-gray-400">
                    提前 {event.reminderDays.join(', ')} 天提醒
                  </span>
                </div>
              </div>

              <button
                onClick={() => openEditForm(event)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 flex-shrink-0"
              >
                ✏️
              </button>
              <button
                onClick={() => setDeletingId(event.id)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 flex-shrink-0"
              >
                🗑
              </button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon="📅" title="没有提醒事件" description="当前分类下没有提醒" />
      )}
      </>
      )}

      {/* 添加/编辑弹窗 */}
      <Modal
        open={showForm}
        onClose={() => { setShowForm(false); setEditingEvent(null); }}
        title={editingEvent ? '编辑提醒' : '添加提醒'}
        size="lg"
      >
        <div className="space-y-4">
          <div>
            <label className="label">事件名称 *</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="比如：妈妈的生日"
              required
            />
          </div>

          <div>
            <label className="label">类型</label>
            <div className="flex gap-2">
              {([
                ['holiday', '🎉 节日'],
                ['birthday', '🎂 生日'],
                ['custom', '📌 自定义'],
              ] as const).map(([v, label]) => (
                <button
                  key={v}
                  onClick={() => setForm({ ...form, type: v, friendId: v === 'birthday' ? form.friendId : '' })}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                    form.type === v
                      ? 'bg-primary-500 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {form.type === 'birthday' && (
            <div>
              <label className="label">关联好友</label>
              <select
                className="input"
                value={form.friendId}
                onChange={(e) => setForm({ ...form, friendId: e.target.value })}
              >
                <option value="">选择好友...</option>
                {friends.map((f) => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="label">日期类型</label>
            <div className="flex gap-2">
              {([
                ['solar', '阳历'],
                ['lunar', '农历'],
                ['yearly', '每年固定'],
                ['once', '一次性'],
              ] as const).map(([v, label]) => (
                <button
                  key={v}
                  onClick={() => setForm({ ...form, kind: v })}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    form.kind === v
                      ? 'bg-gray-800 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {(form.kind === 'solar' || form.kind === 'lunar') && (
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="label">月</label>
                <input
                  className="input"
                  type="number"
                  min={1}
                  max={12}
                  value={form.month}
                  onChange={(e) => setForm({ ...form, month: e.target.value })}
                />
              </div>
              <div className="flex-1">
                <label className="label">日</label>
                <input
                  className="input"
                  type="number"
                  min={1}
                  max={31}
                  value={form.day}
                  onChange={(e) => setForm({ ...form, day: e.target.value })}
                />
              </div>
            </div>
          )}

          {(form.kind === 'yearly' || form.kind === 'once') && (
            <div>
              <label className="label">日期</label>
              <input
                className="input"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
          )}

          {/* 描述 */}
          <div>
            <label className="label">描述</label>
            <input
              className="input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="关于这个日期的备注..."
            />
          </div>

          {/* 颜色（仅自定义类型） */}
          {form.type === 'custom' && (
            <div>
              <label className="label">标记颜色</label>
              <div className="flex gap-2 items-center">
                {['#3b82f6','#8b5cf6','#ec4899','#f59e0b','#10b981','#ef4444','#6366f1','#14b8a6'].map((c) => (
                  <button key={c} type="button" onClick={() => setForm({ ...form, color: c })}
                    className={`w-8 h-8 rounded-full transition-all ${form.color === c ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : 'hover:scale-105'}`}
                    style={{ backgroundColor: c }} />
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="label">提前提醒天数（逗号分隔）</label>
            <input
              className="input"
              value={form.reminderDays}
              onChange={(e) => setForm({ ...form, reminderDays: e.target.value })}
              placeholder="5,3,1,0"
            />
            <p className="text-xs text-gray-400 mt-1">5,3,1,0 = 提前5/3/1天 + 当天提醒</p>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => { setShowForm(false); setEditingEvent(null); }}
              className="btn-secondary flex-1"
            >
              取消
            </button>
            <button onClick={handleSubmit} className="btn-primary flex-1">
              {editingEvent ? '💾 保存' : '✨ 添加'}
            </button>
          </div>
        </div>
      </Modal>

      {/* 删除确认 */}
      <ConfirmDialog
        open={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={() => { if (deletingId) deleteEvent(deletingId); setDeletingId(null); }}
        title="删除提醒"
        message="确定要删除这个提醒事件吗？"
        confirmText="删除"
        danger
      />
    </div>
  );
}
