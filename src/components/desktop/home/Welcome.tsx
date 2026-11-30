import React from 'react';
import { Text, View } from 'react-native';
import { Theme, createStyles } from '@/constants/theme';
import { useViewportDimensions } from '@/hooks/useBreakpoint';
import { Arch } from '../Arch';
import { ART } from '../art';
import { Container } from '../DesktopPage';
import { Eyebrow, GhostWord, SerifHeading } from '../Type';
import type { useHomeData } from './homeData';

type Data = ReturnType<typeof useHomeData>;

function Stat({ value, label, highlight }: { value: string; label: string; highlight?: boolean }) {
  return (
    <View style={[styles.stat, highlight && styles.statOn]} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={[styles.statValue, highlight && styles.statValueOn]}>{value}</Text>
      <Text style={[styles.statLabel, highlight && styles.statLabelOn]}>{label}</Text>
    </View>
  );
}

export function Welcome({ d }: { d: Data }) {
  const { width } = useViewportDimensions();
  const archW = width >= 1280 ? 380 : 330;
  const prediction =
    d.daysUntil != null
      ? `Your next period is likely in about ${d.daysUntil} day${d.daysUntil === 1 ? '' : 's'}${d.confidence ? ` (${d.confidence}% confidence)` : ''}. Predictions come from your own dates — the more you log, the sharper they get.`
      : 'Once you add a period, Unnmegh predicts the next one, your fertile window and PMS days from your own dates — not a textbook 28-day cycle.';
  return (
    <View style={styles.band} role="region" aria-label="Your cycle today">
      <Container style={styles.row}>
        <View style={[styles.art, { width: archW + 100 }]}>
          <Arch
            image={ART.tea}
            label="Illustration: a young woman enjoying a warm cup of tea"
            width={archW}
            height={Math.round(archW * 1.2)}
            tone="peach"
            botanical="right"
            dots="left"
            tape={false}
          />
        </View>
        <View style={styles.text}>
          <GhostWord style={styles.ghost}>Today</GhostWord>
          <Eyebrow>About your cycle</Eyebrow>
          <SerifHeading>Welcome back to Unnmegh</SerifHeading>
          <Text style={styles.body}>{prediction}</Text>
          <View style={styles.stats}>
            <Stat highlight value={d.day != null ? String(d.day) : '—'} label="Cycle day" />
            <Stat value={d.daysUntil != null ? String(d.daysUntil) : '—'} label="Days to next period" />
            <Stat value={`${d.strain}%`} label={`Daily strain · ${d.strainLevel.toLowerCase()}`} />
          </View>
        </View>
      </Container>
    </View>
  );
}

const styles = createStyles(() => ({
  band: { backgroundColor: Theme.colors.card, paddingVertical: Theme.space.xxxl },
  row: { flexDirection: 'row', alignItems: 'center', gap: Theme.space.xxxl },
  art: { alignItems: 'flex-start', paddingLeft: 44 },
  text: { flex: 1, gap: Theme.space.md, position: 'relative' },
  ghost: { top: -96, left: -20, right: undefined, alignItems: 'flex-start' },
  body: { ...Theme.type.bodyL, color: Theme.colors.textSecondary, maxWidth: 560 },
  stats: { flexDirection: 'row', gap: Theme.space.md, marginTop: Theme.space.md, flexWrap: 'wrap' },
  stat: {
    minWidth: 150,
    flexGrow: 1,
    flexBasis: 0,
    paddingVertical: Theme.space.md,
    paddingHorizontal: Theme.space.lg,
    backgroundColor: Theme.colors.cream,
    borderWidth: 1,
    borderColor: Theme.colors.cardBorder,
    borderRadius: Theme.radius.lg,
    borderTopLeftRadius: 40,
    alignItems: 'center',
  },
  statOn: { backgroundColor: Theme.colors.primary, borderColor: Theme.colors.primary },
  statValue: { fontFamily: Theme.fonts.serif, fontSize: 44, lineHeight: 52, color: Theme.colors.plumInk, fontWeight: '600' },
  statValueOn: { color: Theme.colors.onPrimary },
  statLabel: { ...Theme.type.bodySm, color: Theme.colors.textSecondary, textAlign: 'center' },
  statLabelOn: { color: Theme.colors.onPrimary },
}));
