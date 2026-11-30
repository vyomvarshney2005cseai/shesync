import { useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { usePadCareStore } from '@/store/usePadCareStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { assessReferral, REFERRAL_LEVEL_TEXT } from '@/lib/referral';
import { buildNotifications, unreadCount } from '@/lib/notifications';
import { syncProgress } from '@/lib/syncDetails';
import { todayKey } from '@/lib/dates';

/** Her notifications (built on the device) and how many she has not seen. */
export function useNotifications() {
  const s = useAppStore();
  const session = usePadCareStore((p) => p.active);
  const intervalHours = usePadCareStore((p) => p.intervalHours);
  const seen = useSettingsStore((x) => x.seenNotifications);
  const today = todayKey();
  const items = useMemo(() => {
    const referral = assessReferral(s);
    const progress = syncProgress(s);
    return buildNotifications({
      today,
      // Pad timer status is read when the list is built (it rebuilds as soon as anything changes).
      // eslint-disable-next-line react-hooks/purity
      now: Date.now(),
      hasCycleData: !!s.cycle?.hasCycleData,
      daysUntilNextPeriod: s.cyclePrediction?.daysUntilNextPeriod ?? null,
      lutealPhaseWindow: s.cyclePrediction?.lutealPhaseWindow ?? null,
      precautions: s.cyclePrediction?.precautionMeasures ?? [],
      checkedInToday: s.symptomLogs.some((l) => l.checkIn && l.date === today),
      healthCheckDone: !!s.healthCheckCompleted,
      referral: referral.referable ? { level: referral.level, title: REFERRAL_LEVEL_TEXT[referral.level].title } : null,
      pad: { session, intervalHours },
      isGuest: !!s.isGuest,
      setupDone: progress.doneCount,
      setupTotal: progress.total,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.symptomLogs, s.cyclePrediction, s.healthCheckCompleted, s.isGuest, s.pastCycles, s.assessmentAnswers, s.healthCheck, session, intervalHours, today]);
  return { items, unread: unreadCount(items, seen) };
}
