import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { HelpCircle } from 'lucide-react-native';
import { Theme, createStyles } from '@/constants/theme';
import { explainPrediction } from '@/lib/predictionWhy';
import { useSettingsStore } from '@/store/useSettingsStore';
import type { CyclePrediction } from '@/types';

function useWhy(prediction: CyclePrediction | null | undefined) {
  const lang = useSettingsStore((s) => (s.appLanguage === 'hi' ? 'hi' : 'en'));
  return useMemo(() => explainPrediction(prediction, lang), [prediction, lang]);
}

/** One line under the date on Home: “Because your last period began on 16 Nov and…” */
export function PredictionWhyLine({ prediction }: { prediction: CyclePrediction | null | undefined }) {
  const why = useWhy(prediction);
  if (!why) return null;
  return (
    <View style={styles.line}>
      <HelpCircle size={16} color={Theme.colors.primaryDark} style={{ marginTop: 2 }} />
      <Text style={styles.lineText}>{why.short}</Text>
    </View>
  );
}

/** The whole working-out: every predicted date, and why. */
export function PredictionWhyCard({ prediction }: { prediction: CyclePrediction | null | undefined }) {
  const why = useWhy(prediction);
  if (!why) return null;
  return (
    <View style={styles.card} accessibilityLabel="How we worked out your dates">
      <Text style={styles.eyebrow}>WHY THESE DATES?</Text>
      <Text style={styles.headline}>{why.headline}</Text>
      {why.steps.map((s, i) => (
        <View key={s.label} style={styles.step}>
          <View style={styles.num}>
            <Text style={styles.numText}>{i + 1}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.stepLabel}>{s.label}</Text>
            <Text style={styles.stepText}>{s.text}</Text>
          </View>
        </View>
      ))}
      <Text style={styles.sure}>{why.sure}</Text>

      <View style={styles.others}>
        <Text style={styles.otherLabel}>Ovulation</Text>
        <Text style={styles.otherText}>{why.ovulation}</Text>
        <Text style={[styles.otherLabel, styles.gap]}>Fertile days</Text>
        <Text style={styles.otherText}>{why.fertile}</Text>
        <Text style={[styles.otherLabel, styles.gap]}>PMS days</Text>
        <Text style={styles.otherText}>{why.pms}</Text>
      </View>

      {why.notes.map((n) => (
        <Text key={n} style={styles.note}>
          {n}
        </Text>
      ))}
    </View>
  );
}

const styles = createStyles(() => ({
  line: { flexDirection: 'row', gap: 6, alignItems: 'flex-start', marginTop: -4, marginBottom: 12 },
  lineText: { flex: 1, fontSize: 14, lineHeight: 20, color: Theme.colors.textSecondary },
  card: {
    marginTop: Theme.space.md,
    padding: Theme.space.md,
    borderRadius: Theme.radius.lg,
    backgroundColor: Theme.colors.blush,
    borderWidth: 1,
    borderColor: Theme.colors.primaryLight,
    gap: 8,
  },
  eyebrow: { fontSize: 12, fontWeight: '800', letterSpacing: 0.8, color: Theme.colors.primaryDark },
  headline: { ...Theme.type.label, fontSize: 17, lineHeight: 24, color: Theme.colors.textPrimary },
  step: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  num: { width: 24, height: 24, borderRadius: 12, backgroundColor: Theme.colors.primary, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  numText: { fontSize: 13, fontWeight: '800', color: Theme.colors.onPrimary },
  stepLabel: { fontSize: 13, fontWeight: '800', color: Theme.colors.textPrimary },
  stepText: { fontSize: 14, lineHeight: 20, color: Theme.colors.textSecondary },
  sure: { fontSize: 14, lineHeight: 20, fontWeight: '700', color: Theme.colors.textPrimary },
  others: { padding: 12, borderRadius: Theme.radius.md, backgroundColor: Theme.colors.card, gap: 2 },
  otherLabel: { fontSize: 13, fontWeight: '800', color: Theme.colors.textPrimary },
  gap: { marginTop: 6 },
  otherText: { fontSize: 14, lineHeight: 20, color: Theme.colors.textSecondary },
  note: { fontSize: 13, lineHeight: 18, color: Theme.colors.textSecondary },
}));
