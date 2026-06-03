interface Props {
  item: {
    id: string;
    name: string;
    description?: string;
    imageUrl?: string;
    purchaseLink?: string;
    priceRange?: [number, number];
    priority: 1 | 2 | 3;
    category?: string;
  };
  onEdit?: () => void;
  onDelete?: () => void;
  readOnly?: boolean;
  showPickedTag?: boolean;
}

const priorityConfig: Record<number, { label: string; color: string; bg: string }> = {
  1: { label: '超想要', color: 'text-red-600', bg: 'bg-red-50' },
  2: { label: '挺想要', color: 'text-warm-600', bg: 'bg-warm-50' },
  3: { label: '随便', color: 'text-gray-500', bg: 'bg-gray-100' },
};

export default function WishItemCard({ item, onEdit, onDelete, readOnly, showPickedTag }: Props) {
  const priority = priorityConfig[item.priority];

  return (
    <div className="card group hover:shadow-card-hover transition-shadow">
      <div className="flex gap-4">
        {/* 图片 */}
        <div className="w-20 h-20 rounded-xl bg-gray-100 flex-shrink-0 overflow-hidden">
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={item.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl">
              🎁
            </div>
          )}
        </div>

        {/* 信息 */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-gray-800 truncate">{item.name}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${priority.bg} ${priority.color}`}>
              {priority.label}
            </span>
          </div>

          {item.description && (
            <p className="text-sm text-gray-500 mt-1 line-clamp-2">{item.description}</p>
          )}

          <div className="flex items-center gap-3 mt-2 flex-wrap">
            {item.priceRange && item.priceRange[1] > 0 && (
              <span className="text-sm text-gray-600">
                ¥{item.priceRange[0]} ~ ¥{item.priceRange[1]}
              </span>
            )}
            {item.category && (
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                {item.category}
              </span>
            )}
            {item.purchaseLink && (
              <a
                href={item.purchaseLink.startsWith('http') ? item.purchaseLink : `https://${item.purchaseLink}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary-500 hover:text-primary-600 underline"
                onClick={(e) => e.stopPropagation()}
              >
                购买链接 🔗
              </a>
            )}
          </div>
        </div>
      </div>

      {/* 操作按钮 */}
      {!readOnly && (
        <div className="flex justify-end gap-2 mt-3 pt-3 border-t border-gray-50">
          {onEdit && (
            <button onClick={onEdit} className="btn-ghost text-xs py-1.5 px-3">
              ✏️ 编辑
            </button>
          )}
          {onDelete && (
            <button onClick={onDelete} className="btn-ghost text-xs py-1.5 px-3 text-red-500 hover:bg-red-50">
              🗑 删除
            </button>
          )}
          {showPickedTag && (
            <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full font-medium">
              ✅ 已选
            </span>
          )}
        </div>
      )}
    </div>
  );
}
