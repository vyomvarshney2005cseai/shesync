import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_APK_URL, isSafeApkUrl, resolveApkUrl } from '@/lib/apkDownload';
import { FEEDBACK_FORM_URL, isSafeExternalUrl } from '@/lib/openExternal';
import { countSavedOfflineItems, formatBytes, isUnnmeghStorageKey } from '@/lib/offlineWeb';
import type { InventoryInput } from '@/lib/privacySummary';

const tests: [string, () => void | Promise<void>][] = [];
const test = (name: string, f: () => void | Promise<void>) => tests.push([name, f]);
const root = path.join(__dirname, '..', '..');

test('apk download: defaults to GitHub Release URL and blocks unsafe schemes', () => {
  assert.equal(resolveApkUrl(undefined), DEFAULT_APK_URL);
  assert.equal(resolveApkUrl(''), DEFAULT_APK_URL);
  assert.match(DEFAULT_APK_URL, /^https:\/\/github\.com\/.*\/releases\/latest\/download\/Unnmegh\.apk$/);
  assert.equal(resolveApkUrl('https://github.com/org/repo/releases/download/v1/Unnmegh.apk'), 'https://github.com/org/repo/releases/download/v1/Unnmegh.apk');
  assert.equal(resolveApkUrl('/downloads/Unnmegh.apk'), '/downloads/Unnmegh.apk');
  assert.equal(resolveApkUrl('javascript:alert(1)'), DEFAULT_APK_URL);
  assert.equal(resolveApkUrl('//evil.example/app.apk'), DEFAULT_APK_URL);
  assert.equal(resolveApkUrl('http://insecure.example/app.apk'), DEFAULT_APK_URL);
  assert.equal(isSafeApkUrl('/downloads/Unnmegh.apk'), true);
  assert.equal(isSafeApkUrl('https://example.com/Unnmegh.apk'), true);
  assert.equal(isSafeApkUrl('data:application/octet-stream,abc'), false);
});

test('large APK is gitignored/EAS-ignored and Vercel passes static assets through', () => {
  const gitignore = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');
  assert.match(gitignore, /public\/downloads\/\*\.apk/, '100 MB APK is excluded from git');

  const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  const rewrite = vercel.rewrites[0].source;
  const re = new RegExp(`^${rewrite.replace(/^\//, '').replace(/\(\?!([^)]+)\)/, '(?!$1)')}$`);
  assert.equal(re.test('downloads/Unnmegh.apk'), false, 'APK path must not rewrite to /');
  assert.equal(re.test('sw.js'), false, 'sw.js must not rewrite to /');
  assert.equal(re.test('manifest.webmanifest'), false, 'manifest must not rewrite to /');
  assert.equal(re.test('settings'), true, 'app routes still rewrite to /');

  const apkHeader = vercel.headers.find((h: { source: string }) => h.source.includes('downloads'));
  assert.ok(apkHeader, 'APK download headers configured');
  assert.ok(apkHeader.headers.some((h: { key: string; value: string }) => h.key === 'Content-Type' && h.value === 'application/vnd.android.package-archive'));
  assert.ok(apkHeader.headers.some((h: { key: string; value: string }) => h.key === 'Content-Disposition' && h.value.includes('Unnmegh.apk')));

  const easignore = fs.readFileSync(path.join(root, '.easignore'), 'utf8');
  assert.match(easignore, /\/public\/downloads\//, 'EAS ignores the 100 MB web APK');
});

test('offline helpers: key filter, byte formatting and saved-item count', () => {
  assert.equal(isUnnmeghStorageKey('shesync.app'), true);
  assert.equal(isUnnmeghStorageKey('shesync.sync.abc'), true);
  assert.equal(isUnnmeghStorageKey('unnmegh.cache'), true);
  assert.equal(isUnnmeghStorageKey('other.key'), false);

  assert.equal(formatBytes(0), '0 KB');
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(2048), '2.0 KB');
  assert.equal(formatBytes(15 * 1024), '15 KB');
  assert.equal(formatBytes(2.5 * 1024 * 1024), '2.5 MB');

  const inv: InventoryInput = {
    periods: 2,
    logs: 5,
    journalText: 1,
    voiceRecordings: 0,
    sleepLogs: 3,
    careContacts: 1,
    chatMessages: 4,
    padChanges: 2,
    padTimerOn: false,
    trustedContact: true,
    appLockOn: false,
    answersSaved: true,
    studySessions: 1,
    exams: 1,
    workouts: 2,
    gamesPlayed: 3,
    pcosCheckins: 1,
    proudMoments: 1,
    reportsWaiting: 0,
  };
  assert.equal(countSavedOfflineItems(inv), 28);
});

test('service worker never caches downloads or cross-origin requests', () => {
  const sw = fs.readFileSync(path.join(root, 'public', 'sw.js'), 'utf8');
  assert.match(sw, /url\.origin !== self\.location\.origin/);
  assert.match(sw, /url\.pathname\.startsWith\('\/downloads\/'\)/);
  assert.ok(fs.existsSync(path.join(root, 'public', 'manifest.webmanifest')));
});

test('settings includes login and full online backup wording for cross-device use', () => {
  const settings = fs.readFileSync(path.join(root, 'src', 'app', 'settings.tsx'), 'utf8');
  assert.match(settings, /testID="settings-login"/);
  assert.match(settings, /testID="settings-backup-signup"/);
  assert.match(settings, /testID="settings-online-backup-card"/);
  assert.match(settings, /same email and password/);
  assert.match(settings, /testID="settings-download-apk"/);

  const login = fs.readFileSync(path.join(root, 'src', 'app', 'login.tsx'), 'utf8');
  assert.match(login, /wantsBackup/);
  assert.match(login, /section: 'data'/);

  const signup = fs.readFileSync(path.join(root, 'src', 'app', 'signup.tsx'), 'utf8');
  assert.match(signup, /keepLocal/);
  assert.match(signup, /pullCloudData/);
});

test('feedback form URL is safe, public (no ouid), and wired into Home, Settings and desktop footer', () => {
  assert.equal(isSafeExternalUrl(FEEDBACK_FORM_URL), true);
  assert.match(FEEDBACK_FORM_URL, /^https:\/\/docs\.google\.com\/forms\/d\/e\/.+\/viewform$/);
  assert.doesNotMatch(FEEDBACK_FORM_URL, /ouid=/);

  assert.match(fs.readFileSync(path.join(root, 'src', 'app', '(tabs)', 'index.tsx'), 'utf8'), /<FeedbackCard \/>/);
  assert.match(fs.readFileSync(path.join(root, 'src', 'app', 'settings.tsx'), 'utf8'), /testID="settings-feedback"/);
  assert.match(fs.readFileSync(path.join(root, 'src', 'components', 'desktop', 'DesktopFooter.tsx'), 'utf8'), /testID="footer-feedback"/);
});

(async () => {
  let passed = 0;
  for (const [name, f] of tests) {
    try {
      await f();
      passed++;
    } catch (e) {
      console.log(`FAIL ${name}\n  ${(e as Error).message}`);
      process.exitCode = 1;
    }
  }
  console.log(`${passed}/${tests.length} apk-offline-backup tests passed`);
})();
