import { Platform } from 'react-native';
import type { InventoryInput } from './privacySummary';

export const OFFLINE_CACHE_NAME = 'unnmegh-web-v1';

/** True for keys belonging to Unnmegh's on-device stores and bookkeeping. */
export function isUnnmeghStorageKey(key: string): boolean {
  return key.startsWith('shesync.') || key.startsWith('unnmegh.');
}

/** Human-readable storage size (e.g. "420 B", "3.4 KB", "1.2 MB"). */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
}

/** Total count of user-logged items saved offline on this device. */
export function countSavedOfflineItems(x: InventoryInput): number {
  return (
    x.periods +
    x.logs +
    x.sleepLogs +
    x.careContacts +
    x.chatMessages +
    x.padChanges +
    x.studySessions +
    x.exams +
    x.workouts +
    x.gamesPlayed +
    x.pcosCheckins +
    x.proudMoments +
    (x.trustedContact ? 1 : 0) +
    (x.answersSaved ? 1 : 0)
  );
}

/** Estimates UTF-16 byte size of Unnmegh data stored in browser localStorage. */
export function estimateWebStorageBytes(): number {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return 0;
  try {
    let chars = 0;
    const ls = window.localStorage;
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i);
      if (!k || !isUnnmeghStorageKey(k)) continue;
      chars += k.length + (ls.getItem(k)?.length ?? 0);
    }
    return chars * 2;
  } catch {
    return 0;
  }
}

/** Number of Unnmegh web app files currently cached for offline opening. */
export async function countCachedAppFiles(): Promise<number> {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !('caches' in window)) return 0;
  try {
    const cache = await window.caches.open(OFFLINE_CACHE_NAME);
    const keys = await cache.keys();
    return keys.length;
  } catch {
    return 0;
  }
}

/** Attaches the PWA manifest + theme-color meta tag on web (single-page output). */
function ensureWebManifestLinks(): void {
  if (typeof document === 'undefined' || !document.head) return;
  if (!document.querySelector('link[rel="manifest"]')) {
    const link = document.createElement('link');
    link.rel = 'manifest';
    link.href = '/manifest.webmanifest';
    document.head.appendChild(link);
  }
  if (!document.querySelector('meta[name="theme-color"]')) {
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    meta.content = '#E04A7A';
    document.head.appendChild(meta);
  }
}

let swRegistered = false;

/**
 * Registers Unnmegh's minimal offline service worker on the web so the site
 * and saved data remain available when there is no internet connection.
 */
export function installOfflineWebSupport(): void {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  ensureWebManifestLinks();
  if (swRegistered || !('serviceWorker' in navigator)) return;
  // Avoid caching stale Metro dev bundles during `expo start --web`.
  if (typeof __DEV__ !== 'undefined' && __DEV__) return;
  swRegistered = true;
  const register = () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
      swRegistered = false;
    });
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}
