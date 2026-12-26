import "../global.css";
import React, { useEffect } from 'react';
import { Stack, usePathname, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, Platform, Appearance } from 'react-native';
import { Theme, createStyles, setThemeMode } from '@/constants/theme';
import { useStoresHydrated } from '@/store/hydration';
import { startCloudSync } from '@/lib/sync';
import { appearanceOverride, useNightActive, useSettingsStore } from '@/store/useSettingsStore';
import { AppLockGate } from '@/components/lock/AppLockGate';
import { usePadReminderTaps } from '@/lib/padReminders';
import { FriendlyError } from '@/components/errors/FriendlyError';
import { ScreenSkeleton } from '@/components/ds';
import { UpdateBanner } from '@/components/common/UpdateBanner';
import { OfflineBanner } from '@/components/common/OfflineBanner';
import { installOfflineWebSupport } from '@/lib/offlineWeb';
import { installCrashReporting, setCrashRoute } from '@/lib/crashReporter';
import { LucideProvider } from 'lucide-react-native';
import { useReduceMotion } from '@/lib/motion';
import { syncReminders } from '@/lib/reminders';
import { useAppStore } from '@/store/useAppStore';
import { clearExportCache } from '@/lib/files';
import { CENTRED_ROUTES, useBreakpoint } from '@/hooks/useBreakpoint';
import { DesktopAuthPanel } from '@/components/desktop/DesktopAuthPanel';
import { DesktopTopNav } from '@/components/desktop/DesktopTopNav';
import { setRuntimeLanguage } from '@/i18n/lang';
import { translateAlerts } from '@/i18n/alerts';
import { FloatingLanguage } from '@/components/language/FloatingLanguage';

// Pop-up text follows the app language too.
translateAlerts();

// Keep the splash visible until saved data has loaded from the device.
// The navigator always renders (expo-router requires it on first render);
// each screen waits for hydration before deciding where to send the user.
SplashScreen.preventAutoHideAsync().catch(() => {});

/** Any screen that throws shows this instead of a blank page. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return <FriendlyError error={error} retry={retry} />;
}

// Slides are skipped when the phone asks for reduced motion.
const sheetMotion = { headerShown: false, animation: 'slide_from_bottom' } as const;
const pushMotion = { headerShown: false, animation: 'slide_from_right' } as const;
const still = { headerShown: false, animation: 'none' } as const;

export default function RootLayout() {
  const hydrated = useStoresHydrated();
  const night = useNightActive();
  // Tapping a pad-change reminder opens Pad Care.
  usePadReminderTaps();
  const pathname = usePathname();
  // Web: phone column under 768px, wider column on tablets, full-width website on desktops.
  const bp = useBreakpoint();
  // Whole-app language (Settings → Language): set before anything below renders.
  const appLanguage = useSettingsStore((s) => s.appLanguage);
  setRuntimeLanguage(appLanguage);
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') document.documentElement.lang = appLanguage === 'hi' ? 'hi' : 'en';
  }, [appLanguage]);
  const centred = CENTRED_ROUTES.includes(pathname);
  useEffect(() => installCrashReporting(), []);
  useEffect(() => setCrashRoute(pathname), [pathname]);
  // Set before any screen renders; the `key` below remounts the screens so
  // every style is rebuilt in the new palette.
  const themeMode = night ? 'dark' : 'light';
  setThemeMode(themeMode);
  const reduceMotion = useReduceMotion();
  const isWeb = Platform.OS === 'web';
  const noAnim = reduceMotion || isWeb;
  const sheet = noAnim ? still : sheetMotion;
  // Desktop website: the log sheets open as centred dialogs over the page.
  const dialog = {
    headerShown: false,
    presentation: 'transparentModal',
    animation: noAnim ? 'none' : 'fade',
    contentStyle: { backgroundColor: 'transparent' },
  } as const;
  const push = noAnim ? still : pushMotion;
  const fade = noAnim ? 'none' : 'fade';

  // Phones: alerts, the keyboard and date pickers follow the app's choice,
  // not the phone's dark mode (only "Match phone" follows the phone).
  const nightMode = useSettingsStore((s) => s.nightMode);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    try {
      Appearance.setColorScheme?.(appearanceOverride(nightMode, night));
    } catch {
      // Older native code without overrides: the app's own colours still apply.
    }
  }, [nightMode, night]);

  // Web: the keyboard focus ring follows the theme (see global.css).
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--focus-ring', Theme.colors.focusRing);
      document.documentElement.style.colorScheme = themeMode;
    }
  }, [themeMode]);

  useEffect(() => {
    if (hydrated) SplashScreen.hideAsync().catch(() => {});
  }, [hydrated]);

  // Exports from last time have been shared by now: remove them from the cache.
  useEffect(() => {
    void clearExportCache();
  }, []);

  // Automatic cloud backup for online accounts (no-op in on-device mode).
  useEffect(() => startCloudSync(), []);

  // Web offline app shell + PWA manifest (no-op on native apps).
  useEffect(() => installOfflineWebSupport(), []);

  // Settings → Reminders follow the latest prediction and choices.
  const daysUntil = useAppStore((s) => s.cyclePrediction?.daysUntilNextPeriod);
  const signedIn = useAppStore((s) => s.isAuthenticated || s.isGuest);
  const reminderPrefs = useSettingsStore((s) => `${s.checkInReminder}-${s.checkInReminderHour}-${s.periodReminder}`);
  useEffect(() => {
    if (hydrated) void syncReminders();
  }, [hydrated, daysUntil, signedIn, reminderPrefs]);

  return (
    <SafeAreaProvider>
      {/* Every utility icon draws with the same 1.75px stroke as Unnmegh's own icons. */}
      <LucideProvider absoluteStrokeWidth>
      <View key={`${themeMode}-${appLanguage}`} style={[styles.page, bp === 'desktop' && styles.desktopPage, bp === 'desktop' && centred && styles.splitPage]}>
        {/* Desktop sign-in and setup: an illustrated, reassuring left half. */}
        {bp === 'desktop' && centred ? <DesktopAuthPanel /> : null}
        <View
          style={[
            styles.container,
            bp === 'tablet' && styles.tablet,
            bp === 'desktop' && (centred ? styles.desktopCentred : styles.desktop),
          ]}
        >
          <StatusBar style={night ? 'light' : 'dark'} />
          {/* Web only: slim banner when the browser is offline. */}
          <OfflineBanner />
          {/* Desktop only: top navigation instead of the bottom tab bar. */}
          <DesktopTopNav />
          {/* Welcome and sign-in: choose English or हिन्दी before anything else. */}
          {centred && pathname !== '/assessment' && pathname !== '/sync-result' ? <FloatingLanguage below={pathname === '/welcome' || pathname === '/'} /> : null}
          <React.Suspense fallback={<ScreenSkeleton label="Loading" />}>
          <Stack
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: Theme.colors.background },
                animation: noAnim ? 'none' : 'slide_from_right',
              }}
          >
              <Stack.Screen name="welcome" options={{ headerShown: false, animation: fade }} />
              <Stack.Screen name="login" options={push} />
              <Stack.Screen name="signup" options={push} />
              <Stack.Screen name="forgot-password" options={push} />
              <Stack.Screen name="assessment" options={push} />
              <Stack.Screen name="(tabs)" options={{ headerShown: false, animation: fade }} />
              <Stack.Screen name="log-cycle" options={sheet} />
              <Stack.Screen name="log-mood" options={bp === 'desktop' ? dialog : sheet} />
              <Stack.Screen name="log-pain" options={bp === 'desktop' ? dialog : sheet} />
              <Stack.Screen name="log-flow" options={bp === 'desktop' ? dialog : sheet} />
              <Stack.Screen name="voice-journal" options={sheet} />
              <Stack.Screen name="fitness" options={push} />
              <Stack.Screen name="study" options={push} />
              <Stack.Screen name="games" options={push} />
              <Stack.Screen name="your-go-girl" options={sheet} />
              <Stack.Screen name="health-check" options={push} />
              <Stack.Screen name="sync-result" options={sheet} />
              <Stack.Screen name="care" options={push} />
              <Stack.Screen name="pcos" options={push} />
              <Stack.Screen name="confidence" options={push} />
              <Stack.Screen name="data" options={push} />
              <Stack.Screen
                name="check-in"
                options={{ headerShown: false, presentation: 'transparentModal', animation: noAnim ? 'none' : 'slide_from_bottom', contentStyle: { backgroundColor: 'transparent' } }}
              />
              <Stack.Screen name="app-lock" options={push} />
              <Stack.Screen name="pad-care" options={push} />
              <Stack.Screen name="exams" options={push} />
              <Stack.Screen name="leave-note" options={push} />
              <Stack.Screen name="privacy" options={sheet} />
              <Stack.Screen name="sos" options={{ headerShown: false, presentation: 'fullScreenModal', animation: fade }} />
              <Stack.Screen name="settings" options={push} />
              <Stack.Screen name="privacy-dashboard" options={push} />
              <Stack.Screen name="notifications" options={push} />
              <Stack.Screen name="myths" options={push} />
              <Stack.Screen name="food" options={push} />
              <Stack.Screen name="affordable-care" options={push} />
            </Stack>
          </React.Suspense>
        </View>
        <UpdateBanner />
        {hydrated && <AppLockGate />}
      </View>
      </LucideProvider>
    </SafeAreaProvider>
  );
}

const styles = createStyles(() => ({
  // Each screen paints its own background; this only shows beside the
  // centred column on wide web windows.
  page: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    width: '100%',
    ...(Platform.OS === 'web'
      ? ({
          maxWidth: 500,
          marginHorizontal: 'auto',
          alignSelf: 'center',
          borderLeftWidth: 1,
          borderRightWidth: 1,
          borderColor: Theme.colors.cardBorder,
          minHeight: '100vh',
          overflow: 'hidden',
        } as any)
      : {}),
  },
  // Tablets (768–959px): a wider column for the two-column layouts.
  tablet: { maxWidth: 980 },
  // Desktops (≥ 960px): the full-width website; sign-in and setup stay a centred column.
  desktop: { maxWidth: '100%', borderLeftWidth: 0, borderRightWidth: 0 },
  desktopCentred: { maxWidth: 560, width: 560, flexGrow: 0, flexShrink: 0, flexBasis: 560, marginLeft: 0, marginRight: 0, alignSelf: 'stretch' },
  splitPage: { flexDirection: 'row' },
  desktopPage: { backgroundColor: Theme.colors.cream },
}));
