import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { useReminders } from '../hooks/useReminders';
import { exportMyWishlist, copyToClipboard, downloadFile } from '../utils/export';
import { daysBetween } from '../utils/date';

const avatars = ['👤','🦊','🐱','🐶','🐰','🐻','🐼','🐨','🦄','🐙','🐵','🐮','🦁','🐯','🐸','🐧','🐤','🐌','🦋','🐞'];

export default function Profile() {
  const navigate = useNavigate();
  const profile = useAppStore((s) => s.profile);
  const myWishlist = useAppStore((s) => s.myWishlist);
  const friends = useAppStore((s) => s.friends);
  const events = useAppStore((s) => s.events);
  const reminders = useReminders(30);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [shareMsg, setShareMsg] = useState('');
  const avatarFileRef = useRef<HTMLInputElement>(null);

  const saveProfile = () => { useAppStore.setState((s) => ({ profile: { name: name.trim(), avatar } })); setEditing(false); };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas'); const maxW = 200; const scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale; canvas.height = img.height * scale;
        canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
        setAvatar(canvas.toDataURL('image/jpeg', 0.7));
      }; img.src = reader.result as string;
    }; reader.readAsDataURL(file);
  };

  const handleShare = () => {
    const n = profile.name || '我';
    const json = exportMyWishlist(n, myWishlist, profile.avatar);
    copyToClipboard(json).then((ok) => {
      if (ok) { setShareMsg('已复制！'); setTimeout(() => setShareMsg(''), 2000); }
      else downloadFile(json, `愿望清单-${n}.json`);
    });
  };

  const highPriority = myWishlist.filter((w) => w.priority === 1).length;
  const activeReminders = reminders.filter((r) => r.daysUntil <= 7).length;

  const getFriendStatus = (friend: typeof friends[0]) => {
    if (friend.lastImported) {
      const days = daysBetween(friend.lastImported, new Date().toISOString());
      if (days === 0) return '今天更新'; if (days === 1) return '昨天更新';
      if (days <= 3) return `${days}天前更新`; if (days <= 7) return '一周前更新';
      return `${Math.floor(days)}天前更新`;
    }
    return friend.wishlist.length > 0 ? '有愿望清单' : '暂无愿望';
  };

  return (
    <div className="space-y-5">
      {/* 头像区域 */}
      <div className="rounded-2xl bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6 text-center">
        <button onClick={() => { setName(profile.name); setAvatar(profile.avatar); setEditing(true); }}
          className="w-20 h-20 rounded-full bg-white shadow-card flex items-center justify-center text-5xl mx-auto hover:scale-105 transition-transform overflow-hidden ring-4 ring-white/80">
          {profile.avatar?.startsWith('data:') ? <img src={profile.avatar} alt="头像" className="w-full h-full object-cover rounded-full" /> : (profile.avatar || '👤')}
        </button>
        <h2 className="text-xl font-medium text-gray-800 mt-3">{profile.name || '未设置昵称'}</h2>
        <button onClick={() => { setName(profile.name); setAvatar(profile.avatar); setEditing(true); }} className="text-xs text-blue-500 mt-1 hover:underline">✏️ 编辑资料</button>
      </div>

      {/* 数据概览 */}
      <div className="grid grid-cols-3 gap-3">
        <button onClick={() => navigate('/my-wishlist')} className="rounded-2xl bg-blue-50 p-4 text-center hover:shadow-card-hover transition-shadow border-0">
          <span className="text-2xl">💝</span><p className="text-2xl font-bold mt-1 text-blue-600">{myWishlist.length}</p><p className="text-xs text-blue-500">我的愿望 ›</p>
        </button>
        <button onClick={() => navigate('/friends')} className="rounded-2xl bg-green-50 p-4 text-center hover:shadow-card-hover transition-shadow border-0">
          <span className="text-2xl">👥</span><p className="text-2xl font-bold mt-1 text-green-600">{friends.length}</p><p className="text-xs text-green-500">好友 ›</p>
        </button>
        <button onClick={() => navigate('/holidays')} className="rounded-2xl bg-yellow-50 p-4 text-center hover:shadow-card-hover transition-shadow border-0">
          <span className="text-2xl">📅</span><p className="text-2xl font-bold mt-1 text-yellow-600">{events.filter((e) => e.enabled).length}</p><p className="text-xs text-yellow-500">节日 ›</p>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-red-50 p-4 text-center"><p className="text-xs text-red-500 font-medium">🤩 超想要的</p><p className="text-2xl font-bold text-red-600 mt-1">{highPriority}</p></div>
        <div className="rounded-2xl bg-indigo-50 p-4 text-center"><p className="text-xs text-indigo-500 font-medium">⏰ 近期要送礼</p><p className="text-2xl font-bold text-indigo-600 mt-1">{activeReminders}</p></div>
      </div>

      <div className="card bg-gradient-to-r from-blue-50 to-purple-50 border-0">
        <button onClick={handleShare} className="btn-primary w-full text-sm">📤 分享我的愿望清单</button>
        {shareMsg && <p className="text-xs text-green-500 text-center mt-2">{shareMsg}</p>}
        {myWishlist.length === 0 && <p className="text-xs text-gray-400 text-center mt-2">先去「我的愿望」添加想要的礼物吧</p>}
      </div>

      {friends.length > 0 && (
        <div className="card">
          <h3 className="font-medium text-gray-700 flex items-center gap-2 mb-3"><span className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-xs">🟢</span>好友愿望状态</h3>
          {friends.slice(0, 5).map((friend) => (
            <div key={friend.id} onClick={() => navigate(`/friend/${friend.id}`)}
              className="flex items-center gap-3 py-2 px-3 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
              <span className="text-2xl">{friend.avatar || '👤'}</span>
              <div className="flex-1 min-w-0"><span className="text-sm font-medium text-gray-700">{friend.name}</span><span className="text-xs text-gray-400 ml-2">{friend.wishlist.length} 个愿望</span></div>
              <span className="text-xs text-gray-400">{getFriendStatus(friend)}</span><span className="text-gray-300 text-sm">›</span>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div className="fixed inset-0 bg-black/40" onClick={() => setEditing(false)} />
          <div className="relative bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-sm mx-auto p-5 sm:p-6" style={{ animation: 'slideUp 0.25s ease-out' }}>
            <h3 className="text-lg font-medium text-gray-800 mb-4">✏️ 编辑资料</h3>
            <div className="space-y-4">
              <div><label className="label">昵称</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="你的名字，好友会看到" autoFocus onKeyDown={(e) => e.key === 'Enter' && saveProfile()} /></div>
              <div>
                <label className="label">头像</label>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center text-3xl ring-2 ring-gray-200">
                    {avatar?.startsWith('data:') ? <img src={avatar} alt="预览" className="w-full h-full object-cover" /> : (avatar || '👤')}
                  </div>
                  <div><input ref={avatarFileRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" /><button type="button" onClick={() => avatarFileRef.current?.click()} className="btn-secondary text-xs py-1.5">📷 上传照片</button><p className="text-[10px] text-gray-400 mt-1">或选择 emoji</p></div>
                </div>
                <div className="flex flex-wrap gap-2">{avatars.map((emoji) => <button key={emoji} onClick={() => setAvatar(emoji)} className={`w-10 h-10 text-xl flex items-center justify-center rounded-xl transition-all ${avatar === emoji && !avatar?.startsWith('data:') ? 'bg-blue-100 ring-2 ring-blue-300' : 'bg-gray-50 hover:bg-gray-100'}`}>{emoji}</button>)}</div>
              </div>
              <div className="flex gap-3 pt-2"><button onClick={() => setEditing(false)} className="btn-secondary flex-1">取消</button><button onClick={saveProfile} className="btn-primary flex-1">💾 保存</button></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
