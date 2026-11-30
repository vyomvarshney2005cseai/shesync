import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Check, X } from 'lucide-react-native';
import { Theme, createStyles, themed } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { DesktopDialog } from '@/components/desktop/DesktopDialog';
import { useAppStore } from '@/store/useAppStore';
import { StepSlider } from '@/components/common/StepSlider';
import { AuthGate } from '@/components/common/AuthGate';
import { DIGESTIVE_SYMPTOMS, cleanDigestive } from '@/lib/digestive';
import { todayKey } from '@/lib/dates';
import type { DigestiveSymptom, FlowIntensity, MoodLevel, PainLevel, SymptomLog } from '@/types';
import { Button, Chip } from '@/components/ds';
import { PAIN_WORDS, painIndex, painLabel } from '@/lib/painWords';

const MOODS: { label: string; emoji: string }[] = [
  { label: 'Very low', emoji: '😞' },
  { label: 'Low', emoji: '😕' },
  { label: 'Okay', emoji: '🙂' },
  { label: 'Good', emoji: '😊' },
  { label: 'Great', emoji: '🤩' },
];

const FLOWS: { id: FlowIntensity; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'spotting', label: 'Spotting' },
  { id: 'light', label: 'Light' },
  { id: 'moderate', label: 'Moderate' },
  { id: 'heavy', label: 'Heavy' },
  { id: 'severe', label: 'Very heavy / clots' },
];

const sleepText = (h: number) => `${Number.isInteger(h) ? h : h.toFixed(1)} h`;

/**
 * The 10-second daily check-in: mood, pain, flow and last night's sleep as
 * sliders, plus tummy symptoms, saved together with one tap. Only what she
 * touches is saved — an untouched slider never becomes a made-up value.
 */
export default function CheckInScreen() {
  return (
    <AuthGate>
      <CheckInSheet />
    </AuthGate>
  );
}

function CheckInSheet() {
  const insets = useSafeAreaInsets();
  const saveCheckIn = useAppStore((s) => s.saveCheckIn);
  const isGuest = useAppStore((s) => s.isGuest);
  const sleepTarget = useAppStore((s) => s.fineTuningSettings.dailySleepTargetHours || 8);

  // Opening it again today shows what she already saved.
  const [initial] = useState(() => {
    const st = useAppStore.getState();
    const today = todayKey();
    const log = st.symptomLogs.find((l) => l.checkIn && l.date === today);
    const sleep = st.sleepLogs.find((s) => s.date === today);
    return {
      mood: log?.mood ?? null,
      pain: log?.pain ?? null,
      flow: log?.flow ? Math.max(0, FLOWS.findIndex((f) => f.id === log.flow)) : null,
      sleep: sleep ? sleep.hours : null,
      tummy: cleanDigestive(log?.digestive),
      tummyTouched: !!log?.digestive,
      editing: !!log || !!sleep,
    };
  });

  const [mood, setMood] = useState<number | null>(initial.mood);
  const [pain, setPain] = useState<number | null>(initial.pain);
  const [flow, setFlow] = useState<number | null>(initial.flow);
  const [sleep, setSleep] = useState<number | null>(initial.sleep);
  const [tummy, setTummy] = useState<DigestiveSymptom[]>(initial.tummy);
  const [tummyTouched, setTummyTouched] = useState(initial.tummyTouched);
  const [saved, setSaved] = useState<null | { pain: number | null; flow: FlowIntensity | null }>(null);

  const count = [mood, pain, flow, sleep].filter((v) => v !== null).length + (tummyTouched ? 1 : 0);

  const toggleTummy = (id: DigestiveSymptom) => {
    setTummyTouched(true);
    setTummy((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  };

  const close = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)'));
  // Desktop website: a centred dialog (Escape closes it) instead of a bottom sheet.
  const dialog = useBreakpoint() === 'desktop';

  const handleSave = () => {
    if (!count) return;
    const fields: Partial<SymptomLog> = {};
    if (mood !== null) fields.mood = mood as MoodLevel;
    if (pain !== null) fields.pain = pain as PainLevel;
    if (flow !== null) fields.flow = FLOWS[flow].id;
    if (tummyTouched) fields.digestive = tummy;
    saveCheckIn(fields, sleep ?? undefined);
    const flowId = flow !== null ? FLOWS[flow].id : null;
    const needsNote = (pain ?? 0) >= 7 || flowId === 'heavy' || flowId === 'severe';
    if (needsNote) setSaved({ pain, flow: flowId });
    else close();
  };

  const panel = (
    <>
      <View style={styles.headRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>10-second check-in</Text>
          <Text style={styles.subtitle}>
            {initial.editing ? 'Update today’s check-in' : 'Slide what applies today. Skip the rest.'}
          </Text>
        </View>
        <Button variant="secondary" size="sm" iconOnly onPress={close} accessibilityLabel="Close" icon={<X size={20} color={Theme.colors.textSecondary} />} style={styles.closeBtn} />
      </View>

      {saved ? (
        <SavedNote pain={saved.pain} flow={saved.flow} onDone={close} />
      ) : (
        <>
          <ScrollView style={[styles.body, dialog && styles.bodyDialog]} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>
            <Row
              label="Mood"
              value={mood !== null ? `${MOODS[mood - 1].emoji} ${MOODS[mood - 1].label}` : null}
            >
              <StepSlider
                min={1}
                max={5}
                step={1}
                value={mood}
                restAt={3}
                onChange={setMood}
                color={Theme.colors.primary}
                accessibilityLabel="Mood"
                valueText={(v) => MOODS[v - 1].label}
              />
            </Row>

            <Row label="Pain" value={pain !== null ? painLabel(pain) : null}>
              {/* Words, not numbers: None · Mild · Moderate · Severe · Very severe. */}
              <StepSlider
                min={0}
                max={4}
                step={1}
                value={painIndex(pain)}
                restAt={0}
                onChange={(i) => setPain(PAIN_WORDS[i].value)}
                color={Theme.colors.strainHigh}
                accessibilityLabel="Pain"
                valueText={(i) => PAIN_WORDS[i].label}
              />
            </Row>

            <Row label="Flow" value={flow !== null ? FLOWS[flow].label : null}>
              <StepSlider
                min={0}
                max={FLOWS.length - 1}
                step={1}
                value={flow}
                restAt={0}
                onChange={setFlow}
                color={Theme.colors.secondary}
                accessibilityLabel="Flow"
                valueText={(v) => FLOWS[v].label}
              />
            </Row>

            <Row label="Last night’s sleep" value={sleep !== null ? sleepText(sleep) : null}>
              <StepSlider
                min={0}
                max={12}
                step={0.5}
                value={sleep}
                restAt={sleepTarget}
                onChange={setSleep}
                color={Theme.colors.strainTeal}
                accessibilityLabel="Hours slept last night"
                valueText={(v) => `${v} hours`}
              />
            </Row>

            <View style={styles.row}>
              <View style={styles.rowHead}>
                <Text style={styles.rowLabel}>Tummy</Text>
                <Text style={[styles.rowValue, !tummyTouched && styles.rowValueEmpty]}>
                  {tummyTouched ? (tummy.length ? `${tummy.length} picked` : 'All fine') : 'Optional'}
                </Text>
              </View>
              <View style={styles.chips}>
                {DIGESTIVE_SYMPTOMS.map((d) => {
                  const on = tummy.includes(d.id);
                  return (
                    <Chip key={d.id} small label={`${d.emoji} ${d.label}`} selected={on} onPress={() => toggleTummy(d.id)} accessibilityRole="checkbox" />
                  );
                })}
                <Chip
                  small
                  label="All fine"
                  selected={tummyTouched && !tummy.length}
                  onPress={() => {
                    setTummyTouched(true);
                    setTummy([]);
                  }}
                  accessibilityRole="checkbox"
                />
              </View>
            </View>
          </ScrollView>

          <Button
            size="lg"
            fullWidth
            onPress={handleSave}
            disabled={!count}
            title={count ? `Save check-in (${count})` : 'Move a slider to start'}
            icon={<Check size={20} color={count ? Theme.colors.onPrimary : Theme.colors.textTertiary} />}
          />
          {/* Guests: the check-in stays on this device; an account is optional. */}
          {isGuest ? (
            <View style={styles.guestNote}>
              <Text style={styles.guestText}>Saved on this device only.</Text>
              <Button variant="link" size="sm" title="Create a free account to back it up" onPress={() => router.push('/signup')} />
            </View>
          ) : null}
        </>
      )}
    </>
  );

  if (dialog) {
    return (
      <DesktopDialog label="10-second check-in" onClose={close}>
        <View style={styles.dialogPanel}>{panel}</View>
      </DesktopDialog>
    );
  }

  return (
    <View style={styles.root}>
      <Pressable style={styles.backdrop} onPress={close} accessibilityLabel="Close check-in" />
      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 14) + 6 }]}>
        <View style={styles.handle} />
        {panel}
      </View>
    </View>
  );
}

function Row({ label, value, children }: { label: string; value: string | null; children: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowHead}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={[styles.rowValue, value === null && styles.rowValueEmpty]}>{value ?? 'Not set'}</Text>
      </View>
      {children}
    </View>
  );
}

/** Shown after saving strong pain or heavy flow: what helps, and when to get help. */
function SavedNote({ pain, flow, onDone }: { pain: number | null; flow: FlowIntensity | null; onDone: () => void }) {
  const heavy = flow === 'heavy' || flow === 'severe';
  return (
    <View style={styles.note}>
      <Text style={styles.noteTitle}>Saved ✓</Text>
      {(pain ?? 0) >= 7 && (
        <Text style={styles.noteText}>
          {painLabel(pain)} pain is a lot. A heat pad and an anti-inflammatory painkiller taken with food (if it is safe for
          you) help most. If pain like this often stops your day, show your doctor — your report has the dates.
        </Text>
      )}
      {heavy && (
        <Text style={styles.noteText}>
          With heavy flow, change your pad every 3–4 hours or sooner. Get help today if you soak a pad every hour for
          2 hours or more, or feel dizzy or faint.
        </Text>
      )}
      <View style={styles.noteRow}>
        <Button
          variant="secondary"
          title="Ask YourGoGirl"
          onPress={() => router.replace('/your-go-girl')}
          style={styles.noteGhost}
        />
        <Button variant="primary" title="Done" onPress={onDone} style={styles.noteBtn} />
      </View>
    </View>
  );
}

const styles = createStyles(() => ({
  root: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
  },
  backdrop: {
    ...({ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 } as const),
    backgroundColor: 'rgba(43, 34, 54, 0.45)',
  },
  // Desktop website: the panel inside the centred dialog.
  dialogPanel: { flexShrink: 1, minHeight: 0, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 20 },
  sheet: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    maxHeight: '92%',
    backgroundColor: Theme.colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 -8px 30px rgba(0,0,0,0.12)' } as object) : {}),
  },
  handle: {
    alignSelf: 'center',
    width: 42,
    height: 5,
    borderRadius: 3,
    backgroundColor: Theme.colors.cardBorder,
    marginBottom: 12,
  },
  headRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 8 },
  title: { fontSize: 20, fontWeight: '800', color: Theme.colors.textPrimary, letterSpacing: -0.4 },
  subtitle: { fontSize: 14, color: Theme.colors.textSecondary, marginTop: 4 },
  closeBtn: { width: 34 },
  body: { flexGrow: 0 },
  guestNote: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 4, marginTop: 6 },
  guestText: { fontSize: 14, color: Theme.colors.textSecondary },
  bodyDialog: { flexShrink: 1 },
  bodyContent: { paddingVertical: 8, gap: 8 },
  row: {
    backgroundColor: Theme.colors.card,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.cardBorder,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  rowHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowLabel: { fontSize: 14, fontWeight: '800', color: Theme.colors.textPrimary },
  rowValue: { fontSize: 14, fontWeight: '700', color: Theme.colors.primaryDark },
  rowValueEmpty: { color: Theme.colors.textTertiary, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingVertical: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    borderColor: Theme.colors.cardBorder,
    backgroundColor: Theme.colors.backgroundAlt,
  },
  chipOn: { backgroundColor: Theme.colors.primaryLight, borderColor: Theme.colors.primary },
  chipText: { fontSize: 14, fontWeight: '700', color: Theme.colors.textSecondary },
  chipTextOn: { color: Theme.colors.primaryDark },
  saveBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Theme.colors.primary,
    borderRadius: Theme.radius.lg,
    paddingVertical: 16,
  },
  saveBtnOff: { opacity: 0.5 },
  saveText: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  note: { paddingVertical: 12, gap: 12 },
  noteTitle: { fontSize: 18, fontWeight: '800', color: Theme.colors.strainOptimal },
  noteText: { fontSize: 14, lineHeight: 20, color: Theme.colors.textPrimary },
  noteRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  noteGhost: { flex: 1 },
  noteGhostText: { fontSize: 14, fontWeight: '800', color: Theme.colors.primaryDark },
  noteBtn: { flex: 1 },
  noteBtnText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
}));
