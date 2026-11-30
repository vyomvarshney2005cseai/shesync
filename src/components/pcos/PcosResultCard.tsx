import React from 'react';
import { Text, View } from 'react-native';
import { HeartHandshake, Minus, Stethoscope, TrendingDown, TrendingUp, Sparkles } from 'lucide-react-native';
import { Theme, createStyles, themed } from '@/constants/theme';
import { Button } from '@/components/ds';
import type { PcosLevel, PcosResult } from '@/lib/pcosResult';

const LEVEL_TONE: Record<PcosLevel, { fg: string; bg: string; bar: string }> = {
  none: { fg: '#276C5C', bg: '#E8F5F1', bar: '#34A383' },
  mild: { fg: '#2F5F8A', bg: '#E8F1FA', bar: '#5B9BD5' },
  moderate: { fg: '#92400E', bg: '#FEF3C7', bar: '#E0A030' },
  strong: { fg: '#9F1239', bg: '#FFE4E6', bar: '#E0456E' },
};

const CHANGE: Record<'new' | 'better' | 'same' | 'worse', { label: string; color: string }> = {
  new: { label: 'New', color: '#6E55B5' },
  better: { label: 'Better', color: '#276C5C' },
  same: { label: 'Same', color: '#6E6478' },
  worse: { label: 'Worse', color: '#B45309' },
};

/** The result she gets straight after a PCOS check-in. */
export function PcosResultCard({
  result,
  dateLabel,
  onOpen,
  onFindDoctor,
}: {
  result: PcosResult;
  dateLabel?: string;
  onOpen: (tab: 'food' | 'move' | 'doctor') => void;
  onFindDoctor: () => void;
}) {
  const tone = LEVEL_TONE[result.level];
  const TrendIcon = result.trend === 'better' ? TrendingDown : result.trend === 'worse' ? TrendingUp : result.trend === 'same' ? Minus : Sparkles;
  const trendColor = themed(result.trend === 'better' ? '#276C5C' : result.trend === 'worse' ? '#B45309' : '#6E55B5');
  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>{dateLabel ? `YOUR RESULT · ${dateLabel.toUpperCase()}` : 'YOUR RESULT'}</Text>
      <View style={styles.top}>
        <View style={[styles.pill, { backgroundColor: themed(tone.bg) }]}>
          <Text style={[styles.pillText, { color: themed(tone.fg) }]}>{result.title}</Text>
        </View>
      </View>
      {/* Four-step meter: none → strong */}
      <View style={styles.meter} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {(['none', 'mild', 'moderate', 'strong'] as const).map((l, i) => {
          const on = ['none', 'mild', 'moderate', 'strong'].indexOf(result.level) >= i;
          return <View key={l} style={[styles.meterStep, { backgroundColor: on ? themed(LEVEL_TONE[result.level].bar) : Theme.colors.backgroundAlt }]} />;
        })}
      </View>
      <View style={styles.meterLabels}>
        <Text style={styles.meterLabel}>None</Text>
        <Text style={styles.meterLabel}>Strong</Text>
      </View>
      <Text style={styles.body}>{result.summary}</Text>

      <View style={styles.trend}>
        <TrendIcon size={18} color={trendColor} />
        <Text style={[styles.trendText, { color: trendColor }]}>{result.trendText}</Text>
      </View>

      {result.signs.length ? (
        <View style={styles.signs}>
          {result.signs.map((s) => (
            <View key={s.id} style={styles.sign}>
              <View style={styles.signTop}>
                <Text style={styles.signLabel}>{s.label}</Text>
                <Text style={styles.signWord}>{s.word}</Text>
                {s.change !== 'new' || result.trend !== 'first' ? (
                  <Text style={[styles.change, { color: themed(CHANGE[s.change].color) }]}>{CHANGE[s.change].label}</Text>
                ) : null}
              </View>
              <Text style={styles.tip}>{s.tip}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {result.notes.map((n) => (
        <Text key={n} style={styles.note}>
          • {n}
        </Text>
      ))}

      <View style={[styles.doctor, result.doctor === 'soon' ? styles.doctorSoon : null]}>
        <Stethoscope size={18} color={result.doctor === 'soon' ? themed('#9F1239') : Theme.colors.primaryDark} />
        <Text style={[styles.body, { flex: 1 }]}>{result.doctorText}</Text>
      </View>
      {result.doctor === 'soon' ? (
        <Button
          title="Find a doctor in Care Connect"
          variant="primary"
          icon={<HeartHandshake size={16} color={themed('#FFFFFF')} />}
          onPress={onFindDoctor}
          fullWidth
        />
      ) : null}

      <Text style={styles.nextLabel}>What helps</Text>
      <View style={styles.next}>
        <Button title="Food tips" variant="secondary" size="sm" onPress={() => onOpen('food')} />
        <Button title="Move plan" variant="secondary" size="sm" onPress={() => onOpen('move')} />
        <Button title="Doctor checklist" variant="secondary" size="sm" onPress={() => onOpen('doctor')} />
      </View>
      <Text style={styles.small}>This is not a diagnosis. Only a doctor can confirm PCOS.</Text>
    </View>
  );
}

const styles = createStyles(() => ({
  card: {
    backgroundColor: Theme.colors.card,
    borderRadius: Theme.radius.xl,
    borderWidth: 1.5,
    borderColor: Theme.colors.primaryLight,
    padding: Theme.space.md,
    gap: Theme.space.sm,
    marginBottom: Theme.space.md,
  },
  eyebrow: { fontSize: 12, fontWeight: '800', letterSpacing: 0.8, color: Theme.colors.primaryDark },
  top: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.sm },
  pill: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6 },
  pillText: { fontSize: 18, fontWeight: '800' },
  meter: { flexDirection: 'row', gap: 4, marginTop: 4 },
  meterStep: { flex: 1, height: 10, borderRadius: 5 },
  meterLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  meterLabel: { fontSize: 12, color: Theme.colors.textSecondary },
  body: { ...Theme.type.body, color: Theme.colors.textPrimary },
  trend: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  trendText: { ...Theme.type.label, flex: 1 },
  signs: { gap: Theme.space.sm, marginTop: 4 },
  sign: { backgroundColor: Theme.colors.backgroundAlt, borderRadius: Theme.radius.lg, padding: Theme.space.sm, gap: 4 },
  signTop: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  signLabel: { ...Theme.type.label, color: Theme.colors.textPrimary, flexShrink: 1 },
  signWord: { fontSize: 13, fontWeight: '800', color: Theme.colors.primaryDark },
  change: { fontSize: 12, fontWeight: '800' },
  tip: { ...Theme.type.bodySm, color: Theme.colors.textSecondary },
  note: { ...Theme.type.bodySm, color: Theme.colors.textPrimary },
  doctor: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', backgroundColor: Theme.colors.blush, borderRadius: Theme.radius.lg, padding: Theme.space.sm },
  doctorSoon: { backgroundColor: themed('#FFF1F2') },
  nextLabel: { ...Theme.type.label, color: Theme.colors.textPrimary, marginTop: 4 },
  next: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  small: { fontSize: 12, color: Theme.colors.textSecondary },
}));
