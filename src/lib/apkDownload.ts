import { Platform } from 'react-native';

export const APK_FILE_NAME = 'Unnmegh.apk';
export const APK_SIZE_LABEL = '100 MB · Android';
export const DEFAULT_APK_URL =
  'https://github.com/vyomvarshney2005cseai/shesync/releases/latest/download/Unnmegh.apk';

/**
 * Download link for the Android APK on the website.
 * Defaults to the latest GitHub Release asset (`Unnmegh.apk`), keeping the
 * 100 MB binary out of Git and Vercel static uploads. Override with
 * `EXPO_PUBLIC_APK_URL` (HTTPS URL or `/downloads/Unnmegh.apk`).
 */
export function resolveApkUrl(raw: string | undefined = process.env.EXPO_PUBLIC_APK_URL): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return DEFAULT_APK_URL;
  return isSafeApkUrl(trimmed) ? trimmed : DEFAULT_APK_URL;
}

/** Allows same-origin absolute paths (`/downloads/...`) and `https://` links only. */
export function isSafeApkUrl(url: string): boolean {
  const clean = url.trim();
  if (clean.startsWith('/') && !clean.startsWith('//')) return true;
  return /^https:\/\//i.test(clean);
}

/** Triggers a direct APK download on the web (no-op on native apps). */
export function downloadApk(url: string = resolveApkUrl()): boolean {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return false;
  if (!isSafeApkUrl(url)) return false;

  const a = document.createElement('a');
  a.href = url;
  a.download = APK_FILE_NAME;
  if (/^https:\/\//i.test(url)) {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  return true;
}
