import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import FriendCard from '../components/friend/FriendCard';
import FriendForm, { type FriendFormData } from '../components/friend/FriendForm';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import Modal from '../components/common/Modal';
import { importWishlist, exportMyWishlist, copyToClipboard, downloadFile } from '../utils/export';
import { generateId } from '../utils/id';
import type { Friend, WishItem } from '../types';

export default function Friends() {
  const friends = useAppStore((s) => s.friends);
  const myWishlist = useAppStore((s) => s.myWishlist);
  const addFriend = useAppStore((s) => s.addFriend);
  const updateFriend = useAppStore((s) => s.updateFriend);
  const deleteFriend = useAppStore((s) => s.deleteFriend);
  const importFriendWishlist = useAppStore((s) => s.importFriendWishlist);

  const [showForm, setShowForm] = useState(false);
  const [editingFriend, setEditingFriend] = useState<Friend | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [importJson, setImportJson] = useState('');
  const [importError, setImportError] = useState('');
  const [showShare, setShowShare] = useState(false);

  const handleSubmit = (data: FriendFormData) => {
    if (editingFriend) {
      updateFriend(editingFriend.id, {
        name: data.name,
        avatar: data.avatar,
        birthday: data.birthday || undefined,
        relation: data.relation || undefined,
        notes: data.notes || undefined,
      });
    } else {
      addFriend({
        name: data.name,
        avatar: data.avatar,
        birthday: data.birthday || undefined,
        relation: data.relation || undefined,
        notes: data.notes || undefined,
      });
    }
    setShowForm(false);
    setEditingFriend(null);
  };

  const handleImport = () => {
    const result = importWishlist(importJson);
    if (!result.success) {
      setImportError(result.error);
      return;
    }
    // 创建新好友或更新已有好友
    const existing = friends.find((f) => f.name === result.data.name);
    if (existing) {
      importFriendWishlist(existing.id, result.data.wishlist as WishItem[]);
    } else {
      const friendId = generateId();
      // 手动添加
      const newFriend: Friend = {
        id: friendId,
        name: result.data.name,
        avatar: result.data.avatar,
        wishlist: result.data.wishlist as WishItem[],
        createdAt: new Date().toISOString(),
      };
      // 直接操作 store
      const state = useAppStore.getState();
      useAppStore.setState({ friends: [...state.friends, newFriend] });
    }
    setImportJson('');
    setImportError('');
    setShowImport(false);
  };

  const handleShareOwn = () => {
    const name = prompt('输入你的名字：');
    if (!name) return;
    const json = exportMyWishlist(name, myWishlist, undefined);
    copyToClipboard(json).then((ok) => {
      if (ok) {
        alert('已复制到剪贴板！发给好友吧～');
      } else {
        downloadFile(json, `愿望清单-${name}.json`);
      }
    });
    setShowShare(false);
  };

  return (
    <div className="space-y-4">
      {/* 头部 */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <span>👥</span> 我的好友
          <span className="text-sm font-normal text-gray-400">({friends.length})</span>
        </h2>
        <div className="flex gap-2">
          <button onClick={() => setShowImport(true)} className="btn-secondary text-sm">
            📥 导入
          </button>
          <button onClick={() => setShowShare(true)} className="btn-secondary text-sm">
            📤 分享我的
          </button>
          <button
            onClick={() => { setEditingFriend(null); setShowForm(true); }}
            className="btn-primary text-sm"
          >
            ✨ 添加好友
          </button>
        </div>
      </div>

      {/* 好友列表 */}
      {friends.length > 0 ? (
        <div className="space-y-3">
          {friends.map((friend) => (
            <FriendCard
              key={friend.id}
              friend={friend}
              onEdit={() => { setEditingFriend(friend); setShowForm(true); }}
              onDelete={() => setDeletingId(friend.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon="👥"
          title="还没有添加好友"
          description="添加好友并导入他们的愿望清单，再也不愁送什么了"
          action={
            <div className="flex gap-3">
              <button
                onClick={() => { setEditingFriend(null); setShowForm(true); }}
                className="btn-primary"
              >
                ✨ 添加好友
              </button>
              <button onClick={() => setShowImport(true)} className="btn-secondary">
                📥 导入愿望清单
              </button>
            </div>
          }
        />
      )}

      {/* 添加/编辑好友弹窗 */}
      <FriendForm
        open={showForm}
        onClose={() => { setShowForm(false); setEditingFriend(null); }}
        onSubmit={handleSubmit}
        initialData={editingFriend}
      />

      {/* 删除确认 */}
      <ConfirmDialog
        open={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={() => { if (deletingId) deleteFriend(deletingId); setDeletingId(null); }}
        title="删除好友"
        message="确定要删除这个好友吗？相关的生日提醒也会被删除。"
        confirmText="删除"
        danger
      />

      {/* 导入弹窗 */}
      <Modal open={showImport} onClose={() => { setShowImport(false); setImportError(''); setImportJson(''); }} title="📥 导入好友愿望清单">
        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            让好友在「设置 → 分享我的愿望清单」中导出 JSON，然后粘贴到下方
          </p>
          <textarea
            className="input resize-none"
            rows={6}
            value={importJson}
            onChange={(e) => { setImportJson(e.target.value); setImportError(''); }}
            placeholder="粘贴 JSON 数据..."
          />
          {importError && (
            <p className="text-sm text-red-500">{importError}</p>
          )}
          <div className="flex gap-3">
            <button onClick={() => setShowImport(false)} className="btn-secondary flex-1">取消</button>
            <button onClick={handleImport} className="btn-primary flex-1" disabled={!importJson.trim()}>
              📥 导入
            </button>
          </div>
        </div>
      </Modal>

      {/* 分享自己的弹窗 */}
      <Modal open={showShare} onClose={() => setShowShare(false)} title="📤 分享我的愿望清单">
        <div className="space-y-4 text-center">
          <span className="text-5xl">📤</span>
          <p className="text-sm text-gray-500">
            将你的愿望清单导出为 JSON，发送给好友，他们就能导入你的愿望清单了
          </p>
          {myWishlist.length === 0 ? (
            <p className="text-sm text-red-400">你还没有添加任何愿望，先去添加吧！</p>
          ) : (
            <p className="text-sm text-gray-700">当前有 <strong>{myWishlist.length}</strong> 个愿望</p>
          )}
          <div className="flex gap-3">
            <button onClick={() => setShowShare(false)} className="btn-secondary flex-1">取消</button>
            <button onClick={handleShareOwn} className="btn-primary flex-1" disabled={myWishlist.length === 0}>
              📋 复制分享数据
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
