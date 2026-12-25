import { useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { useAppStore } from '@/store/useAppStore';
import { usePadCareStore } from '@/store/usePadCareStore';
import { useSafetyStore } from '@/store/useSafetyStore';
import { useLockStore } from '@/store/useLockStore';
import { useStudyStore } from '@/store/useStudyStore';
import { useFitnessStore } from '@/store/useFitnessStore';
import { useGamesStore } from '@/store/useGamesStore';
import { usePcosStore } from '@/store/usePcosStore';
import { useConfidenceStore } from '@/store/useConfidenceStore';
import { pendingReports } from '@/lib/anonymousReports';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useSyncStatus } from '@/lib/sync';
import { backedUpRows, backupSummary, onPhoneRows, type InventoryInput } from '@/lib/privacySummary';
import { countSavedOfflineItems, estimateWebStorageBytes, formatBytes } from '@/lib/offlineWeb';

/**
 * Shared snapshot of everything saved offline on this device (used by both
 * Privacy Dashboard and the mobile website's Saved Offline card).
 */
export function useSavedOffline() {
  const logs = useAppStore((s) => s.symptomLogs);
  const periods = useAppStore((s) => s.pastCycles.length);
  const sleepLogs = useAppStore((s) => s.sleepLogs.length);
  const careContacts = useAppStore((s) => s.careContacts.length);
  const chatMessages = useAppStore((s) => s.yourGoGirlMessages.filter((m) => m.id !== 'welcome-yourgogirl').length);
  const answersSaved = useAppStore((s) => s.isAssessmentCompleted || s.healthCheckCompleted);
  const isGuest = useAppStore((s) => s.isGuest);
  const isOfflineAccount = useAppStore((s) => s.isOfflineAccount);
  const padChanges = usePadCareStore((s) => s.changes.length);
  const padTimerOn = usePadCareStore((s) => s.active !== null);
  const trustedContact = useSafetyStore((s) => !!s.trusted);
  const appLockOn = useLockStore((s) => s.enabled);
  const studySessions = useStudyStore((s) => s.sessions.length);
  const exams = useStudyStore((s) => s.exams.length);
  const workouts = useFitnessStore((s) => s.sessions.length);
  const gamesPlayed = useGamesStore((s) => s.records.length);
  const pcosCheckins = usePcosStore((s) => s.checkins.length);
  const proudMoments = useConfidenceStore((s) => s.proud.length);
  const sync = useSyncStatus();
  const [reportsWaiting, setReportsWaiting] = useState(0);

  useEffect(() => {
    let alive = true;
    pendingReports()
      .then((n) => alive && setReportsWaiting(n))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [logs.length, periods]);

  const inventory: InventoryInput = useMemo(
    () => ({
      periods,
      logs: logs.length,
      journalText: logs.filter((l) => l.voiceJournal && (l.notes ?? '').trim()).length,
      voiceRecordings: logs.filter((l) => !!l.audioFile).length,
      sleepLogs,
      careContacts,
      chatMessages,
      padChanges,
      padTimerOn,
      trustedContact,
      appLockOn,
      answersSaved,
      studySessions,
      exams,
      workouts,
      gamesPlayed,
      pcosCheckins,
      proudMoments,
      reportsWaiting,
    }),
    [
      periods,
      logs,
      sleepLogs,
      careContacts,
      chatMessages,
      padChanges,
      padTimerOn,
      trustedContact,
      appLockOn,
      answersSaved,
      studySessions,
      exams,
      workouts,
      gamesPlayed,
      pcosCheckins,
      proudMoments,
      reportsWaiting,
    ]
  );

  const phoneRows = useMemo(() => onPhoneRows(inventory), [inventory]);
  const backedRows = useMemo(() => backedUpRows(inventory), [inventory]);
  const totalSavedItems = useMemo(() => countSavedOfflineItems(inventory), [inventory]);
  const storageBytes = Platform.OS === 'web' ? estimateWebStorageBytes() : 0;
  const storageLabel = Platform.OS === 'web' && storageBytes > 0 ? formatBytes(storageBytes) : null;
  const onDevice = isOfflineAccount || !isSupabaseConfigured;
  const backup = backupSummary({
    guest: isGuest,
    onDevice,
    state: sync.state,
    lastSyncedAt: sync.lastSyncedAt,
  });

  return {
    inventory,
    phoneRows,
    backedRows,
    totalSavedItems,
    storageBytes,
    storageLabel,
    onDevice,
    isGuest,
    isOfflineAccount,
    sync,
    backup,
  };
}
