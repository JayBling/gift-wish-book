import { useState, useEffect, useRef } from 'react';
import type { WishItem } from '../../types';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: FormData) => void;
  initialData?: WishItem | null;
}

export interface FormData {
  name: string;
  description: string;
  imageUrl: string;
  purchaseLink: string;
  priceMin: string;
  priceMax: string;
  priority: 1 | 2 | 3;
  category: string;
}

const emptyForm: FormData = {
  name: '',
  description: '',
  imageUrl: '',
  purchaseLink: '',
  priceMin: '',
  priceMax: '',
  priority: 2,
  category: '',
};

const categories = ['数码', '服饰', '美妆', '书籍', '运动', '家居', '美食', '游戏', '手工', '其他'];

export default function WishItemForm({ open, onClose, onSubmit, initialData }: Props) {
  const [form, setForm] = useState<FormData>(emptyForm);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [customCategory, setCustomCategory] = useState('');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 图片压缩并转 base64
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 300;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg', 0.7);
        setImagePreview(base64);
        update('imageUrl', base64);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview('');
    update('imageUrl', '');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  useEffect(() => {
    if (initialData) {
      const cat = initialData.category || '';
      const isCustom = !!cat && !categories.includes(cat);
      setForm({
        name: initialData.name,
        description: initialData.description || '',
        imageUrl: initialData.imageUrl || '',
        purchaseLink: initialData.purchaseLink || '',
        priceMin: initialData.priceRange ? String(initialData.priceRange[0]) : '',
        priceMax: initialData.priceRange ? String(initialData.priceRange[1]) : '',
        priority: initialData.priority,
        category: isCustom ? '其他' : cat,
      });
      setCustomCategory(isCustom ? cat : '');
      setIsCustomCategory(isCustom);
      setImagePreview(initialData.imageUrl || '');
    } else {
      setForm(emptyForm);
      setCustomCategory('');
      setIsCustomCategory(false);
      setImagePreview('');
    }
  }, [initialData, open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    // 如果选了"其他"且有自定义输入，使用自定义分类名
    const submitData = { ...form };
    if (isCustomCategory && customCategory.trim()) {
      submitData.category = customCategory.trim();
    }
    onSubmit(submitData);
    setForm(emptyForm);
    setCustomCategory('');
    setIsCustomCategory(false);
    setImagePreview('');
  };

  const update = (k: keyof FormData, v: string | number) =>
    setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-t-2xl sm:rounded-2xl shadow-xl w-full max-w-md mx-auto p-5 sm:p-6 max-h-[85vh] overflow-y-auto"
        style={{ animation: 'slideUp 0.25s ease-out' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">
            {initialData ? '编辑愿望' : '添加愿望'}
          </h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 名称 */}
          <div>
            <label className="label">物品名称 *</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="比如：AirPods Pro 第二代"
              autoFocus
              required
            />
          </div>

          {/* 描述 */}
          <div>
            <label className="label">描述</label>
            <textarea
              className="input resize-none"
              rows={2}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              placeholder="颜色、型号、尺码等补充信息..."
            />
          </div>

          {/* 图片上传 */}
          <div>
            <label className="label">物品图片</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            {imagePreview ? (
              <div className="relative inline-block">
                <img src={imagePreview} alt="预览" className="w-24 h-24 object-cover rounded-xl border" />
                <button type="button" onClick={removeImage}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs flex items-center justify-center shadow">✕</button>
              </div>
            ) : (
              <button type="button" onClick={() => fileInputRef.current?.click()}
                className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-primary-300 hover:text-primary-400 transition-colors">
                <span className="text-2xl">📷</span>
                <span className="text-[10px] mt-1">上传图片</span>
              </button>
            )}
            <p className="text-xs text-gray-400 mt-1">支持 JPG/PNG，自动压缩到合适大小</p>
          </div>

          {/* 购买链接 */}
          <div>
            <label className="label">购买链接</label>
            <input
              className="input"
              value={form.purchaseLink}
              onChange={(e) => update('purchaseLink', e.target.value)}
              placeholder="https://..."
            />
          </div>

          {/* 价格范围 */}
          <div>
            <label className="label">价格范围 (¥)</label>
            <div className="flex items-center gap-2">
              <input
                className="input flex-1"
                value={form.priceMin}
                onChange={(e) => update('priceMin', e.target.value)}
                placeholder="最低"
                type="number"
              />
              <span className="text-gray-400">~</span>
              <input
                className="input flex-1"
                value={form.priceMax}
                onChange={(e) => update('priceMax', e.target.value)}
                placeholder="最高"
                type="number"
              />
            </div>
          </div>

          {/* 优先级 */}
          <div>
            <label className="label">想要程度</label>
            <div className="flex gap-2">
              {([
                [1, '🤩 超想要'],
                [2, '😊 挺想要'],
                [3, '🤔 随便'],
              ] as const).map(([v, label]) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => update('priority', v)}
                  className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                    form.priority === v
                      ? 'bg-primary-500 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* 分类 */}
          <div>
            <label className="label">分类</label>
            <button
              type="button"
              onClick={() => setShowCategoryPicker(!showCategoryPicker)}
              className="input text-left"
            >
              {isCustomCategory && customCategory
                ? customCategory
                : form.category || '选择分类...'}
            </button>
            {showCategoryPicker && (
              <div className="flex flex-wrap gap-2 mt-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      if (cat === '其他') {
                        update('category', '其他');
                        setIsCustomCategory(true);
                      } else {
                        update('category', form.category === cat ? '' : cat);
                        setIsCustomCategory(false);
                        setCustomCategory('');
                      }
                      setShowCategoryPicker(false);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      (cat === '其他' && isCustomCategory) || form.category === cat
                        ? 'bg-primary-500 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
            {isCustomCategory && (
              <input
                className="input mt-2"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="输入自定义分类名称..."
                autoFocus
              />
            )}
          </div>

          {/* 提交 */}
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
