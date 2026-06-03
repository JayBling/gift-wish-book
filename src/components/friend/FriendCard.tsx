import { useNavigate } from 'react-router-dom';
import type { Friend } from '../../types';

interface Props {
  friend: Friend;
  onEdit: () => void;
  onDelete: () => void;
}

export default function FriendCard({ friend, onEdit, onDelete }: Props) {
  const navigate = useNavigate();

  return (
    <div className="card hover:shadow-card-hover transition-shadow">
      <div className="flex items-center gap-4">
        {/* 头像 */}
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-100 to-warm-100 flex items-center justify-center text-3xl flex-shrink-0">
          {friend.avatar || '👤'}
        </div>

        {/* 信息 */}
        <div className="flex-1 min-w-0" onClick={() => navigate(`/friend/${friend.id}`)} style={{ cursor: 'pointer' }}>
          <h3 className="font-semibold text-gray-800">{friend.name}</h3>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            {friend.relation && (
              <span className="text-xs text-gray-400">{friend.relation}</span>
            )}
            {friend.birthday && (
              <span className="text-xs text-warm-500 bg-warm-50 px-2 py-0.5 rounded-full font-medium">
                🎂 {friend.birthday.slice(5)}
              </span>
            )}
            <span className="text-xs text-gray-400">
              {friend.wishlist.length} 个愿望
            </span>
          </div>
          {friend.notes && (
            <p className="text-xs text-gray-400 mt-1 truncate">📝 {friend.notes}</p>
          )}
        </div>

        {/* 操作 */}
        <div className="flex gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(); }}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400"
          >
            ✏️
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500"
          >
            🗑
          </button>
        </div>
      </div>

      {/* 点击查看愿望清单 */}
      <button
        onClick={() => navigate(`/friend/${friend.id}`)}
        className="w-full mt-3 pt-3 border-t border-gray-50 text-sm text-primary-500 hover:text-primary-600 font-medium text-center"
      >
        查看愿望清单 →
      </button>
    </div>
  );
}
