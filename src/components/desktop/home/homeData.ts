import { useMemo } from 'react';
import type { Href } from 'expo-router';
import { useAppStore } from '@/store/useAppStore';
import { HEALTH_CHECK_QUESTIONS } from '@/constants/healthCheck';
import { nextSyncHref, syncProgress } from '@/lib/syncDetails';
import { lastNDaysKeys, timeOfDayGreeting } from '@/lib/dates';
import type { CyclePhase } from '@/types';

const PHASE_NAME: Record<CyclePhase, string> = {
  menstrual: 'Period days',
  follicular: 'Follicular phase',
  ovulatory: 'Ovulation window',
  luteal: 'Luteal phase',
  irregular: 'Irregular cycle',
  anovulatory: 'Irregular cycle',
};

const PHASE_COPY: Record<CyclePhase, string> = {
  menstrual: 'Go gently today. Warmth, rest and iron-rich food help — and Pad Care can remind you when to change.',
  follicular: 'Energy is rising. A good week to start something new, try a stronger workout or plan that study push.',
  ovulatory: 'Often your most energetic days. Great for social plans and bigger tasks — and a reminder that fertility is highest now.',
  luteal: 'Winding down towards your period. Sleep, magnesium-rich food and kinder plans help with PMS.',
  irregular: 'Your cycle is irregular right now. Keep logging — Unnmegh learns your own pattern instead of assuming 28 days.',
  anovulatory: 'Your cycle is irregular right now. Keep logging — Unnmegh learns your own pattern instead of assuming 28 days.',
};

/** Everything the desktop home shows, from her own data. */
export function useHomeData() {
  const userName = useAppStore((s) => s.userName);
  const cycle = useAppStore((s) => s.cycle);
  const prediction = useAppStore((s) => s.cyclePrediction);
  const biometrics = useAppStore((s) => s.biometrics);
  const isAssessmentCompleted = useAppStore((s) => s.isAssessmentCompleted);
  const pastCycles = useAppStore((s) => s.pastCycles);
  const symptomLogs = useAppStore((s) => s.symptomLogs);
  const healthCheckCompleted = useAppStore((s) => s.healthCheckCompleted);
  const healthCheck = useAppStore((s) => s.healthCheck);
  const syncCompletedAt = useAppStore((s) => s.syncCompletedAt);
  const skippedSyncSteps = useAppStore((s) => s.skippedSyncSteps);

  return useMemo(() => {
    const syncInput = { isAssessmentCompleted, pastCycles, symptomLogs, healthCheckCompleted, syncCompletedAt, skippedSyncSteps };
    const progress = syncProgress(syncInput);
    const hasCycle = !!cycle.hasCycleData;
    const answered = Object.values(healthCheck ?? {}).filter((v) => v !== undefined && v !== null).length;
    const week = new Set(lastNDaysKeys(7));
    const checkInDays = new Set(symptomLogs.filter((l) => week.has(l.date)).map((l) => l.date)).size;
    return {
      firstName: (userName || '').trim().split(' ')[0],
      greeting: timeOfDayGreeting(),
      isSynced: !!syncCompletedAt,
      hasCycle,
      day: hasCycle ? cycle.currentDay : null,
      length: prediction?.predictedCycleLength || cycle.expectedLength || 28,
      phaseName: hasCycle ? PHASE_NAME[cycle.phase] ?? 'Your cycle' : null,
      phaseCopy: hasCycle
        ? PHASE_COPY[cycle.phase] ?? PHASE_COPY.irregular
        : 'Add the first day of your last period — even roughly — to see where you are in your cycle and what to expect.',
      daysUntil: hasCycle && prediction ? Math.max(0, prediction.daysUntilNextPeriod) : null,
      confidence: hasCycle && prediction ? prediction.confidencePercentage : null,
      strain: biometrics.strainScore,
      strainLevel: biometrics.strainLevel,
      setupDone: progress.doneCount,
      setupTotal: progress.total,
      setupHref: nextSyncHref(syncInput) as Href,
      healthAnswered: Math.min(answered, HEALTH_CHECK_QUESTIONS.length),
      healthTotal: HEALTH_CHECK_QUESTIONS.length,
      checkInDays,
    };
  }, [userName, cycle, prediction, biometrics, isAssessmentCompleted, pastCycles, symptomLogs, healthCheckCompleted, healthCheck, syncCompletedAt, skippedSyncSteps]);
}
