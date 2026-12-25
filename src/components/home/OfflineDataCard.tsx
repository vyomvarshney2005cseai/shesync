import React, { useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { ChevronDown, ChevronUp, HardDrive, Wifi, WifiOff } from 'lucide-react-native';
import { Theme, createStyles } from '@/constants/theme';
import { Button, Card } from '@/components/ds';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useSavedOffline } from '@/hooks/useSavedOffline';
import { ROUTES } from '@/lib/routes';

/**
 * Shown on the mobile/tablet website Home screen so visitors can immediately
 * see their offline status and inspect everything saved offline on this device.
 */
export function OfflineDataCard() {
  const [expanded, setExpanded] = useState(false);
  const { online, swReady, cachedFiles } = useOnlineStatus();
  const { phoneRows, backedRows, totalSavedItems, storageLabel, isGuest, onDevice, backup } = useSavedOffline();

  if (Platform.OS !== 'web') return null;

  const summaryParts = [
    totalSavedItems === 0 ? 'No logs saved yet' : `${totalSavedItems} item${totalSavedItems === 1 ? '' : 's'} saved on this device`,
    storageLabel ? storageLabel : null,
  ].filter(Boolean);

  const cacheText = swReady
    ? cachedFiles > 0
      ? `Offline mode ready · ${cachedFiles} app file${cachedFiles === 1 ? '' : 's'} cached`
      : 'Offline mode ready'
    : online
    ? 'Works offline in this browser after first visit'
    : 'Running offline from this device';

  return (
    <Card tone={online ? 'mint' : 'amber'} style={styles.card} testID="offline-data-card">
      <View style={styles.topRow}>
        <View style={[styles.iconWrap, !online && styles.iconWrapOffline]}>
          {online ? (
            <HardDrive size={20} color={Theme.colors.strainOptimal} />
          ) : (
            <WifiOff size={20} color={Theme.colors.primaryDark} />
          )}
        </View>
        <View style={styles.headerText}>
          <View style={styles.badgeRow}>
            <Text style={styles.title}>{online ? 'Saved offline on this device' : 'Offline mode active'}</Text>
            <View style={[styles.pill, online ? styles.pillOnline : styles.pillOffline]}>
              {online ? (
                <Wifi size={12} color={Theme.colors.strainOptimal} />
              ) : (
                <WifiOff size={12} color={Theme.colors.primaryDark} />
              )}
              <Text style={[styles.pillText, online ? styles.pillTextOnline : styles.pillTextOffline]}>
                {online ? 'Online' : 'Offline'}
              </Text>
            </View>
          </View>
          <Text style={styles.sub}>{summaryParts.join(' · ')}</Text>
          <Text style={styles.meta}>{cacheText}</Text>
        </View>
      </View>

      {expanded ? (
        <View style={styles.details} testID="offline-data-details">
          <Text style={styles.groupHeading}>On this device only</Text>
          {phoneRows.map((r) => (
            <View key={r.id} style={styles.row}>
              <Text style={styles.rowLabel}>{r.label}</Text>
              <Text style={styles.rowValue}>{r.value}</Text>
            </View>
          ))}
          <Text style={[styles.groupHeading, styles.groupGap]}>
            {isGuest || onDevice ? 'Saved offline (back up with account)' : 'Saved offline & backed up'}
          </Text>
          {backedRows.map((r) => (
            <View key={r.id} style={styles.row}>
              <Text style={styles.rowLabel}>{r.label}</Text>
              <Text style={styles.rowValue}>{r.value}</Text>
            </View>
          ))}
          <Text style={styles.backupNote}>Backup: {backup.title}</Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        <Button
          variant="secondary"
          size="sm"
          title={expanded ? 'Hide saved data' : 'Show saved offline'}
          iconRight={
            expanded ? (
              <ChevronUp size={16} color={Theme.colors.textPrimary} />
            ) : (
              <ChevronDown size={16} color={Theme.colors.textPrimary} />
            )
          }
          onPress={() => setExpanded((v) => !v)}
          testID="offline-data-toggle"
        />
        <Button
          variant="tertiary"
          size="sm"
          title={isGuest || onDevice ? 'Back up online' : 'Manage data'}
          onPress={() =>
            router.push((isGuest || onDevice ? { pathname: '/settings', params: { section: 'account' } } : ROUTES.data) as Href)
          }
        />
      </View>
    </Card>
  );
}

const styles = createStyles(() => ({
  card: {
    marginHorizontal: Theme.space.md,
    marginTop: Theme.space.md,
    gap: Theme.space.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Theme.space.sm,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Theme.colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapOffline: {
    backgroundColor: Theme.colors.primaryLight,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  title: {
    ...Theme.type.label,
    fontSize: 16,
    lineHeight: 22,
    color: Theme.colors.textPrimary,
    flexShrink: 1,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Theme.radius.full,
    backgroundColor: Theme.colors.card,
  },
  pillOnline: {
    borderWidth: 1,
    borderColor: Theme.colors.cardBorder,
  },
  pillOffline: {
    backgroundColor: Theme.colors.primaryLight,
    borderWidth: 1,
    borderColor: Theme.colors.borderStrong,
  },
  pillText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
  },
  pillTextOnline: {
    color: Theme.colors.strainOptimal,
  },
  pillTextOffline: {
    color: Theme.colors.primaryDark,
  },
  sub: {
    ...Theme.type.bodySm,
    color: Theme.colors.textPrimary,
  },
  meta: {
    ...Theme.type.caption,
    color: Theme.colors.textSecondary,
  },
  details: {
    borderTopWidth: 1,
    borderTopColor: Theme.colors.cardBorder,
    paddingTop: Theme.space.sm,
    gap: 6,
  },
  groupHeading: {
    ...Theme.type.caption,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: Theme.colors.textSecondary,
    marginBottom: 2,
  },
  groupGap: {
    marginTop: Theme.space.xs,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Theme.space.sm,
  },
  rowLabel: {
    ...Theme.type.bodySm,
    color: Theme.colors.textPrimary,
    flex: 1,
  },
  rowValue: {
    ...Theme.type.bodySm,
    fontWeight: '700',
    color: Theme.colors.textSecondary,
  },
  backupNote: {
    ...Theme.type.caption,
    color: Theme.colors.textSecondary,
    marginTop: Theme.space.xs,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Theme.space.xs,
  },
}));
