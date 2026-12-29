import { useAppStore } from '../store/useAppStore';

/**
 * Displays a non-blocking in-app toast notification across iOS, Android, and Web.
 */
export const showAlert = (title, message = '', type) => {
  const text = message || title;
  if (!text) return;

  let resolvedType = type;
  if (!resolvedType) {
    const titleStr = String(title || '');
    if (/gagal|error|perhatian|peringatan|kosong|sama|belum/i.test(titleStr)) {
      resolvedType = 'error';
    } else if (/sukses|berhasil/i.test(titleStr)) {
      resolvedType = 'success';
    } else {
      resolvedType = 'info';
    }
  }

  useAppStore.getState().showToast(text, resolvedType);
};
