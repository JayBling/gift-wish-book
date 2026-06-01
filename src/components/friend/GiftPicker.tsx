import { useState, useCallback } from 'react';
import type { WishItem } from '../../types';

interface Props {
  items: WishItem[];
  friendName: string;
}

export default function GiftPicker({ items, friendName }: Props) {
  const [picked, setPicked] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);

  const spinWheel = useCallback(() => {
    if (items.length === 0) return;
    setIsSpinning(true);
    setPicked(null);

    // 模拟转盘动画
    let count = 0;
    const maxCount = 15;
    const interval = setInterval(() => {
      count++;
      const randomIndex = Math.floor(Math.random() * items.length);
      setPicked(items[randomIndex].id);
      if (count >= maxCount) {
        clearInterval(interval);
        setIsSpinning(false);
        setPicked(items[Math.floor(Math.random() * items.length)].id);
      }
    }, 100 + Math.random() * 100);
  }, [items]);

  const pickedItem = picked ? items.find((i) => i.id === picked) : null;

  const copyShareText = () => {
    if (!pickedItem) return;
    const text = `我决定送${friendName}：${pickedItem.name}${pickedItem.purchaseLink ? `\n购买链接：${pickedItem.purchaseLink}` : ''}`;
    navigator.clipboard.writeText(text);
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-8">
        <span className="text-3xl">🎰</span>
        <p className="text-sm text-gray-400 mt-2">好友还没有添加愿望，无法抽取</p>
      </div>
    );
  }

  return (
    <div className="card text-center">
      <h3 className="font-semibold text-gray-700 mb-3 flex items-center justify-center gap-2">
        <span>🎰</span> 纠结选哪个？转一转！
      </h3>

      {/* 转盘区域 */}
      <div className={`py-4 transition-all ${isSpinning ? 'scale-105' : ''}`}>
        {pickedItem ? (
          <div className="space-y-2">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-primary-100 to-warm-100 flex items-center justify-center text-3xl animate-bounce">
              🎁
            </div>
            <p className="font-bold text-lg text-gray-800">{pickedItem.name}</p>
            {pickedItem.description && (
              <p className="text-sm text-gray-500">{pickedItem.description}</p>
            )}
            {pickedItem.priceRange && pickedItem.priceRange[1] > 0 && (
              <p className="text-sm text-primary-500 font-medium">
                ¥{pickedItem.priceRange[0]} ~ ¥{pickedItem.priceRange[1]}
              </p>
            )}
            {!isSpinning && (
              <button onClick={copyShareText} className="btn-ghost text-xs">
                📋 复制送礼信息
              </button>
            )}
          </div>
        ) : (
          <div className="text-6xl py-4">🎪</div>
        )}
      </div>

      <button
        onClick={spinWheel}
        disabled={isSpinning}
        className="btn-warm w-full mt-2"
      >
        {isSpinning ? '🎡 转动中...' : '🎯 帮我选一个！'}
      </button>
    </div>
  );
}
