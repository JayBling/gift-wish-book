import { useState, useRef } from 'react';
import { useAppStore } from '../store/useAppStore';
import Modal from '../components/common/Modal';
import { exportAllData, downloadFile, copyToClipboard, exportMyWishlist } from '../utils/export';

export default function Settings() {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const exportAll = useAppStore((s) => s.exportAllData);
  const importAllData = useAppStore((s) => s.importAllData);
  const resetAllData = useAppStore((s) => s.resetAllData);
  const myWishlist = useAppStore((s) => s.myWishlist);

  const [showReset, setShowReset] = useState(false);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [shareText, setShareText] = useState('');

  const handleExportAll = () => {
    const json = exportAll();
    downloadFile(json, `礼物小手账-备份-${new Date().toISOString().slice(0, 10)}.json`);
  };

  const handleExportMyWishlist = () => {
    const name = prompt('输入你的名字：');
    if (!name) return;
    const json = exportMyWishlist(name, myWishlist);
    copyToClipboard(json).then((ok) => {
      if (ok) {
        setShareText('已复制到剪贴板！');
        setTimeout(() => setShareText(''), 2000);
      } else {
        downloadFile(json, `愿望清单-${name}.json`);
      }
    });
  };

  const handleImportAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const result = importAllData(text);
      if (result.success) {
        setImportStatus('success');
        setTimeout(() => setImportStatus('idle'), 3000);
      } else {
        setImportStatus('error');
        setImportError(result.error || '导入失败');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 max-w-lg">
      <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
        <span>⚙️</span> 设置
      </h2>

      {/* 提醒设置 */}
      <section className="card space-y-4">
        <h3 className="font-semibold text-gray-700">🔔 提醒设置</h3>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-700">浏览器通知</p>
            <p className="text-xs text-gray-400">开启后会在节日/生日前发送浏览器通知</p>
          </div>
          <button
            onClick={() => updateSettings({ notificationsEnabled: !settings.notificationsEnabled })}
            className={`w-11 h-6 rounded-full transition-colors ${
              settings.notificationsEnabled ? 'bg-primary-500' : 'bg-gray-300'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                settings.notificationsEnabled ? 'translate-x-6' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        <div>
          <label className="label">默认提前提醒天数</label>
          <input
            className="input"
            value={settings.defaultReminderDays.join(',')}
            onChange={(e) => {
              const days = e.target.value.split(',').map((n) => parseInt(n.trim())).filter((n) => !isNaN(n) && n >= 0);
              updateSettings({ defaultReminderDays: days.length > 0 ? days : [7] });
            }}
            placeholder="7,3,1"
          />
          <p className="text-xs text-gray-400 mt-1">添加好友时的默认提前提醒天数</p>
        </div>
      </section>

      {/* 数据管理 */}
      <section className="card space-y-3">
        <h3 className="font-semibold text-gray-700">💾 数据管理</h3>

        <div className="space-y-2">
          <button onClick={handleExportMyWishlist} className="btn-secondary w-full justify-start text-sm">
            📤 分享我的愿望清单
          </button>
          {shareText && <p className="text-xs text-green-500 text-center">{shareText}</p>}

          <button onClick={handleExportAll} className="btn-secondary w-full justify-start text-sm">
            📥 导出全部数据（备份）
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary w-full justify-start text-sm"
          >
            📂 导入数据（还原备份）
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleImportAll}
          />

          {importStatus === 'success' && (
            <p className="text-xs text-green-500 text-center">✅ 数据导入成功！</p>
          )}
          {importStatus === 'error' && (
            <p className="text-xs text-red-500 text-center">❌ {importError}</p>
          )}

          <button
            onClick={() => setShowReset(true)}
            className="btn-ghost w-full justify-start text-sm text-red-500 hover:bg-red-50"
          >
            ⚠️ 清空所有数据
          </button>
        </div>
      </section>

      {/* 关于 */}
      <section className="card space-y-2">
        <h3 className="font-semibold text-gray-700">ℹ️ 关于</h3>
        <p className="text-sm text-gray-500">
          🎁 礼物小手账 — 帮你解决送礼烦恼
        </p>
        <p className="text-xs text-gray-400">
          所有数据存储在浏览器本地，不会上传到任何服务器。
        </p>
        <p className="text-xs text-gray-400">
          支持分享愿望清单给好友（通过 JSON 导入/导出）。
        </p>
      </section>

      {/* 重置确认 */}
      <Modal open={showReset} onClose={() => setShowReset(false)} title="⚠️ 清空所有数据" size="sm">
        <p className="text-sm text-gray-600 mb-4">
          此操作将清空所有愿望清单、好友和提醒数据，且无法恢复。建议先导出备份。
        </p>
        <div className="flex gap-3">
          <button onClick={() => setShowReset(false)} className="btn-secondary flex-1">
            取消
          </button>
          <button
            onClick={() => { resetAllData(); setShowReset(false); }}
            className="btn-danger flex-1"
          >
            确认清空
          </button>
        </div>
      </Modal>
    </div>
  );
}
