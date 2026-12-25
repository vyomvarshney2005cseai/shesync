import { AuthGate } from '@/components/common/AuthGate';
import React, { useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Theme, createStyles } from '@/constants/theme';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { Button, Card, GroupLabel, IconBadge, ListGroup, ListRow } from '@/components/ds';
import { flushCloudSync } from '@/lib/sync';
import { useSavedOffline } from '@/hooks/useSavedOffline';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { ROUTES } from '@/lib/routes';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { DesktopSidebarPage } from '@/components/desktop/DesktopSidebarPage';
import { TwoColumn } from '@/components/common/TwoColumn';
import { NEVER_ROWS } from '@/lib/privacySummary';

/** What is on this device, what is saved offline, what is backed up, and when it was last backed up. */
/** Signed-out visitors (for example from a link) go to the welcome screen. */
export default function PrivacyDashboardScreen() {
  return (
    <AuthGate>
      <PrivacyDashboardScreenContent />
    </AuthGate>
  );
}

function PrivacyDashboardScreenContent() {
  const { phoneRows, backedRows, totalSavedItems, storageLabel, onDevice, isGuest, backup } = useSavedOffline();
  const { online, swReady, cachedFiles } = useOnlineStatus();
  const [busy, setBusy] = useState(false);
  const bp = useBreakpoint();

  const backUpNow = async () => {
    setBusy(true);
    await flushCloudSync(15000).catch(() => false);
    setBusy(false);
  };

  const backupCard = (
    <Card tone={backup.ok ? 'mint' : 'default'} testID="privacy-backup-card">
      <View style={styles.backupRow}>
        <IconBadge name={backup.ok ? 'cloud' : 'cloudOff'} tone={backup.ok ? 'mint' : 'neutral'} size={48} />
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>LAST BACKUP</Text>
          <Text style={styles.backupTitle}>{backup.title}</Text>
          <Text style={styles.backupDetail}>{backup.detail}</Text>
        </View>
      </View>
      {backup.canBackUp ? (
        <Button variant="secondary" size="sm" title={busy ? 'Backing up' : 'Back up now'} loading={busy} onPress={() => void backUpNow()} style={styles.backupAction} />
      ) : isGuest || onDevice ? (
        <View style={styles.backupButtons}>
          <Button size="sm" title="Log in to back up online" onPress={() => router.push({ pathname: '/login', params: { backup: '1' } })} />
          <Button variant="secondary" size="sm" title="Create account" onPress={() => router.push({ pathname: '/signup', params: { backup: '1' } })} />
        </View>
      ) : null}
    </Card>
  );

  const offlineStatusSection = (
    <>
      <GroupLabel icon="phone" tone={online ? 'mint' : 'amber'}>
        Offline access
      </GroupLabel>
      <ListGroup>
        <ListRow
          title="Connection"
          value={online ? 'Online' : 'Offline'}
          subtitle={online ? 'Changes save offline first, then back up if signed in' : 'Working from data saved on this device'}
        />
        <ListRow
          title="Saved offline"
          value={totalSavedItems === 0 ? 'None yet' : `${totalSavedItems} item${totalSavedItems === 1 ? '' : 's'}${storageLabel ? ` · ${storageLabel}` : ''}`}
          subtitle={Platform.OS === 'web' ? 'Stored in this browser on your device' : 'Stored privately on this phone'}
        />
        {Platform.OS === 'web' ? (
          <ListRow
            title="Offline app cache"
            value={swReady ? (cachedFiles > 0 ? `Ready (${cachedFiles} files)` : 'Ready') : 'Pending'}
            subtitle="Lets this website open even without internet"
          />
        ) : null}
      </ListGroup>
    </>
  );

  const phoneSection = (
    <>
      <GroupLabel icon="phone" tone="rose">
        On this phone only
      </GroupLabel>
      <Text style={styles.caption}>Never backed up, even with an account. Signing out deletes it.</Text>
      <ListGroup>
        {phoneRows.map((r) => (
          <ListRow key={r.id} title={r.label} value={r.value} accessibilityLabel={`${r.label}: ${r.value}`} />
        ))}
      </ListGroup>
    </>
  );

  const backedSection = (
    <>
      <GroupLabel icon="cloud" tone="mint">
        {isGuest || onDevice ? 'Backed up with an account' : 'Backed up to your account'}
      </GroupLabel>
      <Text style={styles.caption}>
        {isGuest || onDevice
          ? 'Right now these stay on this phone too. With an online account they are backed up over an encrypted connection.'
          : 'Sent over an encrypted connection; only you can read them. Delete your account to remove them everywhere.'}
      </Text>
      <ListGroup>
        {backedRows.map((r) => (
          <ListRow key={r.id} title={r.label} value={r.value} accessibilityLabel={`${r.label}: ${r.value}`} />
        ))}
      </ListGroup>
    </>
  );

  const neverSection = (
    <>
      <GroupLabel icon="privacy" tone="lilac">
        Never collected
      </GroupLabel>
      <ListGroup>
        {NEVER_ROWS.map((r) => (
          <ListRow key={r.id} title={r.label} value={r.value} accessibilityLabel={`${r.label}: ${r.value}`} />
        ))}
      </ListGroup>
    </>
  );

  const actions = (
    <View style={styles.actions}>
      <Button variant="secondary" title="Export or delete my data" onPress={() => router.push(ROUTES.data)} fullWidth />
      <Button variant="link" title="Read our privacy promise" onPress={() => router.push(ROUTES.privacy)} style={styles.link} />
    </View>
  );

  // Desktop website: sidebar of sections + two-column grid.
  if (bp === 'desktop') {
    return (
      <DesktopSidebarPage
        eyebrow="Your data"
        art="shield"
        tone="sage"
        title="Privacy dashboard"
        subtitle="What Unnmegh keeps, where it lives, and when it was last backed up."
        sections={[
          { id: 'backup', label: 'Last backup', icon: backup.ok ? 'cloud' : 'cloudOff', node: <>{backupCard}{offlineStatusSection}{actions}</>, wide: true },
          { id: 'phone', label: 'On this phone only', icon: 'phone', node: phoneSection },
          { id: 'backed', label: 'Backed up', icon: 'cloud', node: backedSection },
          { id: 'never', label: 'Never collected', icon: 'privacy', node: neverSection },
        ]}
      />
    );
  }

  return (
    <Screen>
      <ScreenHeader title="Privacy dashboard" subtitle="What Unnmegh keeps, where it lives, and when it was last backed up." fallbackHref="/settings" />
      {backupCard}
      {offlineStatusSection}
      {bp === 'tablet' ? (
        // Tablets: the lists in two columns.
        <TwoColumn>
          <View>{phoneSection}</View>
          <View>{backedSection}</View>
          <View>{neverSection}</View>
        </TwoColumn>
      ) : (
        <>
          {phoneSection}
          {backedSection}
          {neverSection}
        </>
      )}
      {actions}
    </Screen>
  );
}

const styles = createStyles(() => ({
  backupRow: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.sm },
  eyebrow: { ...Theme.type.caption, fontWeight: '800', letterSpacing: 0.6, color: Theme.colors.textSecondary },
  backupTitle: { ...Theme.type.title, color: Theme.colors.textPrimary, marginTop: 2 },
  backupDetail: { ...Theme.type.bodySm, color: Theme.colors.textSecondary, marginTop: 2 },
  backupAction: { marginTop: Theme.space.md, alignSelf: 'flex-start' },
  backupButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: Theme.space.xs, marginTop: Theme.space.md },
  caption: { ...Theme.type.bodySm, color: Theme.colors.textSecondary, marginBottom: Theme.space.xs, paddingHorizontal: Theme.space.xxs },
  actions: { marginTop: Theme.space.lg, gap: Theme.space.xs, alignItems: 'center' },
  link: { alignSelf: 'center' },
}));
