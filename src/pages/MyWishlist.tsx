import { useState, useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import WishItemCard from '../components/wishlist/WishItemCard';
import WishItemForm, { type FormData } from '../components/wishlist/WishItemForm';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { copyToClipboard, exportMyWishlist, downloadFile } from '../utils/export';
import type { WishItem } from '../types';

export default function MyWishlist() {
  const myWishlist = useAppStore((s) => s.myWishlist);
  const addWishItem = useAppStore((s) => s.addWishItem);
  const updateWishItem = useAppStore((s) => s.updateWishItem);
  const deleteWishItem = useAppStore((s) => s.deleteWishItem);

  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<WishItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<0 | 1 | 2 | 3>(0);
  const [sortBy, setSortBy] = useState<'newest' | 'priority'>('newest');
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    let list = [...myWishlist];
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(s) ||
          (i.description && i.description.toLowerCase().includes(s)) ||
          (i.category && i.category.toLowerCase().includes(s))
      );
    }
    if (priorityFilter > 0) {
      list = list.filter((i) => i.priority === priorityFilter);
    }
    if (sortBy === 'priority') {
      list.sort((a, b) => a.priority - b.priority);
    } else {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return list;
  }, [myWishlist, search, priorityFilter, sortBy]);

  const handleSubmit = (data: FormData) => {
    const item = {
      name: data.name,
      description: data.description || undefined,
      imageUrl: data.imageUrl || undefined,
      purchaseLink: data.purchaseLink || undefined,
      priceRange: data.priceMin || data.priceMax
        ? ([Number(data.priceMin) || 0, Number(data.priceMax) || 0] as [number, number])
        : undefined,
      priority: data.priority,
      category: data.category || undefined,
    };

    if (editingItem) {
      updateWishItem(editingItem.id, item);
    } else {
      addWishItem(item);
    }
    setShowForm(false);
    setEditingItem(null);
  };

  const handleShare = async () => {
    const name = prompt('请输入你的名字，好友会看到这个名字：');
    if (!name) return;
    const json = exportMyWishlist(name, myWishlist);
    const ok = await copyToClipboard(json);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      downloadFile(json, `我的愿望清单-${name}.json`);
    }
  };

  return (
    <div className="space-y-4">
      {/* 头部 */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <span>💝</span> 我的愿望清单
          <span className="text-sm font-normal text-gray-400">
            ({myWishlist.length})
          </span>
        </h2>
        <div className="flex gap-2">
          {myWishlist.length > 0 && (
            <button onClick={handleShare} className="btn-secondary text-sm">
              {copied ? '✅ 已复制' : '📤 分享清单'}
            </button>
          )}
          <button
            onClick={() => { setEditingItem(null); setShowForm(true); }}
            className="btn-primary text-sm"
          >
            ✨ 添加愿望
          </button>
        </div>
      </div>

      {/* 搜索和筛选 */}
      {myWishlist.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          <input
            className="input flex-1 min-w-[140px]"
            placeholder="搜索愿望..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="input w-auto"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(Number(e.target.value) as 0 | 1 | 2 | 3)}
          >
            <option value={0}>全部优先级</option>
            <option value={1}>🤩 超想要</option>
            <option value={2}>😊 挺想要</option>
            <option value={3}>🤔 随便</option>
          </select>
          <select
            className="input w-auto"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'priority')}
          >
            <option value="newest">最新</option>
            <option value="priority">优先级</option>
          </select>
        </div>
      )}

      {/* 列表 */}
      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((item) => (
            <WishItemCard
              key={item.id}
              item={item}
              onEdit={() => { setEditingItem(item); setShowForm(true); }}
              onDelete={() => setDeletingId(item.id)}
            />
          ))}
        </div>
      ) : myWishlist.length > 0 ? (
        <EmptyState icon="🔍" title="没有匹配的愿望" description="换个关键词或筛选条件试试" />
      ) : (
        <EmptyState
          icon="💝"
          title="还没有愿望"
          description="添加你想要的东西，分享给好友"
          action={
            <button
              onClick={() => { setEditingItem(null); setShowForm(true); }}
              className="btn-primary"
            >
              ✨ 添加第一个愿望
            </button>
          }
        />
      )}

      {/* 表单弹窗 */}
      <WishItemForm
        open={showForm}
        onClose={() => { setShowForm(false); setEditingItem(null); }}
        onSubmit={handleSubmit}
        initialData={editingItem}
      />

      {/* 删除确认 */}
      <ConfirmDialog
        open={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={() => { if (deletingId) deleteWishItem(deletingId); setDeletingId(null); }}
        title="删除愿望"
        message="确定要删除这个愿望吗？"
        confirmText="删除"
        danger
      />
    </div>
  );
}
