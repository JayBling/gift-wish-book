import type { ShareData } from '../types';

export function exportMyWishlist(name: string, wishlist: ShareData['wishlist'], avatar?: string): string {
  const data: ShareData = {
    v: 1,
    name,
    avatar,
    wishlist,
    exportedAt: new Date().toISOString(),
  };
  return JSON.stringify(data, null, 2);
}

export function importWishlist(json: string): { success: true; data: ShareData } | { success: false; error: string } {
  try {
    const data = JSON.parse(json);
    if (!data || data.v !== 1) {
      return { success: false, error: '数据格式不正确，请检查复制的内容是否完整' };
    }
    if (!data.name) {
      return { success: false, error: '数据中缺少姓名' };
    }
    if (!Array.isArray(data.wishlist)) {
      return { success: false, error: '数据中缺少愿望清单' };
    }
    return { success: true, data: data as ShareData };
  } catch {
    return { success: false, error: 'JSON 解析失败，请检查复制的内容是否完整' };
  }
}

export function exportAllData(data: unknown): string {
  return JSON.stringify(data, null, 2);
}

export function downloadFile(content: string, filename: string) {
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function copyToClipboard(text: string): Promise<boolean> {
  return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
}
