import { useState, useEffect } from 'react';
import type { Friend } from '../../types';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: FriendFormData) => void;
  initialData?: Friend | null;
}

export interface FriendFormData {
  name: string;
  avatar: string;
  birthday: string;
  relation: string;
  notes: string;
}

const avatars = ['👤', '🦊', '🐱', '🐶', '🐰', '🐻', '🐼', '🐨', '🦄', '🐙', '🐵', '🐮'];

const emptyForm: FriendFormData = {
  name: '',
  avatar: '👤',
  birthday: '',
  relation: '',
  notes: '',
};

export default function FriendForm({ open, onClose, onSubmit, initialData }: Props) {
  const [form, setForm] = useState<FriendFormData>(emptyForm);

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name,
        avatar: initialData.avatar || '👤',
        birthday: initialData.birthday || '',
        relation: initialData.relation || '',
        notes: initialData.notes || '',
      });
    } else {
      setForm(emptyForm);
    }
  }, [initialData, open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSubmit(form);
    setForm(emptyForm);
    onClose();
  };

  const update = (k: keyof FriendFormData, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-t-2xl sm:rounded-2xl shadow-xl w-full max-w-md mx-auto p-5 sm:p-6 max-h-[85vh] overflow-y-auto"
        style={{ animation: 'slideUp 0.25s ease-out' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">
            {initialData ? '编辑好友' : '添加好友'}
          </h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 头像选择 */}
          <div>
            <label className="label">头像</label>
            <div className="flex flex-wrap gap-2">
              {avatars.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => update('avatar', emoji)}
                  className={`w-10 h-10 text-xl flex items-center justify-center rounded-xl transition-all ${
                    form.avatar === emoji
                      ? 'bg-primary-100 ring-2 ring-primary-300'
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* 姓名 */}
          <div>
            <label className="label">姓名 *</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="好友的名字"
              required
              autoFocus
            />
          </div>

          {/* 关系 */}
          <div>
            <label className="label">关系</label>
            <input
              className="input"
              value={form.relation}
              onChange={(e) => update('relation', e.target.value)}
              placeholder="比如：大学室友、同事..."
            />
          </div>

          {/* 生日 */}
          <div>
            <label className="label">🎂 生日</label>
            <input
              className="input"
              type="date"
              value={form.birthday}
              onChange={(e) => update('birthday', e.target.value)}
            />
            <p className="text-xs text-gray-400 mt-1">设置生日后会自动创建生日提醒</p>
          </div>

          {/* 备注 */}
          <div>
            <label className="label">备注</label>
            <textarea
              className="input resize-none"
              rows={2}
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              placeholder="喜好、禁忌等备注..."
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              取消
            </button>
            <button type="submit" className="btn-primary flex-1">
              {initialData ? '💾 保存' : '✨ 添加'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
