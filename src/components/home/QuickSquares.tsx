import React from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Theme, createStyles } from '@/constants/theme';
import { IconBadge, Button } from '@/components/ds';
import type { PressState } from '@/components/ds/interaction';
import { useAppStore } from '@/store/useAppStore';
import { todayKey } from '@/lib/dates';
import { nextSyncHref, syncProgress } from '@/lib/syncDetails';
import { CheckInCard } from './CheckInCard';

/**
 * Home's two quick squares: the 10-second check-in (the fastest way to
 * log today) and "Details for Sync", condensed from the long step list into
 * one square with its progress. Once every setup step is done, only the
 * check-in stays.
 */
const WEB = Platform.OS === 'web';

export function QuickSquares() {
  const isAssessmentCompleted = useAppStore((s) => s.isAssessmentCompleted);
  const pastCycles = useAppStore((s) => s.pastCycles);
  const symptomLogs = useAppStore((s) => s.symptomLogs);
  const healthCheckCompleted = useAppStore((s) => s.healthCheckCompleted);
  const syncCompletedAt = useAppStore((s) => s.syncCompletedAt);
  const skippedSyncSteps = useAppStore((s) => s.skippedSyncSteps);
  const skipSetup = useAppStore((s) => s.skipSetup);

  const input = { isAssessmentCompleted, pastCycles, symptomLogs, healthCheckCompleted, syncCompletedAt, skippedSyncSteps };
  const progress = syncProgress(input);
  const today = todayKey();
  const doneToday = symptomLogs.some((l) => l.checkIn && l.date === today);

  // Setup finished: just the check-in.
  if (progress.doneCount >= progress.total) return <CheckInCard />;

  const pct = Math.max(4, Math.round((progress.doneCount / progress.total) * 100));
  const syncSub = progress.allStepsDone
    ? 'See your result'
    : progress.doneCount === 0
    ? 'About 4 min · once'
    : `Next: ${progress.next?.title ?? 'your result'}`;

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Pressable
          onPress={() => router.push('/check-in' as Href)}
          accessibilityRole="button"
          // Web reads the visible text (so the name matches what is shown); phones get a short label.
          accessibilityLabel={WEB ? undefined : doneToday ? 'Checked in today. Tap to update' : '10-second check-in'}
          style={styles.hit}
        >
          {(s: PressState) => (
            <View style={[styles.square, styles.checkIn, (s.hovered || s.pressed) && styles.lift]}>
              <IconBadge name="checkIn" tone={doneToday ? 'mint' : 'rose'} size={52} />
              <View style={styles.text}>
                <Text style={styles.title}>{doneToday ? 'Checked in ✓' : '10-second check-in'}</Text>
                <Text style={styles.sub}>{doneToday ? 'Tap to update' : 'Mood · pain · flow'}</Text>
              </View>
              <View style={[styles.go, doneToday && styles.goDone]}>
                <Text style={[styles.goText, doneToday && styles.goTextDone]}>{doneToday ? 'Edit' : 'Start'}</Text>
              </View>
            </View>
          )}
        </Pressable>

        <Pressable
          onPress={() => router.push(nextSyncHref(input))}
          accessibilityRole="button"
          accessibilityLabel={WEB ? undefined : `Details for Sync, ${progress.doneCount} of ${progress.total} done`}
          style={styles.hit}
        >
          {(s: PressState) => (
            <View style={[styles.square, styles.sync, (s.hovered || s.pressed) && styles.lift]}>
              <IconBadge name="sparkle" tone="lilac" size={52} />
              <View style={styles.text}>
                <Text style={styles.title}>Details for Sync</Text>
                <Text style={styles.sub}>{syncSub}</Text>
              </View>
              <View style={styles.progressRow}>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${pct}%` }]} />
                </View>
                <Text style={styles.count}>
                  {progress.doneCount}/{progress.total}
                </Text>
              </View>
            </View>
          )}
        </Pressable>
      </View>
      {progress.doneCount === 0 && !progress.allStepsDone ? (
        <Button variant="link" size="sm" title="Skip setup — use sensible defaults" onPress={skipSetup} style={styles.skip} />
      ) : null}
    </View>
  );
}

const styles = createStyles(() => ({
  wrap: { marginHorizontal: Theme.space.md, marginTop: Theme.space.md },
  row: { flexDirection: 'row', gap: Theme.space.sm },
  hit: { flex: 1, borderRadius: 28 },
  square: {
    aspectRatio: 1,
    borderRadius: 28,
    padding: Theme.space.md,
    justifyContent: 'space-between',
    borderWidth: 1,
  },
  checkIn: { backgroundColor: Theme.colors.primaryLight, borderColor: Theme.colors.cardBorder },
  sync: { backgroundColor: Theme.colors.archLilac, borderColor: Theme.colors.cardBorder },
  lift: { transform: [{ translateY: -2 }] },
  text: { gap: 2 },
  title: { ...Theme.type.title, color: Theme.colors.textPrimary },
  sub: { ...Theme.type.bodySm, color: Theme.colors.textSecondary },
  go: {
    alignSelf: 'flex-start',
    minHeight: 36,
    paddingHorizontal: Theme.space.md,
    borderRadius: Theme.radius.full,
    backgroundColor: Theme.colors.primary,
    justifyContent: 'center',
  },
  goDone: { backgroundColor: Theme.colors.card },
  goText: { ...Theme.type.label, color: Theme.colors.onPrimary },
  goTextDone: { color: Theme.colors.primaryDark },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.xs },
  track: { flex: 1, height: 8, borderRadius: 4, backgroundColor: Theme.colors.card, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: Theme.colors.primary },
  count: { ...Theme.type.label, color: Theme.colors.primaryDark },
  skip: { alignSelf: 'center', marginTop: Theme.space.xs },
}));
