import { useEffect, useState, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { countCachedAppFiles } from '@/lib/offlineWeb';

function getOnlineSnapshot(): boolean {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined') return true;
  return navigator.onLine !== false;
}

function getServerSnapshot(): boolean {
  return true;
}

function subscribeOnline(onChange: () => void): () => void {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return () => {};
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}

/**
 * Live browser online/offline state plus whether the offline app shell
 * service worker is active and how many static files are cached.
 */
export function useOnlineStatus() {
  const online = useSyncExternalStore(subscribeOnline, getOnlineSnapshot, getServerSnapshot);
  const [swReady, setSwReady] = useState(false);
  const [cachedFiles, setCachedFiles] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof navigator === 'undefined') return;
    let alive = true;
    const refresh = async () => {
      let active = false;
      if ('serviceWorker' in navigator) {
        try {
          const reg = await navigator.serviceWorker.getRegistration('/');
          active = !!(reg?.active || navigator.serviceWorker.controller);
        } catch {
          active = false;
        }
      }
      const files = await countCachedAppFiles();
      if (alive) {
        setSwReady(active);
        setCachedFiles(files);
      }
    };
    void refresh();
    const timer = setTimeout(() => void refresh(), 2500);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [online]);

  return { online, swReady, cachedFiles };
}
