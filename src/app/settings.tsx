import { AuthGate } from '@/components/common/AuthGate';
import React, { useRef, useState } from 'react';
import { Alert, Linking, Platform, ScrollView, Text, View, type LayoutChangeEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import * as Updates from 'expo-updates';
import Constants from 'expo-constants';
import { Theme, createStyles } from '@/constants/theme';
import { AdaptiveBackground } from '@/components/common/AdaptiveBackground';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { Button, Card, Chip, GroupLabel, ListGroup, ListRow, SwitchRow } from '@/components/ds';
import { useAppStore } from '@/store/useAppStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useLockStore } from '@/store/useLockStore';
import { usePadCareStore } from '@/store/usePadCareStore';
import { isSupabaseConfigured } from '@/lib/supabase';
import { APK_FILE_NAME, APK_SIZE_LABEL, downloadApk, resolveApkUrl } from '@/lib/apkDownload';
import { FEEDBACK_FORM_URL, openUrl } from '@/lib/openExternal';
import { deleteAccountAndData, flushCloudSync, signOutAndClear, useSyncStatus } from '@/lib/sync';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { DesktopSidebarPage } from '@/components/desktop/DesktopSidebarPage';
import { TwoColumn } from '@/components/common/TwoColumn';
import { ROUTES } from '@/lib/routes';
import { remindersSupported, syncPadReminders, ensureReminderPermission, openNotificationSettings } from '@/lib/padReminders';
import { REMINDER_HOURS, enableReminder, hourLabel } from '@/lib/reminders';
import { backupSummary } from '@/lib/privacySummary';
import { LanguagePicker } from '@/components/language/LanguagePicker';

export type SettingsSection = 'language' | 'account' | 'privacy' | 'reminders' | 'data' | 'about';

/** Native Alert on phones, window.confirm on web. */
function confirm(title: string, msg: string, action: string, onYes: () => void) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${msg}`)) onYes();
    return;
  }
  Alert.alert(title, msg, [
    { text: 'Cancel', style: 'cancel' },
    { text: action, style: 'destructive', onPress: onYes },
  ]);
}

function notify(title: string, msg: string) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.alert(`${title}\n\n${msg}`);
  } else Alert.alert(title, msg);
}

/**
 * Settings, in five sections: Account, Privacy, Reminders, Data, About.
 * /settings?section=privacy opens it scrolled to that section.
 */
/** Signed-out visitors (for example from a link) go to the welcome screen. */
export default function SettingsScreen() {
  return (
    <AuthGate>
      <SettingsScreenContent />
    </AuthGate>
  );
}

function SettingsScreenContent() {
  const { section } = useLocalSearchParams<{ section?: SettingsSection }>();
  const scroller = useRef<React.ElementRef<typeof ScrollView>>(null);
  const [jumped, setJumped] = useState(false);
  const jump = (id: SettingsSection, e: LayoutChangeEvent) => {
    if (id === section && !jumped) {
      setJumped(true);
      scroller.current?.scrollTo({ y: Math.max(0, e.nativeEvent.layout.y - 8), animated: false });
    }
  };

  const bp = useBreakpoint();

  // Desktop website: sidebar of sections + two-column grid.
  if (bp === 'desktop') {
    return (
      <DesktopSidebarPage
        eyebrow="Your preferences"
        art="tea"
        tone="peach"
        title="Settings"
        subtitle="Language, account, privacy, reminders, your data and about Unnmegh."
        initial={section}
        sections={[
          { id: 'language', label: 'Language', icon: 'language', node: <LanguageSection /> },
          { id: 'account', label: 'Account', icon: 'account', node: <AccountSection /> },
          { id: 'privacy', label: 'Privacy', icon: 'privacy', node: <PrivacySection /> },
          { id: 'reminders', label: 'Reminders', icon: 'bell', node: <RemindersSection /> },
          { id: 'data', label: 'Data', icon: 'data', node: <DataSection /> },
          { id: 'about', label: 'About', icon: 'about', node: <AboutSection /> },
        ]}
      />
    );
  }

  return (
    <AdaptiveBackground>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView ref={scroller} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={[styles.column, { maxWidth: bp === 'tablet' ? 940 : 520 }]}>
            <ScreenHeader title="Settings" subtitle="Language, account, privacy, reminders, your data and about Unnmegh." fallbackHref="/profile" />
            {/* Tablets: the same sections in two columns. */}
            <TwoColumn columns={bp === 'tablet' ? 2 : 1}>
              <View onLayout={(e) => jump('language', e)}>
                <LanguageSection />
              </View>
              <View onLayout={(e) => jump('account', e)}>
                <AccountSection />
              </View>
              <View onLayout={(e) => jump('privacy', e)}>
                <PrivacySection />
              </View>
              <View onLayout={(e) => jump('reminders', e)}>
                <RemindersSection />
              </View>
              <View onLayout={(e) => jump('data', e)}>
                <DataSection />
              </View>
              <View onLayout={(e) => jump('about', e)}>
                <AboutSection />
              </View>
            </TwoColumn>
          </View>
        </ScrollView>
      </SafeAreaView>
    </AdaptiveBackground>
  );
}

function LanguageSection() {
  return (
    <>
      <GroupLabel icon="language" tone="peach">
        Language · भाषा
      </GroupLabel>
      <View style={styles.languageBox}>
        <LanguagePicker />
        <Text style={styles.languageNote}>Changes every screen of the app and website. YourGoGirl answers in the same language.</Text>
      </View>
    </>
  );
}

function AccountSection() {
  const userName = useAppStore((s) => s.userName);
  const userEmail = useAppStore((s) => s.userEmail);
  const isGuest = useAppStore((s) => s.isGuest);
  const isOfflineAccount = useAppStore((s) => s.isOfflineAccount);
  const sync = useSyncStatus();
  const [busy, setBusy] = useState<'signout' | 'delete' | null>(null);
  const backedUp = sync.state === 'idle' && !!sync.lastSyncedAt;
  const onDeviceOnly = isOfflineAccount || !isSupabaseConfigured;
  const needsLoginForBackup = isGuest || (isOfflineAccount && isSupabaseConfigured);

  const status = isGuest
    ? 'No account · everything stays on this device'
    : !isSupabaseConfigured
    ? 'Account on this device only · online backup unavailable in this build'
    : isOfflineAccount
    ? 'Account on this device only · not backed up online'
    : `${userEmail ?? 'Signed in'} · log in on any device with this email & password`;

  const goLoginForBackup = () =>
    router.push({ pathname: '/login', params: { ...(userEmail ? { email: userEmail } : {}), backup: '1' } });
  const goSignupForBackup = () =>
    router.push({ pathname: '/signup', params: { ...(userEmail ? { email: userEmail } : {}), backup: '1' } });

  const signOut = () =>
    confirm(
      isGuest ? 'Leave and delete everything?' : 'Sign out of Unnmegh?',
      isGuest
        ? 'You are using Unnmegh without an account, so this deletes everything you logged on this phone. Create an account first to keep it.'
        : backedUp || sync.state === 'syncing'
        ? 'Your data is backed up and comes back when you sign in again. It is removed from this device.'
        : 'For your privacy, signing out removes your logs, cycles and dashboard data from this device.',
      isGuest ? 'Delete' : 'Sign out',
      () => {
        setBusy('signout');
        signOutAndClear()
          .catch((err) => console.warn('Sign out error', err))
          .finally(() => setBusy(null));
      }
    );

  const deleteAccount = () =>
    confirm(
      'Delete your account?',
      'This permanently deletes your account and all your Unnmegh data' +
        (onDeviceOnly ? ' on this device.' : ', on this device and in the cloud.') +
        ' This cannot be undone.',
      'Delete',
      () => {
        setBusy('delete');
        deleteAccountAndData()
          .catch(() => notify('Could not delete', 'Check your internet connection and try again. Nothing was deleted.'))
          .finally(() => setBusy(null));
      }
    );

  return (
    <>
      <GroupLabel icon="account" tone="rose">
        Account
      </GroupLabel>
      <ListGroup>
        <ListRow icon="profile" tone="rose" title={userName || (isGuest ? 'Trying Unnmegh' : 'You')} subtitle={status} />
        {needsLoginForBackup ? (
          <>
            <ListRow
              icon="account"
              tone="sky"
              title={isGuest ? 'Log in' : 'Log in to back up online'}
              subtitle="Use your email & password to back up full data and sync across devices"
              onPress={goLoginForBackup}
              testID="settings-login"
            />
            <ListRow
              icon="cloud"
              tone="mint"
              title={isGuest ? 'Create account & back up online' : 'Create online account & back up'}
              subtitle="Save full data online so you can log in on another device with the same credentials"
              onPress={goSignupForBackup}
              testID="settings-backup-signup"
            />
          </>
        ) : sync.state === 'signin' && isSupabaseConfigured ? (
          <ListRow
            icon="account"
            tone="amber"
            title="Log in again"
            subtitle="Reconnect your account to keep backing up full data online"
            onPress={goLoginForBackup}
            testID="settings-login"
          />
        ) : null}
        <ListRow
          icon="logout"
          tone="neutral"
          title={busy === 'signout' ? 'Signing out…' : isGuest ? 'Leave and delete data' : 'Sign out'}
          onPress={busy ? undefined : signOut}
          testID="settings-sign-out"
        />
        {!isGuest ? (
          <ListRow icon="trash" danger title={busy === 'delete' ? 'Deleting…' : 'Delete account'} subtitle="Removes your account and all your data" onPress={busy ? undefined : deleteAccount} />
        ) : null}
      </ListGroup>
    </>
  );
}

function PrivacySection() {
  const lockOn = useLockStore((s) => s.enabled);
  const crashReports = useSettingsStore((s) => s.crashReports);
  const setCrashReports = useSettingsStore((s) => s.setCrashReports);
  return (
    <>
      <GroupLabel icon="privacy" tone="mint">
        Privacy
      </GroupLabel>
      <ListGroup>
        <ListRow
          icon="eye"
          tone="mint"
          title="Privacy dashboard"
          subtitle="What is on this phone, what is backed up, last backup"
          onPress={() => router.push('/privacy-dashboard' as Href)}
          testID="settings-privacy-dashboard"
        />
        <ListRow icon="lock" tone="lilac" title="App lock" value={lockOn ? 'On' : 'Off'} subtitle="PIN or fingerprint / Face ID" onPress={() => router.push(ROUTES.appLock)} />
        <SwitchRow
          icon="update"
          tone="sky"
          title="Send anonymous crash reports"
          subtitle="Only the error and app version, to Unnmegh’s own server. No ad or tracking SDKs."
          value={crashReports}
          onValueChange={setCrashReports}
          testID="settings-crash-reports"
        />
        <ListRow icon="healthCheck" tone="rose" title="Our privacy promise" subtitle="Three lines, in plain words" onPress={() => router.push(ROUTES.privacy)} />
      </ListGroup>
    </>
  );
}

function RemindersSection() {
  const padOn = usePadCareStore((s) => s.remindersOn);
  const setPadOn = usePadCareStore((s) => s.setRemindersOn);
  const checkIn = useSettingsStore((s) => s.checkInReminder);
  const checkInHour = useSettingsStore((s) => s.checkInReminderHour);
  const setCheckIn = useSettingsStore((s) => s.setCheckInReminder);
  const period = useSettingsStore((s) => s.periodReminder);
  const setPeriod = useSettingsStore((s) => s.setPeriodReminder);
  const calm = useAppStore((s) => s.fineTuningSettings.pmddEarlyShield);
  const updateFineTuning = useAppStore((s) => s.updateFineTuningSettings);
  const hasCycleData = useAppStore((s) => !!s.cycle.hasCycleData);
  const [blocked, setBlocked] = useState(false);

  const toggle = async (kind: 'checkIn' | 'period' | 'pad', on: boolean) => {
    if (!on) {
      if (kind === 'checkIn') setCheckIn(false);
      else if (kind === 'period') setPeriod(false);
      else {
        setPadOn(false);
        void syncPadReminders();
      }
      return;
    }
    if (kind === 'pad') {
      const perm = await ensureReminderPermission();
      if (perm !== 'granted') return setBlocked(perm === 'denied');
      setPadOn(true);
      void syncPadReminders();
      return;
    }
    const ok = await enableReminder(kind);
    if (!ok) setBlocked(true);
  };

  return (
    <>
      <GroupLabel icon="bell" tone="amber">
        Reminders
      </GroupLabel>
      <ListGroup>
        <SwitchRow
          icon="checkIn"
          tone="rose"
          title="Daily check-in"
          subtitle={checkIn ? `Every day at ${hourLabel(checkInHour)}` : 'A gentle nudge for the 10-second check-in'}
          value={checkIn}
          onValueChange={(on) => void toggle('checkIn', on)}
          disabled={!remindersSupported}
          testID="settings-checkin-reminder"
        />
        {checkIn ? (
          <View style={styles.hours} accessibilityLabel="Reminder time">
            {REMINDER_HOURS.map((h) => (
              <Chip key={h} label={hourLabel(h)} small selected={checkInHour === h} onPress={() => setCheckIn(true, h)} accessibilityRole="radio" />
            ))}
          </View>
        ) : null}
        <SwitchRow
          icon="calendar"
          tone="lilac"
          title="Heads-up before your period"
          subtitle={hasCycleData ? 'Two days before, at 9 am. The notification doesn’t say “period”.' : 'Add your period dates first'}
          value={period}
          onValueChange={(on) => void toggle('period', on)}
          disabled={!remindersSupported}
          testID="settings-period-reminder"
        />
        <SwitchRow
          icon="padCare"
          tone="rose"
          title="Pad change reminders"
          subtitle="When the Pad Care timer is running"
          value={padOn}
          onValueChange={(on) => void toggle('pad', on)}
          disabled={!remindersSupported}
        />
        <SwitchRow
          icon="lotus"
          tone="mint"
          title="Pre-period calm suggestions"
          subtitle="Extra calming ideas in the app the week before your period"
          value={calm}
          onValueChange={(on) => updateFineTuning({ pmddEarlyShield: on })}
        />
      </ListGroup>
      {!remindersSupported ? (
        <Text style={styles.note}>Reminders work in the Unnmegh phone app. On the web, the timers still run while the page is open.</Text>
      ) : blocked ? (
        <View style={styles.blocked}>
          <Text style={styles.note}>Notifications are turned off for Unnmegh on this phone.</Text>
          <Button variant="link" title="Open phone settings" onPress={openNotificationSettings} />
        </View>
      ) : null}
    </>
  );
}

function DataSection() {
  const isGuest = useAppStore((s) => s.isGuest);
  const isOfflineAccount = useAppStore((s) => s.isOfflineAccount);
  const userEmail = useAppStore((s) => s.userEmail);
  const sync = useSyncStatus();
  const onDeviceOnly = isOfflineAccount || !isSupabaseConfigured;
  const b = backupSummary({ guest: isGuest, onDevice: onDeviceOnly, state: sync.state, lastSyncedAt: sync.lastSyncedAt });
  const [busy, setBusy] = useState(false);

  const goLoginForBackup = () =>
    router.push({ pathname: '/login', params: { ...(userEmail ? { email: userEmail } : {}), backup: '1' } });
  const goSignupForBackup = () =>
    router.push({ pathname: '/signup', params: { ...(userEmail ? { email: userEmail } : {}), backup: '1' } });

  const backUpNow = async () => {
    setBusy(true);
    const ok = await flushCloudSync(15000).catch(() => false);
    setBusy(false);
    if (ok) notify('Full data backed up', 'Log in on another device with the same email and password to restore your data.');
    else notify('Not backed up yet', 'Check your internet connection. Unnmegh keeps trying in the background.');
  };

  return (
    <>
      <GroupLabel icon="data" tone="sky">
        Data
      </GroupLabel>
      <Card tone={b.ok ? 'mint' : 'lilac'} style={styles.backupIntro} testID="settings-online-backup-card">
        <Text style={styles.backupIntroTitle}>Full online backup & cross-device login</Text>
        <Text style={styles.backupIntroBody}>
          {isSupabaseConfigured
            ? 'Back up your periods, daily logs, journal text, sleep, care contacts, answers, Study, Fitness, Games, PCOS and Confidence data online. Log in on another phone or computer with the same email and password to restore everything.'
            : 'Online backup is not configured in this build. Use Export or import below to save a full backup file and restore it on another device.'}
        </Text>
        <Text style={styles.backupPrivacyNote}>
          For privacy, voice recordings, YourGoGirl chats, Pad Care, SOS contact and app-lock PIN stay on this device only.
        </Text>
      </Card>
      <ListGroup>
        <ListRow icon={b.ok ? 'cloud' : 'cloudOff'} tone={b.ok ? 'mint' : 'neutral'} title={b.title} subtitle={b.detail} testID="settings-backup-status" />
        {b.canBackUp ? (
          <View style={styles.rowAction}>
            <Button variant="secondary" size="sm" title={busy ? 'Backing up…' : 'Back up full data now'} loading={busy} onPress={() => void backUpNow()} testID="settings-backup-now" />
          </View>
        ) : isSupabaseConfigured && (isGuest || isOfflineAccount || b.needsSignIn) ? (
          <View style={styles.rowActions}>
            <Button size="sm" title={b.needsSignIn && !isGuest ? 'Log in again' : 'Log in to back up'} onPress={goLoginForBackup} testID="settings-data-login" />
            {isGuest || isOfflineAccount ? (
              <Button variant="secondary" size="sm" title="Create account & back up" onPress={goSignupForBackup} testID="settings-data-signup" />
            ) : null}
          </View>
        ) : !isSupabaseConfigured ? (
          <View style={styles.rowAction}>
            <Button variant="secondary" size="sm" title="Save full backup file" onPress={() => router.push(ROUTES.data)} />
          </View>
        ) : null}
        <ListRow icon="exportData" tone="sky" title="Export or import" subtitle="Backup file, CSV, or bring data from Flo / Clue" onPress={() => router.push(ROUTES.data)} />
        <ListRow icon="eye" tone="mint" title="See everything Unnmegh keeps" subtitle="Privacy dashboard" onPress={() => router.push('/privacy-dashboard' as Href)} />
      </ListGroup>
    </>
  );
}

function AboutSection() {
  const version = String(Constants.expoConfig?.version ?? '1.0.0');
  const [checking, setChecking] = useState(false);
  const updateId = Updates.isEnabled ? Updates.updateId : null;
  const channel = Updates.isEnabled ? Updates.channel : null;

  const checkForUpdate = async () => {
    if (!Updates.isEnabled) {
      notify('Updates', 'This build updates from the app store (or the dev server).');
      return;
    }
    setChecking(true);
    try {
      const r = await Updates.checkForUpdateAsync();
      if (r.isAvailable) {
        await Updates.fetchUpdateAsync();
        notify('Update ready', 'A small fix has downloaded. Tap “Restart” on the banner to use it.');
      } else notify('You’re up to date', 'No new fixes right now.');
    } catch {
      notify('Could not check', 'Check your internet connection and try again.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <>
      <GroupLabel icon="about" tone="lilac">
        About
      </GroupLabel>
      <ListGroup>
        <ListRow
          icon="about"
          tone="lilac"
          title={`Unnmegh ${version}`}
          subtitle={updateId ? `Update ${updateId.slice(0, 8)}${channel ? ` · ${channel}` : ''}` : 'Your period & wellbeing companion'}
        />
        {Platform.OS === 'web' ? (
          <ListRow
            icon="phone"
            tone="mint"
            title="Download Android APK"
            subtitle={`${APK_FILE_NAME} · ${APK_SIZE_LABEL} · works offline`}
            onPress={() => downloadApk(resolveApkUrl())}
            testID="settings-download-apk"
          />
        ) : null}
        <ListRow icon="update" tone="sky" title={checking ? 'Checking…' : 'Check for updates'} subtitle="Small fixes arrive without an app-store update" onPress={checking ? undefined : () => void checkForUpdate()} />
        <ListRow
          icon="healthCheck"
          tone="mint"
          title="Not a medical device"
          subtitle="Unnmegh helps you notice patterns and prepare for a doctor. In an emergency, call 112."
        />
        <ListRow icon="sparkle" tone="peach" title="Made for Unnmegh" subtitle="Icons, sounds and the YourGoGirl knowledge base are our own work." />
        <ListRow
          icon="chat"
          tone="rose"
          title="Send feedback"
          subtitle="Share ideas or report a bug (2-min anonymous form)"
          onPress={() => void openUrl(FEEDBACK_FORM_URL)}
          testID="settings-feedback"
        />
        <ListRow icon="mail" tone="rose" title="Tele-MANAS (free, 24×7)" subtitle="Mental health support · 14416" onPress={() => void Linking.openURL('tel:14416')} />
      </ListGroup>
      <View style={{ height: Theme.space.xxxl }} />
    </>
  );
}

const styles = createStyles(() => ({
  languageBox: { gap: 8, marginBottom: 16 },
  languageNote: { fontSize: 14, lineHeight: 20, color: Theme.colors.textSecondary },
  safe: { flex: 1, backgroundColor: 'transparent' },
  content: { paddingBottom: Theme.space.xxxl },
  column: { width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: Theme.space.md },
  hours: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Theme.space.xs,
    paddingHorizontal: Theme.space.md,
    paddingBottom: Theme.space.sm,
    paddingLeft: 68,
    backgroundColor: Theme.colors.card,
  },
  rowAction: { paddingHorizontal: Theme.space.md, paddingBottom: Theme.space.sm, paddingLeft: 68, backgroundColor: Theme.colors.card, alignItems: 'flex-start' },
  rowActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Theme.space.xs,
    paddingHorizontal: Theme.space.md,
    paddingBottom: Theme.space.sm,
    paddingLeft: 68,
    backgroundColor: Theme.colors.card,
  },
  backupIntro: { marginBottom: Theme.space.xs, gap: 6 },
  backupIntroTitle: { ...Theme.type.label, fontSize: 15, lineHeight: 20, color: Theme.colors.textPrimary },
  backupIntroBody: { ...Theme.type.bodySm, color: Theme.colors.textSecondary },
  backupPrivacyNote: { ...Theme.type.caption, color: Theme.colors.textSecondary },
  note: { ...Theme.type.bodySm, color: Theme.colors.textSecondary, marginTop: Theme.space.xs, paddingHorizontal: Theme.space.xxs },
  blocked: { marginTop: Theme.space.xxs },
}));
