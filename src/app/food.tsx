import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Check, ExternalLink, Info, Utensils } from 'lucide-react-native';
import { Screen } from '@/components/common/Screen';
import { ScreenHeader } from '@/components/common/ScreenHeader';
import { SectionHeader } from '@/components/common/ui';
import { Button, Card, Chip } from '@/components/ds';
import { Theme, createStyles } from '@/constants/theme';
import { FOOD_HABITS, FOOD_NOTE, FOOD_SOURCES, PHASE_PLATES, STAR_FOODS, plateForPhase } from '@/constants/indianFood';
import { useAppStore } from '@/store/useAppStore';
import { openUrl } from '@/lib/openExternal';
import type { CyclePhase } from '@/types';

/** Indian food for every part of the cycle: dal, ragi, jaggery, greens and more. */
export default function FoodScreen() {
  const current = useAppStore((s) => (s.cycle.hasCycleData ? s.cycle.phase : undefined));
  const [phase, setPhase] = useState<CyclePhase>(() => plateForPhase(current).phase);
  const plate = plateForPhase(phase);
  const nowPhase = current ? plateForPhase(current).phase : undefined;

  return (
    <Screen>
      <ScreenHeader title="Indian food for your cycle" subtitle="Dal, ragi, jaggery, greens — simple home food for every phase" badge="Food" />

      <View style={styles.chips} accessibilityLabel="Cycle phase">
        {PHASE_PLATES.map((p) => (
          <Chip
            key={p.phase}
            label={p.phase === nowPhase ? `${p.title} · now` : p.title}
            selected={phase === p.phase}
            onPress={() => setPhase(p.phase)}
            small
          />
        ))}
      </View>

      <Card tone="amber" style={styles.plateCard}>
        <Text style={styles.eyebrow}>{plate.phase === nowPhase ? 'YOUR PLATE TODAY' : 'YOUR PLATE'}</Text>
        <Text style={styles.plateTitle}>{plate.title}</Text>
        <Text style={styles.body}>{plate.why}</Text>
        <View style={styles.plateBox}>
          <Utensils size={18} color={Theme.colors.primaryDark} />
          <Text style={styles.plateText}>{plate.plate}</Text>
        </View>
        {plate.foods.map((f) => (
          <View key={f} style={styles.row}>
            <Check size={16} color={Theme.colors.strainOptimal} style={{ marginTop: 3 }} />
            <Text style={styles.rowText}>{f}</Text>
          </View>
        ))}
        {plate.easeOff ? <Text style={styles.ease}>{plate.easeOff}</Text> : null}
      </Card>

      <SectionHeader title="Star foods" subtitle="Everyday Indian foods that help your cycle" />
      {STAR_FOODS.map((f) => (
        <Card key={f.id} style={styles.food}>
          <Text style={styles.foodName}>{f.name}</Text>
          <Text style={styles.aka}>{f.aka}</Text>
          <Text style={styles.body}>{f.gives}</Text>
          <Text style={styles.ideas}>
            <Text style={styles.ideasLabel}>Try: </Text>
            {f.ideas}
          </Text>
          {f.note ? (
            <View style={styles.note}>
              <Info size={16} color={Theme.colors.textSecondary} style={{ marginTop: 2 }} />
              <Text style={styles.noteText}>{f.note}</Text>
            </View>
          ) : null}
        </Card>
      ))}

      <SectionHeader title="Small habits that help" subtitle="As important as what’s on the plate" />
      <Card style={styles.food}>
        {FOOD_HABITS.map((h, i) => (
          <View key={h.title} style={[styles.habit, i > 0 && styles.habitBorder]}>
            <Text style={styles.habitTitle}>{h.title}</Text>
            <Text style={styles.body}>{h.text}</Text>
          </View>
        ))}
      </Card>

      <Card tone="rose" style={styles.food}>
        <Text style={styles.body}>{FOOD_NOTE}</Text>
        <View style={styles.sources}>
          {FOOD_SOURCES.map((s) => (
            <Button
              key={s.url}
              variant="link"
              title={s.name}
              onPress={() => openUrl(s.url)}
              icon={<ExternalLink size={16} color={Theme.colors.primaryDark} />}
              accessibilityHint="Opens the source in your browser"
              style={styles.source}
            />
          ))}
        </View>
      </Card>
    </Screen>
  );
}

const styles = createStyles(() => ({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: Theme.space.md },
  plateCard: { gap: 6, marginBottom: Theme.space.sm },
  eyebrow: { fontSize: 12, fontWeight: '800', letterSpacing: 0.8, color: Theme.colors.peachDark },
  plateTitle: { ...Theme.type.title, color: Theme.colors.textPrimary },
  plateBox: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    padding: 12,
    borderRadius: Theme.radius.md,
    backgroundColor: Theme.colors.card,
    marginVertical: 4,
  },
  plateText: { flex: 1, ...Theme.type.body, fontWeight: '700', color: Theme.colors.textPrimary },
  row: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  rowText: { flex: 1, ...Theme.type.bodySm, color: Theme.colors.textPrimary },
  ease: { ...Theme.type.bodySm, color: Theme.colors.textSecondary, marginTop: 4, fontStyle: 'italic' },
  body: { ...Theme.type.bodySm, color: Theme.colors.textSecondary },
  food: { gap: 4, marginBottom: Theme.space.sm },
  foodName: { ...Theme.type.label, fontSize: 17, color: Theme.colors.textPrimary },
  aka: { ...Theme.type.caption, fontWeight: '700', color: Theme.colors.primaryDark },
  ideas: { ...Theme.type.bodySm, color: Theme.colors.textPrimary, marginTop: 2 },
  ideasLabel: { fontWeight: '800' },
  note: { flexDirection: 'row', gap: 6, marginTop: 4, padding: 8, borderRadius: Theme.radius.md, backgroundColor: Theme.colors.backgroundAlt },
  noteText: { flex: 1, ...Theme.type.bodySm, color: Theme.colors.textSecondary },
  habit: { paddingVertical: 8, gap: 2 },
  habitBorder: { borderTopWidth: 1, borderTopColor: Theme.colors.cardBorder },
  habitTitle: { ...Theme.type.label, color: Theme.colors.textPrimary },
  sources: { marginTop: 4 },
  source: { alignSelf: 'flex-start', paddingHorizontal: 0 },
}));
