import React from 'react';
import { Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { ArrowRight, Utensils } from 'lucide-react-native';
import { Theme, createStyles } from '@/constants/theme';
import { plateForPhase } from '@/constants/indianFood';
import { useAppStore } from '@/store/useAppStore';
import { Button, Card } from '@/components/ds';

/** Home: one simple Indian plate for where she is in her cycle today. */
export function TodaysPlateCard() {
  const phase = useAppStore((s) => (s.cycle.hasCycleData ? s.cycle.phase : undefined));
  const plate = plateForPhase(phase);
  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <View style={styles.icon}>
          <Utensils size={20} color={Theme.colors.peachDark} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>EAT FOR TODAY</Text>
          <Text style={styles.phase}>{plate.title}</Text>
        </View>
      </View>
      <Text style={styles.plate}>{plate.plate}</Text>
      <Text style={styles.why}>{plate.why}</Text>
      <Button
        variant="secondary"
        size="sm"
        title="Indian food guide"
        onPress={() => router.push('/food' as Href)}
        icon={<ArrowRight size={16} color={Theme.colors.textPrimary} />}
        style={styles.btn}
      />
    </Card>
  );
}

const styles = createStyles(() => ({
  card: { marginHorizontal: Theme.space.md, marginTop: Theme.space.lg, gap: 6 },
  head: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.sm },
  icon: { width: 40, height: 40, borderRadius: 20, backgroundColor: Theme.colors.peach, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { ...Theme.type.caption, fontWeight: '800', letterSpacing: 0.6, color: Theme.colors.peachDark },
  phase: { ...Theme.type.bodySm, fontWeight: '600', color: Theme.colors.textSecondary },
  plate: { ...Theme.type.body, fontWeight: '700', color: Theme.colors.textPrimary, marginTop: 4 },
  why: { ...Theme.type.bodySm, color: Theme.colors.textSecondary },
  btn: { alignSelf: 'flex-start', marginTop: 4 },
}));
