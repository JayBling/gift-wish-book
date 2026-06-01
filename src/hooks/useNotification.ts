import { useEffect, useCallback } from 'react';
import { useAppStore } from '../store/useAppStore';

export function useNotification() {
  const notificationsEnabled = useAppStore((s) => s.settings.notificationsEnabled);
  const updateSettings = useAppStore((s) => s.updateSettings);

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) return false;
    const result = await Notification.requestPermission();
    return result === 'granted';
  }, []);

  const sendNotification = useCallback((title: string, body: string) => {
    if (!('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;
    new Notification(title, {
      body,
      icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🎁</text></svg>',
      badge: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🎁</text></svg>',
      tag: 'gift-wish-book',
    });
  }, []);

  useEffect(() => {
    if (!notificationsEnabled) return;
    if (!('Notification' in window)) return;
    if (Notification.permission === 'default') {
      requestPermission().then((granted) => {
        if (!granted) updateSettings({ notificationsEnabled: false });
      });
    }
  }, [notificationsEnabled, requestPermission, updateSettings]);

  return { requestPermission, sendNotification };
}
