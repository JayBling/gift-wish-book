import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import WishItemCard from '../components/wishlist/WishItemCard';
import WishItemForm, { type FormData } from '../components/wishlist/WishItemForm';
import ConfirmDialog from '../components/common/ConfirmDialog';
import GiftPicker from '../components/friend/GiftPicker';
import EmptyState from '../components/common/EmptyState';
import { exportMyWishlist, copyToClipboard, downloadFile } from '../utils/export';
import type { WishItem } from '../types';

export default function FriendDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const friend = useAppStore((s) => s.friends.find((f) => f.id === id));
  const addFriendWishItem = useAppStore((s) => s.addFriendWishItem);
  const updateFriendWishItem = useAppStore((s) => s.updateFriendWishItem);
  const deleteFriendWishItem = useAppStore((s) => s.deleteFriendWishItem);

  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<WishItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showGiftPicker, setShowGiftPicker] = useState(false);

  if (!friend) {
    return (
      <EmptyState icon="🔍" title="好友未找到"
        action={<button onClick={() => navigate('/friends')} className="btn-primary">← 返回好友列表</button>} />
    );
  }

  const handleSubmit = (data: FormData) => {
    const item = {
      name: data.name, description: data.description || undefined,
      imageUrl: data.imageUrl || undefined, purchaseLink: data.purchaseLink || undefined,
      priceRange: data.priceMin || data.priceMax ? ([Number(data.priceMin) || 0, Number(data.priceMax) || 0] as [number, number]) : undefined,
      priority: data.priority, category: data.category || undefined,
    };
    if (editingItem) { updateFriendWishItem(friend.id, editingItem.id, item); }
    else { addFriendWishItem(friend.id, item); }
    setShowForm(false); setEditingItem(null);
  };

  const handleExportFriend = () => {
    const json = exportMyWishlist(friend.name, friend.wishlist, friend.avatar);
    copyToClipboard(json).then((ok) => {
      if (ok) alert('已复制好友愿望清单！'); else downloadFile(json, `愿望清单-${friend.name}.json`);
    });
  };

  const sorted = [...friend.wishlist].sort((a, b) => a.priority - b.priority);

  return (
    <div className="space-y-4">
      <button onClick={() => navigate('/friends')} className="text-sm text-gray-500 hover:text-gray-700">← 返回好友列表</button>

      <div className="card">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-100 to-warm-100 flex items-center justify-center text-4xl">{friend.avatar || '👤'}</div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">{friend.name}</h2>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              {friend.relation && <span className="text-sm text-gray-400">{friend.relation}</span>}
              {friend.birthday && <span className="text-xs text-warm-500 bg-warm-50 px-2 py-0.5 rounded-full font-medium">🎂 {friend.birthday.slice(5)}</span>}
              {friend.notes && <span className="text-xs text-gray-400">📝 {friend.notes}</span>}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <h3 className="text-lg font-bold text-gray-800">🎁 愿望清单 ({friend.wishlist.length})</h3>
        <div className="flex gap-2">
          {friend.wishlist.length > 0 && <button onClick={() => setShowGiftPicker(!showGiftPicker)} className="btn-warm text-sm">🎰 帮我选</button>}
          <button onClick={handleExportFriend} className="btn-secondary text-sm">📤 导出清单</button>
          <button onClick={() => { setEditingItem(null); setShowForm(true); }} className="btn-primary text-sm">✨ 手动添加</button>
        </div>
      </div>

      {showGiftPicker && <GiftPicker items={friend.wishlist} friendName={friend.name} />}

      {sorted.length > 0 ? (
        <div className="space-y-3">
          {sorted.map((item) => (
            <WishItemCard key={item.id} item={item}
              onEdit={() => { setEditingItem(item); setShowForm(true); }}
              onDelete={() => setDeletingId(item.id)} />
          ))}
        </div>
      ) : (
        <EmptyState icon="📭" title={`${friend.name}还没有愿望`} description="可以让好友导出愿望清单分享给你" />
      )}

      <WishItemForm open={showForm} onClose={() => { setShowForm(false); setEditingItem(null); }} onSubmit={handleSubmit} initialData={editingItem} />
      <ConfirmDialog open={!!deletingId} onClose={() => setDeletingId(null)} onConfirm={() => { if (deletingId) deleteFriendWishItem(friend.id, deletingId); setDeletingId(null); }} title="删除愿望" message="确定要删除吗？" confirmText="删除" danger />
    </div>
  );
}
